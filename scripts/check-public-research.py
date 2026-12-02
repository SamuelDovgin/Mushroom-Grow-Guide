#!/usr/bin/env python3
"""Validate summary records and catch local research material in a Git diff."""
import argparse
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
CATALOG = "research/catalog.json"
SUMMARIES = "research/paper-archive/summaries.json"
TOPICS = {"agar", "bank", "contamination", "economics", "food", "fruiting", "genetics",
          "liquid", "pressure", "species", "substrate"}
REQUIRED = {"id", "basis", "design", "finding", "limits", "implication", "results"}
BIBLIOGRAPHY = {"title", "year", "authors", "journal", "url", "doi", "pmid", "pmcid", "license", "kind", "topics"}


def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])


def changed_paths(base):
    ref = [base + "...HEAD"] if base else ["--cached"]
    output = git("diff", "--name-only", "--no-renames", "--diff-filter=ACMT", "-z", *ref, "--")
    return [Path(part.decode("utf-8", errors="surrogateescape")) for part in output.split(b"\0") if part]


def private_path(path):
    parts = {part.lower() for part in path.parts}
    return bool(parts & {".paper-library", "private-library"}) or (
        path.parts[0] == "research" and path.name.lower().endswith(
            (".pdf", ".xml", ".xml.gz", ".nxml", ".nxml.gz", ".sqlite", ".sqlite3", ".db", ".epub", ".docx", ".zip")
        )
    )


def valid_url(value):
    return isinstance(value, str) and urlsplit(value).scheme == "https" and bool(urlsplit(value).hostname)


def valid_text(value):
    return isinstance(value, str) and bool(value.strip())


def validate(catalog, summaries):
    by_id = {row["id"]: row for row in catalog}
    owners = {(row.get("doi") or "").lower(): row["id"] for row in catalog if row.get("doi")}
    seen = set()
    for row in summaries:
        identifier = row.get("id", "")
        if not isinstance(identifier, str) or not re.fullmatch(r"[a-zA-Z0-9-]+", identifier) or identifier.lower() in seen:
            yield f"Invalid or repeated summary ID {identifier!r}"
            continue
        seen.add(identifier.lower())
        extra = row.keys() - (REQUIRED | BIBLIOGRAPHY)
        if extra:
            yield f"{identifier}: unsupported fields {', '.join(sorted(extra))}"
        merged = {**by_id.get(identifier, {}), **row}
        for field in ("design", "finding", "limits", "implication", "title", "kind"):
            if not valid_text(merged.get(field)):
                yield f"{identifier}: supply {field}"
        if row.get("basis") not in {"full text", "abstract"}:
            yield f"{identifier}: provide a full text or abstract review basis"
        results = row.get("results")
        if not isinstance(results, list) or any(
            not isinstance(item, dict) or item.keys() != {"value", "locator"}
            or not all(valid_text(value) for value in item.values()) for item in results
        ):
            yield f"{identifier}: results must be a list of value and locator pairs"
        if not valid_url(merged.get("url")) or (merged.get("license") and not valid_url(merged["license"])):
            yield f"{identifier}: use HTTPS links for the original and any license"
        topics = merged.get("topics")
        if not isinstance(topics, list) or not topics or any(topic not in TOPICS for topic in topics):
            yield f"{identifier}: use at least one catalog topic"
        if identifier not in by_id:
            year = merged.get("year")
            authors = merged.get("authors")
            if type(year) is not int or not isinstance(authors, list) or not authors or not all(map(valid_text, authors)):
                yield f"{identifier}: provide the publication year and author list"
        doi = merged.get("doi")
        if doi:
            owner = owners.setdefault(doi.lower(), identifier)
            if owner != identifier:
                yield f"{identifier}: DOI belongs to {owner}; reuse that record ID"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--staged", action="store_true", help="Check summary data from the Git index")
    source.add_argument("--base", help="Check committed files changed since this ref")
    args = parser.parse_args()

    def read(path):
        if args.staged:
            return json.loads(git("show", ":" + path))
        if args.base:
            return json.loads(git("show", "HEAD:" + path))
        return json.loads((ROOT / path).read_text(encoding="utf-8"))

    try:
        errors = list(validate(read(CATALOG), read(SUMMARIES)))
        errors += [f"Local document or library staged for publication: {path}"
                   for path in changed_paths(args.base) if private_path(path)]
    except (OSError, ValueError, TypeError, AttributeError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Could not check public research files: {error}\n")
    if errors:
        parser.exit(1, "\n".join(errors) + "\n")
    print("Public paper summaries and research file changes passed.")


if __name__ == "__main__":
    main()
