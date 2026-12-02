#!/usr/bin/env python3
"""Search edible-mushroom research and keep working material outside the website."""
import argparse
import datetime as dt
import gzip
from hashlib import sha256
from html import unescape
from html.parser import HTMLParser
from http.client import HTTPException
import io
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import time
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT / "research"
EUROPE_PMC = "https://www.ebi.ac.uk/europepmc/webservices/rest"
DEFAULT_LANES = ["fan_oyster_substrate", "hericium", "route_storage_tested_by_harvest", "route_liquid_culture_age"]
DEFAULT_LIBRARY = Path.home() / ".local/share/mushroom-grow-guide/papers"
MAX_DOCUMENT = 32 * 1024 * 1024
ARTICLES = "pmc.ncbi.nlm.nih.gov/articles/"


class PlainText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, text):
        self.parts.append(text)


def plain(value):
    parser = PlainText()
    parser.feed(unescape(value or ""))
    return " ".join("".join(parser.parts).split())


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_file(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as temporary:
        name = Path(temporary.name)
        try:
            temporary.write(data)
            temporary.close()
            name.replace(path)
        finally:
            name.unlink(missing_ok=True)


def write_json(path, value):
    write_file(path, (json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode())


def date_arg(value):
    return dt.date.fromisoformat(value).isoformat()


def download(url, params=None):
    url = f"{url}?{urlencode(params)}" if params else url
    request = Request(url, headers={"User-Agent": "MushroomGrowGuideResearch/1.0"})
    for attempt in range(2):
        try:
            with urlopen(request, timeout=20) as response:
                data = response.read(MAX_DOCUMENT + 1)
            break
        except (OSError, HTTPException) as error:
            if attempt or (isinstance(error, HTTPError) and error.code not in {408, 429, 500, 502, 503, 504}):
                raise
            time.sleep(1)
    if len(data) > MAX_DOCUMENT:
        raise ValueError("Response exceeds the 32 MiB limit")
    return data


def identities(row):
    values = set()
    doi = (row.get("doi") or "").lower().removeprefix("https://doi.org/").strip()
    identifier = row.get("id", "")
    url = row.get("url") or ""
    pmc = row.get("pmcid") or re.search(r"PMC\d+", identifier + " " + url, re.I)
    pmid = row.get("pmid") or re.search(r"pubmed\.ncbi\.nlm\.nih\.gov/(\d+)", url)
    if doi:
        values.add(f"doi:{doi}")
    if pmc:
        values.add(f"pmcid:{(pmc.group() if isinstance(pmc, re.Match) else pmc).upper()}")
    if pmid:
        values.add(f"pmid:{pmid.group(1) if isinstance(pmid, re.Match) else pmid}")
    return values


def archive_index():
    catalog = read_json(RESEARCH / "catalog.json")
    summaries = read_json(RESEARCH / "paper-archive/summaries.json")
    rows = {row["id"]: row for row in catalog}
    for summary in summaries:
        rows[summary["id"]] = {**rows.get(summary["id"], {}), **summary}
    index = {}
    for row in rows.values():
        reviewed = bool(row.get("finding"))
        for key in identities(row):
            if key not in index or reviewed:
                index[key] = (row["id"], reviewed)
    return rows, index


def phrase(term):
    return 'TITLE_ABS:"' + term.strip().replace('"', "") + '"'


def has_term(text, terms):
    return any(re.search(r"(?<!\w)" + re.escape(term.strip().casefold()) + r"(?!\w)", text)
               for term in terms.split(",") if term.strip())


def candidate(result, lane, species, outcomes, rank):
    title = plain(result.get("title"))
    pmcid = result.get("pmcid")
    pmid = result.get("pmid")
    doi = result.get("doi")
    source, identifier = result["source"], result["id"]
    title_text = title.casefold()
    abstract = plain(result.get("abstractText"))
    text = f"{title_text} {abstract.casefold()}"
    score = max(0, 12 - rank)
    score += 8 * has_term(title_text, species) + 9 * has_term(title_text, outcomes)
    production = "yield, fruiting, biological efficiency, fruit body, fruitbody, productivity"
    score += 8 * has_term(text, production) + 4 * has_term(title_text, "cultivation, cultivated, fruiting")
    off_topic = ("anticancer, extract, extracts, extraction, erinacine, hericenone, wastewater, degradation, "
                 "protease, proteases, laccase, biocatalytic, supplementation, cognitive, transcriptomic, "
                 "ectomycorrhizal, batteries, biofabrication")
    score -= 18 * has_term(title_text, off_topic)
    publication_types = (result.get("pubTypeList") or {}).get("pubType", [])
    score -= 5 * (source == "PPR")
    authors = [author.get("fullName") for author in result.get("authorList", {}).get("author", []) if author.get("fullName")]
    return {
        "id": f"{source}:{identifier}", "title": title, "doi": doi, "pmid": pmid, "pmcid": pmcid,
        "url": f"https://europepmc.org/article/{source}/{identifier}",
        "date": result.get("firstPublicationDate"), "journal": result.get("journalTitle") or
        (result.get("journalInfo") or {}).get("journal", {}).get("title"),
        "authors": authors, "abstract": abstract, "license": result.get("license"),
        "publicationTypes": publication_types,
        "openAccess": result.get("isOpenAccess") == "Y", "lanes": {lane: score},
    }


def merge_rows(records):
    groups = {}
    aliases = {}
    for row in records:
        keys = identities(row) | {row["id"]}
        members = sorted({aliases[key] for key in keys if key in aliases})
        group_id = members[0] if members else row["id"]
        merged = dict(groups.get(group_id, {}))
        for member in members[1:]:
            previous = groups.pop(member)
            keys |= previous["keys"]
            merged = combine(merged, previous)
        merged = combine(merged, row)
        merged["keys"] = keys | merged.get("keys", set())
        groups[group_id] = merged
        for key in merged["keys"]:
            aliases[key] = group_id
    return list(groups.values())


def combine(old, new):
    fields = {key: value for key, value in new.items() if value and key not in {"keys", "lanes"}}
    lanes = {**old.get("lanes", {}), **new.get("lanes", {})}
    for lane, score in old.get("lanes", {}).items():
        lanes[lane] = max(score, lanes[lane])
    # Prefer the most recently observed access status, including a revoked flag.
    return {**old, **fields, "lanes": lanes, "openAccess": new.get("openAccess", old.get("openAccess", False))}


def ranked(records, index):
    for row in merge_rows(records):
        matches = [index[key] for key in row.pop("keys") if key in index]
        row["archiveId"], row["reviewed"] = max(matches, key=lambda match: (match[1], match[0]), default=(None, False))
        row["score"] = max(row["lanes"].values()) + min(4, len(row["lanes"]) - 1)
        yield row


def print_queue(records, limit):
    items = sorted(records, key=lambda row: (row["score"], row.get("date") or "", row["title"]), reverse=True)
    if not items:
        print("No matching papers.")
    for row in items[:limit]:
        marker = "new" if not row["archiveId"] else f"catalog {row['archiveId']}"
        print(f"{row['score']:>3}  {row.get('date') or 'date unknown'}  {row.get('pmcid') or row['id']}  [{marker}]  {row['title']}")
        print(f"     {row['url']}")


def scan(args, root):
    queries = read_json(RESEARCH / "09_species_synthesis/search_queries.json")
    lanes = args.lane or DEFAULT_LANES
    if set(lanes) - queries.keys():
        raise ValueError(f"Unknown lane. Choose from: {', '.join(queries)}")
    through = args.through or dt.date.today().isoformat()
    if args.since > through or not 1 <= args.per_lane <= 100:
        raise ValueError("Choose a valid date range and 1–100 papers per lane")

    records, searches, errors = [], [], {}
    targets = []
    if args.query:
        targets.append(("custom", f"({args.query})", "", ""))
    else:
        for lane in dict.fromkeys(lanes):
            species, outcomes, *_ = queries[lane]
            clauses = ["(" + " OR ".join(map(phrase, group.split(","))) + ")" for group in (species, outcomes)]
            targets.append((lane, " AND ".join(clauses), species, outcomes))
    for lane, expression, species, outcomes in targets:
        query = f"{expression} AND FIRST_PDATE:[{args.since} TO {through}]"
        for order in ("relevance", "recent"):
            term = query + (" sort_date:y" if order == "recent" else "")
            try:
                response = json.loads(download(f"{EUROPE_PMC}/search", {
                    "query": term, "format": "json", "resultType": "core", "pageSize": args.per_lane,
                }))
                hits = response["resultList"]["result"]
                searches.append({"lane": lane, "order": order, "query": term, "hits": response["hitCount"]})
                records.extend(candidate(row, lane, species, outcomes, rank) for rank, row in enumerate(hits))
            except (OSError, HTTPException, KeyError, ValueError) as error:
                errors[f"{lane}:{order}"] = str(error)

    now = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    snapshot = root / "scans" / f"{now}.json"
    write_json(snapshot, {"since": args.since, "through": through, "searches": searches, "errors": errors, "records": records})
    _, index = archive_index()
    queue = list(ranked(records, index))
    print(f"{len(queue)} unique candidates, {sum(row['reviewed'] for row in queue)} already appraised, {len(errors)} request errors")
    print(f"Local snapshot: {snapshot}")
    for label, error in errors.items():
        print(f"{label}: {error}")
    print_queue((row for row in queue if not row["reviewed"]), args.limit)
    return int(bool(errors))


def local_candidates(root):
    for path in sorted((root / "scans").glob("*.json")):
        yield from read_json(path)["records"]


def list_papers(args, root):
    catalog, index = archive_index()
    queue = list(ranked(local_candidates(root), index))
    terms = args.query.casefold().split()
    if args.catalog:
        for row in catalog.values():
            content = " ".join([row["id"], row["title"], row.get("doi") or "", " ".join(row.get("topics", [])),
                                " ".join(row.get("authors", [])), row.get("finding") or ""]).casefold()
            if all(term in content for term in terms):
                print(f"{row['id']}  {row['title']}\n     {row['url']}")
        return
    def matches(row):
        content = " ".join([row["id"], row["title"], row.get("doi") or "", row.get("pmcid") or "",
                            row.get("abstract") or "", " ".join(row["lanes"])]).casefold()
        return all(term in content for term in terms) and (not args.unreviewed or not row["reviewed"])

    print_queue((row for row in queue if matches(row)), args.limit)


def show_paper(args, root):
    catalog, index = archive_index()
    match = args.identifier.casefold()
    for row in ranked(local_candidates(root), index):
        aliases = [row.get(key) or "" for key in ("id", "pmid", "pmcid", "doi", "archiveId")]
        if any(value.casefold() == match for value in aliases):
            print(json.dumps(row, indent=2, ensure_ascii=False))
            return
    for row in catalog.values():
        if row["id"].casefold() == match or (row.get("doi") or "").casefold() == match:
            print(json.dumps(row, indent=2, ensure_ascii=False))
            return
    raise ValueError(f"No saved record matches {args.identifier}")


def article_xml(data):
    xml = ET.fromstring(data)
    article = xml if xml.tag == "article" else xml.find("./article")
    if article is None or article.find("./body") is None:
        raise ValueError("The response does not contain a JATS article body")
    return article


def store_document(root, data, extension, provenance):
    checksum = sha256(data).hexdigest()
    path = root / "documents" / f"{checksum}.{extension}"
    if not path.exists():
        write_file(path, data)
    # The same bytes may come from more than one article location or import.
    key = sha256(json.dumps(provenance, sort_keys=True).encode()).hexdigest()[:16]
    record = path.with_name(f"{path.name}.{key}.json")
    if not record.exists():
        write_json(record, {**provenance, "sha256": checksum, "bytes": len(data), "file": path.name,
                            "savedAt": dt.datetime.now(dt.timezone.utc).isoformat()})
    print(path)
    print(f"Provenance: {record}")


def fetch_paper(args, root):
    identifier = args.pmcid.upper()
    if not re.fullmatch(r"PMC\d+", identifier):
        raise ValueError("Use a PubMed Central ID such as PMC12985026")
    url = f"{EUROPE_PMC}/{identifier}/fullTextXML"
    try:
        data = download(url)
    except HTTPError as error:
        if error.code in (403, 404):
            raise ValueError(f"Open-access XML unavailable. See https://{ARTICLES}{identifier}/") from error
        raise
    article = article_xml(data)
    license_element = article.find("./front/article-meta/permissions/license")
    license_url = None if license_element is None else next(
        (node.get("{http://www.w3.org/1999/xlink}href") for node in license_element.iter()
         if node.get("{http://www.w3.org/1999/xlink}href")), None)
    title = article.find("./front/article-meta/title-group/article-title")
    store_document(root, data, "xml", {"pmcid": identifier, "url": url,
                                      "title": None if title is None else "".join(title.itertext()),
                                      "licenseUrl": license_url,
                                      "licenseText": None if license_element is None else " ".join(" ".join(license_element.itertext()).split())})


def import_paper(args, root):
    path = args.file
    extension = "xml.gz" if path.name.lower().endswith(".xml.gz") else path.suffix.lower().removeprefix(".")
    if extension not in {"pdf", "xml", "xml.gz"} or path.stat().st_size > MAX_DOCUMENT:
        raise ValueError("Import a PDF, XML or XML.GZ file up to 32 MiB")
    data = path.read_bytes()
    if extension == "pdf" and not data.startswith(b"%PDF-"):
        raise ValueError("The file does not have a PDF header")
    if extension != "pdf":
        article_xml(unpack_xml(data, extension))
    store_document(root, data, extension, {"originalName": path.name, "url": args.source, "doi": args.doi,
                                          "licenseUrl": args.license})


def unpack_xml(data, extension):
    if extension == "xml.gz":
        with gzip.GzipFile(fileobj=io.BytesIO(data)) as compressed:
            data = compressed.read(MAX_DOCUMENT + 1)
    if len(data) > MAX_DOCUMENT:
        raise ValueError("Uncompressed document exceeds the 32 MiB limit")
    return data


def read_paper(args, root):
    path = args.file
    if not path.is_absolute() and not path.is_file():
        path = root / "documents" / path
    if path.suffix.lower() == ".pdf":
        subprocess.run(["pdftotext", "-layout", str(path), "-"], check=True)
        return
    article = article_xml(unpack_xml(path.read_bytes(), "xml.gz" if path.suffix.lower() == ".gz" else "xml"))
    for section in [article.find("./front/article-meta/abstract"), article.find("./body")]:
        if section is None:
            continue
        for node in section.iter():
            if node.tag in {"title", "p", "label", "tr"}:
                text = " | ".join(" ".join("".join(cell.itertext()).split()) for cell in node) if node.tag == "tr" else "".join(node.itertext())
                print(" ".join(text.split()))
    print()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--library", type=Path, default=os.environ.get("MYCOLOGY_LIBRARY", DEFAULT_LIBRARY))
    sub = parser.add_subparsers(dest="command", required=True)
    search = sub.add_parser("scan", help="Discover and rank Europe PMC candidates")
    target = search.add_mutually_exclusive_group()
    target.add_argument("--lane", action="append")
    target.add_argument("--query", help="Use a custom Europe PMC query")
    search.add_argument("--since", type=date_arg, default="2024-01-01")
    search.add_argument("--through", type=date_arg)
    search.add_argument("--per-lane", type=int, default=8)
    search.add_argument("--limit", type=int, default=12)
    queue = sub.add_parser("list", help="Search saved candidates or the public catalog offline")
    queue.add_argument("query", nargs="?", default="")
    queue.add_argument("--catalog", action="store_true")
    queue.add_argument("--unreviewed", action="store_true")
    queue.add_argument("--limit", type=int, default=12)
    details = sub.add_parser("show", help="Read saved metadata and abstract by identifier")
    details.add_argument("identifier")
    fetch = sub.add_parser("fetch", help="Save open-access JATS XML from Europe PMC")
    fetch.add_argument("pmcid")
    manual = sub.add_parser("import", help="Save a PDF or JATS XML you already have access to")
    manual.add_argument("file", type=Path)
    manual.add_argument("--source", required=True)
    manual.add_argument("--doi")
    manual.add_argument("--license")
    reader = sub.add_parser("read", help="Print article text and JATS table rows locally")
    reader.add_argument("file", type=Path)
    args = parser.parse_args()
    root = args.library.expanduser().resolve()
    if root.is_relative_to(ROOT) or ROOT.is_relative_to(root):
        parser.error("Choose a library outside the website checkout")
    if (root / "documents").resolve().is_relative_to(ROOT) or (root / "scans").resolve().is_relative_to(ROOT):
        parser.error("Library document and scan directories must be outside the website checkout")
    command = {"scan": scan, "list": list_papers, "show": show_paper,
               "fetch": fetch_paper, "import": import_paper, "read": read_paper}
    try:
        return command[args.command](args, root)
    except (OSError, HTTPException, ValueError, ET.ParseError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    raise SystemExit(main())
