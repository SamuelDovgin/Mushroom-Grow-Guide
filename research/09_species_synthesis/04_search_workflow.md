# How the literature is searched and appraised

## The previous method

The archive started with two different passes. The first used focused publisher and extension searches for questions such as Instant Pot loads, agar, and preserving cultures. In parallel, PubMed Central title and topic queries created a larger reading queue, emphasizing open literature that could actually be preserved in the repository. The DIY pass went beyond biomedical indexing to find university extension, USDA SARE farm comparisons, local publications, and product specifications. A paper moved into the appraised set when a finding and its limitations were recorded. [Original method](../source_docs/search_method.md) · [Core catalog](../source_docs/README.md)

This was efficient for the first archive, but one large search for mushroom cultivation favors common crops and titles that mention production. It can miss older names, industrial systems described in theses, and poorly indexed horticulture papers. Reading 100 papers on oyster substrate would still leave casing, morel nutrition, and log shiitake undercovered.

## A faster and more thorough pass

1. **Define the comparison before searching.** Use the species or strain, growth stage, input, control, and endpoint. Example: *P. ostreatus* hardwood pellets versus straw under the same recipe and fruiting window, with marketable fresh yield and failures as outcomes.
2. **Search accepted names, old names, and retail identifiers.** *Flammulina filiformis* and older *F. velutipes* usage can uncover different enoki records. Grey Dove and PoHu are easier to locate in farm and strain reports. Verify what organism or line each paper actually tested.
3. **Query more than one index and split recent from relevant.** Search PubMed by relevance and publication date. Use Crossref for selected agriculture, horticulture and enrichment lanes. Then search land-grant extension, USDA SARE, institutional repositories, and publishers for the holes the indexes leave. Follow important papers’ references to older controls and trace related studies from the same lab to avoid treating them as independent replications.
4. **Deduplicate and screen before reading methods.** Merge by DOI or PMID. Apply a title screen to remove extracted compounds, protein-modeling or waste-treatment papers when the question is crop production. For each organism, prioritize studies with fruiting, a named control, independent replication and a matching endpoint. Use a supplier only to establish identity, ingredients or its specific protocol.
5. **Extract the same fields from every usable study.** Record strain, stage, full substrate formula, dry/wet mass, treatment, spawn rate, environment, replicates, number of flushes, failed units, result, and what transfers to a home batch. For a nutritional question, also capture the sampled tissue, chemical form and measurement basis. Use the [expert guide](02_expert_evidence_and_trials.md) as the extraction checklist.
6. **Keep retrieval and conclusions auditable.** Save the exact queries, date bounds, source identifiers, inclusion notes and full-text permissions. A catalog hit is a candidate. Study limitations belong next to the finding.

## Reproduce this discovery pass

[Query groups](search_queries.json) name the target species, aliases and endpoints. The [snapshot](search_snapshot_2026-12-01.json) has the exact mapped PubMed query terms, both result orders, selected Crossref queries, result IDs, and publication metadata.

```sh
python3 research/09_species_synthesis/search_papers.py \
  --since 2022-01-01 --through 2026-12-01 --per-sort 10 \
  --output /tmp/mushroom-paper-candidates.json
```

The recorded run returned **343 deduplicated candidates** from **16 query groups**, with **23 matches in the core archive by identifier** and **no request errors**. This is a bounded discovery sample. PubMed clauses use title/abstract phrases. Crossref titles use broader matching and can include tangential records. Each PubMed sort kept ten results per query group, and selected Crossref searches kept up to eight. The snapshot contains index results with no claim about automatic relevance or study quality. See the separate [follow-up appraisals](source_docs/README.md) for sources used in the synthesis. For example, the query surfaced a direct study of alternative casing materials in button mushroom and a recent field-morel nutrient-bag trial. Both were reviewed against the grow question. [Casing trial](source_docs/README.md#r09) · [Morel trial](source_docs/README.md#r08)

For a deeper pass on a particular strain, split its query into substrate, induction, harvest, and storage, expand synonymous names, and raise the retrieval limit or run year intervals. Search institutional repositories separately for locally practical data and published protocols. This keeps sparse crops from being crowded out by high-volume species.

## Route-shaped lanes

On December 1, 2026, fourteen lanes shaped like the route’s questions were added to the [query groups](search_queries.json) after the species groups, keys starting `route_`. The recorded run above used the sixteen species groups only. The [frontier scan](../10_frontier_and_upkeep/README.md) describes the first pass along these lines and the upkeep routine that reruns them.
