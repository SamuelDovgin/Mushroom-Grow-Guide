# Paper Archive

On the site, open **Learn → Sources → Browse the Paper Archive**. Search by title, author, keyword or DOI, and filter by topic or appraisal status. The site loads the existing [research catalog](../catalog.json) and overlays the [paper summaries](summaries.json). This preserves existing record IDs and adds summaries to the same page as the reading queue. Non-paper guidance stays in Sources and evidence.

## Search and read locally

Run from the repository root with Python 3.9 or later. The private library defaults to `~/.local/share/mushroom-grow-guide/papers`. Set `MYCOLOGY_LIBRARY` or pass `--library /absolute/path` before the subcommand to choose another directory outside the checkout. Site visitors can use the public archive without access to that directory.

```sh
python3 scripts/paper-library.py list --catalog "ginger straw"
python3 scripts/paper-library.py scan --lane hericium --lane fan_oyster_substrate --since 2024-01-01
python3 scripts/paper-library.py list --unreviewed
python3 scripts/paper-library.py show PMC12985026
python3 scripts/paper-library.py fetch PMC12985026
python3 scripts/paper-library.py read /absolute/path/to/a/saved/article.xml
python3 scripts/paper-library.py import ~/Downloads/article.pdf --source 'https://doi.org/10.example/article'
```

- **Discovery.** A scan queries [Europe PMC](https://europepmc.org/RestfulWebService) by relevance and date using the [saved species and cultivation lanes](../09_species_synthesis/search_queries.json). Omit `--lane` for the default oyster substrate, lion’s mane, culture storage and liquid culture searches. Widen `--since` for foundational papers or use `--query` for a custom Europe PMC search. The repo’s [PubMed/Crossref workflow](../09_species_synthesis/04_search_workflow.md) remains available for a second index pass. Give that script an output path outside the checkout.
- **Ranking.** The CLI merges overlapping candidate hits by DOI, PMCID or PMID, annotates them against the public catalog, and favors matches whose title or abstract mentions cultivation or production outcomes. The rank is a screening aid. Read the abstract before choosing papers for full appraisal. The saved run includes exact queries, hit counts and request errors. Time or date limits make each run a sample of the index.
- **Full text.** `fetch` uses the [Europe PMC open-access XML service](https://europepmc.org/downloads/openaccess) for a selected PMCID. `import` accepts an authorized PDF or JATS article, including compressed XML. Both store the original by SHA-256 and write a provenance sidecar with the source and available license details. `read` prints article text and JATS table rows. PDF text extraction uses Poppler’s `pdftotext` when installed. For PDF figures or uncertain XML tables, verify values against the original page.
- **Reuse.** Candidate searches and article copies persist on the local machine. Two agents can use the same directory and commands. The pipeline uses public APIs directly and needs no MCP server, account, API key or hosted job.

## Add a summary

Invoke `$mycology-paper-summary` in this checkout. Review the paper before adding an entry to [summaries.json](summaries.json). Use a catalog ID for an indexed paper. For a new paper, use its PMCID or a stable identifier such as `PMID-12345678`. The summary file feeds the site directly.

| Field | What to save |
| --- | --- |
| `id` | Existing catalog ID or a new stable ID |
| `basis` | `full text` or `abstract` |
| `design` | Study type, species or strain, treatment, control, replication and measurement window where available |
| `finding` | Original wording describing the principal result |
| `results` | Array of objects with `value` and `locator` for each number or comparison. Use an empty array where the source gives no defensible quantitative outcome. |
| `limits` | Where the evidence is weak, missing, or context-specific |
| `implication` | Implication for home or small-scale growing, with extrapolation made explicit |
| Bibliography | For a new entry, add `title`, integer `year`, `authors` array, `kind`, HTTPS `url`, and `topics` from the catalog. Include `journal`, `doi`, `pmid`, `pmcid` and HTTPS `license` when available. Existing entries inherit them. |

Run `npm run check` before publishing a change. The check validates summary records and flags staged additions of common research document formats and designated private library directories. If this checkout has no custom hooks, `git config core.hooksPath scripts/hooks` enables the supplied pre-commit check. In a CI checkout, `python3 scripts/check-public-research.py --base <target-ref>` checks the committed diff.

Original PDFs, XML, extracted text and discovery snapshots belong in the external library. The summary file is the material intended for GitHub. Research files already tracked in older commits predate this workflow and remain part of the repository’s existing history.
