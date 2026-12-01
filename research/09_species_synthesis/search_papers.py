#!/usr/bin/env python3
"""Collect review candidates. Screening and evidence decisions are manual."""
import argparse
import datetime as dt
import http.client
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
CROSSREF = "https://api.crossref.org/works"


def request(url, params):
    query = urllib.parse.urlencode(params)
    request = urllib.request.Request(f"{url}?{query}", headers={"User-Agent": "MushroomGrowGuideResearch/1.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                return json.load(response)
        except (OSError, ValueError, http.client.HTTPException) as error:
            if isinstance(error, urllib.error.HTTPError) and error.code not in (429, 500, 502, 503, 504):
                raise
            if attempt == 2:
                raise
            time.sleep(1.5 * (attempt + 1))


def pubmed_search(terms, start, through, limit, order):
    time.sleep(0.4)
    query = {"db": "pubmed", "term": terms, "datetype": "pdat", "mindate": start, "maxdate": through,
             "retmode": "json", "sort": order, "retmax": limit}
    result = request(EUTILS + "esearch.fcgi", query)["esearchresult"]
    return {"total": int(result["count"]), "ids": result["idlist"], "queryTranslation": result.get("querytranslation")}


def summary(ids):
    if not ids:
        return {}
    time.sleep(0.4)
    return request(EUTILS + "esummary.fcgi", {"db": "pubmed", "id": ",".join(ids), "retmode": "json"})["result"]


def crossref_search(species, keywords, start, through, limit):
    query = f"{species} {keywords}"
    filters = f"from-pub-date:{start},until-pub-date:{through},type:journal-article"
    message = request(CROSSREF, {"query.bibliographic": query, "filter": filters, "rows": limit,
                                 "select": "DOI,title,container-title,published"})["message"]
    return query, message["items"]


def date_arg(value):
    try:
        return dt.date.fromisoformat(value).isoformat()
    except ValueError:
        raise argparse.ArgumentTypeError("Use YYYY-MM-DD") from None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--since", type=date_arg, default="2020-01-01")
    parser.add_argument("--through", type=date_arg, required=True)
    parser.add_argument("--per-sort", type=int, default=12)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if not 1 <= args.per_sort <= 100 or args.since > args.through:
        parser.error("Choose 1–100 records per sort and a valid date range")

    groups = json.loads((HERE / "search_queries.json").read_text())
    catalog = json.loads((HERE.parent / "catalog.json").read_text())
    archived = {row.get("doi", "").lower(): row["id"] for row in catalog if row.get("doi")}
    archived_pmid = {str(row["pmid"]): row["id"] for row in catalog if row.get("pmid")}
    hits = {}
    queries = {}
    errors = {}
    for name, (species, keywords, *use_crossref) in groups.items():
        def alternatives(terms):
            return "(" + " OR ".join(f'"{term.strip()}"[Title/Abstract]' for term in terms.split(",")) + ")"

        term = f"{alternatives(species)} AND {alternatives(keywords)}"
        queries[name] = {"pubmedTerm": term}
        for order in ("relevance", "pub_date"):
            try:
                result = pubmed_search(term, args.since, args.through, args.per_sort, order)
            except (OSError, ValueError, KeyError, http.client.HTTPException) as error:
                errors[f"{name}:pubmed:{order}"] = str(error)
                continue
            queries[name][order] = result
            for identifier in result["ids"]:
                hits.setdefault(identifier, set()).add(name)

    records = {}
    pmids = list(hits)
    for offset in range(0, len(pmids), 80):
        try:
            batch = summary(pmids[offset:offset + 80])
        except (OSError, ValueError, KeyError, http.client.HTTPException) as error:
            errors[f"pubmed:metadata:{offset}"] = str(error)
            continue
        for pmid in batch.get("uids", []):
            row = batch[pmid]
            doi = next((item["value"].lower() for item in row.get("articleids", []) if item["idtype"] == "doi"), None)
            key = doi or f"pmid:{pmid}"
            record = records.setdefault(key, {"title": row.get("title"), "date": row.get("pubdate"),
                 "journal": row.get("fulljournalname"), "doi": doi, "pmid": pmid,
                 "url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/", "groups": [], "indexes": ["PubMed"],
                 "existingArchiveId": archived.get(doi) or archived_pmid.get(pmid)})
            record["groups"] = sorted(set(record["groups"]) | hits[pmid])

    for name, (species, keywords, *use_crossref) in groups.items():
        if not use_crossref:
            continue
        try:
            query, items = crossref_search(species, keywords, args.since, args.through, min(args.per_sort, 8))
        except (OSError, ValueError, KeyError, http.client.HTTPException) as error:
            errors[f"{name}:crossref"] = str(error)
            continue
        queries[name]["crossrefQuery"] = query
        queries[name]["crossrefDois"] = [item["DOI"].lower() for item in items]
        for item in items:
            doi = item["DOI"].lower()
            date_parts = item.get("published", {}).get("date-parts", [[]])[0]
            row = records.setdefault(doi, {"title": (item.get("title") or [""])[0],
                 "date": "-".join(map(str, date_parts)),
                 "journal": (item.get("container-title") or [""])[0], "doi": doi, "pmid": None,
                 "url": f"https://doi.org/{doi}", "groups": [], "indexes": [], "existingArchiveId": archived.get(doi)})
            row["groups"] = sorted(set(row["groups"]) | {name})
            row["indexes"] = sorted(set(row["indexes"]) | {"Crossref"})

    result = {"publicationFrom": args.since, "publicationThrough": args.through, "perPubMedSort": args.per_sort,
              "queries": queries, "errors": errors, "records": sorted(records.values(), key=lambda row: (row.get("date") or "", row.get("title") or ""), reverse=True)}
    args.output.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(queries)} query groups, {len(records)} deduplicated candidates, {len(errors)} request errors")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
