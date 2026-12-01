# 10 · Frontier scan and upkeep

*December 1, 2026.*

The archive gained a route-shaped scan of 2025–2026 research, twelve newly appraised papers ([S97](../source_docs/README.md#s97)–[S108](../source_docs/README.md#s108)), four reading-queue papers appraised in place, a first-pass triage of the reading queue, and a routine for keeping all of it current. Nothing was removed.

## How the scan was run

- **Index and dates.** PubMed through NCBI E-utilities, publications from January 1, 2025 through December 1, 2026.
- **Lanes.** Seventeen searches shaped like the route’s own questions instead of by species. Each kept the six most relevant and the five newest results. The exact terms are in the [snapshot](frontier_scan_2026-12-01.json). The fourteen lanes the upkeep routine reruns are saved as `route_` groups in the [query file](../09_species_synthesis/search_queries.json), in the search script’s own format.
- **Cross-check.** OpenAlex keyword searches on ten home-growing topics.
- **Appraisal.** Abstracts were read through PubMed and appraised against the route. Records are stored link-only; licenses were read from the PMC article metadata. Every new limit begins “Appraised from the abstract” and says what does not transfer to a home bucket.

## Hits per lane

An empty or thin lane is a finding too: it marks a question the literature leaves to your own log.

| Lane | Key | PubMed hits, 2025–2026 | Kept for reading | In the archive now |
| --- | --- | --- | --- | --- |
| Does a culture lose vigor over repeated transfers? | `degeneration` | 18 | 11 | 1 |
| Storage methods tested over years | `preservation` | 5 | 5 | 1 |
| Liquid culture used as spawn | `liquid_spawn` | 3 | 3 | 2 |
| Less-than-sterile substrate treatment | `lowtech_pasteurization` | 3 | 3 | 2 |
| Oyster substrate and biological efficiency | `substrate_BE` | 13 | 8 | 4 |
| Light, CO₂ and humidity in fruiting | `environment` | 8 | 8 | 3 |
| Trichoderma green mold | `green_mold` | 13 | 9 | 2 |
| Helpful bacteria | `microbiome` | 6 | 6 | 3 |
| Sporeless and heat-tolerant strains | `genetics_sporeless` | 16 | 11 | 1 |
| Spore exposure in growers | `spore_allergy` | 0 | 0 | 0 |
| UV light and vitamin D | `vitamin_d` | 15 | 10 | 2 |
| Sensors and automation | `automation` | 17 | 11 | 0 |
| Reusing spent substrate | `spent_substrate` | 13 | 9 | 3 |
| Pressure-cooker sterilization | `pressure_cooker` | 1 | 1 | 1 |
| Bags, buckets and containers | `container_system` | 3 | 3 | 1 |
| Shelf life and storage | `postharvest` | 9 | 8 | 1 |
| Spawn rate and spawn quality | `spawn_quality` | 1 | 1 | 0 |

OpenAlex cross-check, keyword matches since January 2025: home cultivation 0, reusable container 1, pressure-cooker sterilization 6, spore allergy 2, low-tech non-sterile treatment 2, sporeless 14, cold lime pasteurization 12, wood pellets 26, liquid versus grain spawn 99, strain storage and yield 215. None of the top results was a home-growing, container or pressure-cooker study.

**Empty lanes.** Spore exposure returned no 2025–2026 paper. Pressure-cooker sterilization returned one, already appraised as [S02](../source_docs/README.md#s02). Containers returned three, none about buckets or bags at home. Home growing returned nothing relevant in either index.

## What is at the frontier

| Theme | What recent work found | What it means for the route | Status | Records |
| --- | --- | --- | --- | --- |
| Storage tested by harvest | Oyster and reishi kept three years at −80 °C on grain, with no cryoprotectant, regrew in a day and yielded the same as agar-kept stock | One of few storage studies that fruited the cultures afterwards; it needs a lab freezer | Watch | [S97](../source_docs/README.md#s97) |
| Degeneration you cannot see | A subcultured enoki line grew normally on plates but fruited poorly | A clean, fast plate does not prove a good culture; grams per bucket against transfer count does | Use now | [S98](../source_docs/README.md#s98) |
| Liquid culture age | Yield peaked with liquid spawn used at 4.75–5.5 days in a fermenter | Jar age at use may matter; record it and hold it steady | Trial | [S08](../source_docs/README.md#s08) |
| Less-than-sterile substrate | Full sterilization gave 83% biological efficiency; short or no sterilization yielded less and still paid | Low-tech treatment trades yield for cost; boiling water over pellets is still untested | Trial | [PMC13302646](../source_docs/README.md#pmc13302646) |
| Light | Blue light against darkness improved form and yield across five species; white then blue scored best for one cultivar | “Indirect light” could become a cheap LED on a timer | Trial | [S99](../source_docs/README.md#s99), [PMC13301140](../source_docs/README.md#pmc13301140) |
| Green mold | Control rests on lignin-rich substrate at a suitable C/N, temperature, ventilation, sanitation and clean spawn | Consistent with plain hardwood pellets and a 65–75 °F colonizing range | Use now | [PMC13462021](../source_docs/README.md#pmc13462021) |
| Helpful bacteria | Bacteria native to oyster bags raised yield; one suppressed brown blotch when applied early | Nothing to buy or add yet | Watch | [S100](../source_docs/README.md#s100), [PMC13364761](../source_docs/README.md#pmc13364761) |
| Spent substrate | Spent substrate blends reached 59–87% biological efficiency for a blue oyster; 10–30% of another species’ spent substrate brought harvest forward 2–6 days | A spent bucket may be an ingredient | Trial, later | [S101](../source_docs/README.md#s101), [S102](../source_docs/README.md#s102) |
| Sporeless and heat-tolerant strains | One gene knockout stopped oyster spore production; two sporeless commercial strains can be told apart on site; a catalase raised heat tolerance and yield | Either trait would change the spore caution or the summer plan; check each year whether one is sold to home growers | Watch | [S103](../source_docs/README.md#s103), [S104](../source_docs/README.md#s104), [S105](../source_docs/README.md#s105) |
| UV and vitamin D | UV reliably raises vitamin D2; in a 2026 trial UV mushrooms did not stop the winter fall in total vitamin D, and a third of samples held none | Worth an after-harvest note, with modest claims | Use, modestly | [S106](../source_docs/README.md#s106), [S107](../source_docs/README.md#s107) |
| Pressure cookers | No validation newer than the 2025 agar study | No published test of the Pro; you can test yours | Trial | [S01](../source_docs/README.md#s01), [S02](../source_docs/README.md#s02) |
| Home growing and containers | No new work on home growers, buckets or reusable containers | Your log is the frontier here | Trial | — |
| Far horizon | Mycelium on porous ceramic tubes fed liquid medium fruited blue oyster in two weeks, with no grain or bulk substrate | Not a home method | Watch | [S108](../source_docs/README.md#s108) |

## Home trials, in order of value

1. **Bucket one as the baseline.** Weigh pellets, water, grain and every flush; note days to pins and to the first pick. Every later trial compares with it.
2. **Validate your own Instant Pot Pro.** Put sealed spore-test ampoules, the kind of indicator [S01](../source_docs/README.md#s01) used, inside a jar of water in a full load, run the 150-minute cycle and incubate them beside an unheated control. Check the ampoule’s incubation needs before buying.
3. **A vault check with a harvest.** Once a year, fruit one bucket from a revived vial and compare it with the working line ([S98](../source_docs/README.md#s98), [S12](../source_docs/README.md#s12), [S31](../source_docs/README.md#s31)).
4. **Liquid culture age.** Inject two grain bags from the same Jar B at different jar ages ([S08](../source_docs/README.md#s08)).
5. **Light.** Window light against a cheap LED on a timer, on two small bags ([S99](../source_docs/README.md#s99), [PMC13301140](../source_docs/README.md#pmc13301140)).
6. **Hardwood with 25% coir.** Small bags side by side after two baseline buckets, as My setup already planned.
7. **Spent-bucket reuse.** 10–20% spent substrate in a small bag against plain pellets ([S101](../source_docs/README.md#s101), [S102](../source_docs/README.md#s102), [PMC3755186](https://pmc.ncbi.nlm.nih.gov/articles/PMC3755186/), still in the reading queue).

Every trial follows the same rules: change one thing; keep strain, spawn rate and dry weight equal; run both arms at the same time; weigh every flush and record failures.

## Upkeep routine

| When | What to do | Done when |
| --- | --- | --- |
| After every bucket | Log the result as a trial, and note anything that contradicts a page | The page carries a “tested here” line, and [the changelog](../CHANGELOG.md) has a line if a value changed |
| Monthly, about 15 minutes | Rerun the saved searches from the last run date: `python3 research/09_species_synthesis/search_papers.py --since <last run> --through <today> --per-sort 10 --output research/10_frontier_and_upkeep/search_snapshot_<today>.json`, then tag each new title Promote, Watch or Set aside | A dated snapshot is saved and every new title has a tag |
| Quarterly | Appraise the Promote list; recheck every price and seller instruction older than 90 days; test the links | The README counts match the catalog, and no price is older than 90 days |
| Yearly, with the vault check | Reread each plan step against its evidence label, and rerun this frontier scan in full | Every step’s label and limits carry a new date |
| Whenever a decision changes | Run one targeted pass before editing the page | The decision log cites what was read, and the changelog has a line |

## The promotion rule

A finding changes a page only when all four hold:

1. It measured fruiting yield, or the endpoint of the step it would change.
2. It used an oyster or a close relative.
3. It was replicated.
4. Its method can be repeated with home equipment.

Anything else becomes a Watch item or a home trial. Every change it does make gets one line in [the changelog](../CHANGELOG.md).

## Triage of the reading queue

The 285 records that were title-only on December 1, 2026 now carry a `triage` field in [catalog.json](../catalog.json): Promote 11, Watch 118, Set aside 156. The pass read titles and topics; every Promote was checked by hand.

- **Promote:** could change a number or a step on the route.
- **Watch:** relevant to the route, not yet actionable.
- **Set aside:** off-route for a home oyster grower, such as extracts, pharmacology, feed or molecular biology with no growing step to change.

**Set aside never removes a record.** Every record stays in the catalog and the source list, reviewed or not, and any later pass can change its tag.

Four Promote records were appraised in this pass: [PMC13301140](../source_docs/README.md#pmc13301140), [PMC13302646](../source_docs/README.md#pmc13302646), [PMC13364761](../source_docs/README.md#pmc13364761), [PMC13462021](../source_docs/README.md#pmc13462021). The rest wait for appraisal:

| ID | Record | Why it could change the route |
| --- | --- | --- |
| PMC13111447 | [Microbial contamination and microbiome composition of fresh edible mushrooms: a critical review](https://pmc.ncbi.nlm.nih.gov/articles/PMC13111447/) | A 2026 review of microbial contamination of fresh edible mushrooms: could change how the harvest is handled and stored. |
| PMC3755186 | [Fruitbody Development of Pleurotus ostreatus via Bottle Cultivation Using Recycled Substrate](https://pmc.ncbi.nlm.nih.gov/articles/PMC3755186/) | P. ostreatus fruited in bottles on recycled substrate: direct input for the spent-bucket reuse trial. |
| PMC4323299 | [Efficiency of treatments for controlling Trichoderma spp during spawning in cultivation of lignicolous mushrooms](https://pmc.ncbi.nlm.nih.gov/articles/PMC4323299/) | Treatments to control Trichoderma during spawning of wood-loving mushrooms: could change the packing step or the green-mold row on the Fix page, if any treatment is home-safe. |
| PMC545417 | [Studies on Steam Sterilization and the Effects of Air in the Autoclave](https://pmc.ncbi.nlm.nih.gov/articles/PMC545417/) | Classic study of trapped air lowering steam sterilization: could settle whether a pre-seal steam purge matters in the Instant Pot Pro. |
| PMC5608979 | [Nutritional quality of Oyster Mushroom (Pleurotus Ostreatus) as affected by osmotic pretreatments and drying methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC5608979/) | P. ostreatus quality after different drying methods and pretreatments: could set the drying advice on After the harvest. |
| PMC6978373 | [The PoV mycovirus affects extracellular enzyme expression and fruiting body yield in the oyster mushroom, Pleurotus ostreatus](https://pmc.ncbi.nlm.nih.gov/articles/PMC6978373/) | A mycovirus lowered fruiting yield in P. ostreatus: a falling yield that a fresh vault restart cannot cure, since a virus travels with the strain. Candidate row for the Fix page. |
| PMC9914764 | [Pleurotus ostreatus Grown on Agro-Industrial Residues: Studies on Microbial Contamination and Shelf-Life Prediction under Different Packaging Types and Storage Temperatures](https://pmc.ncbi.nlm.nih.gov/articles/PMC9914764/) | P. ostreatus shelf life by packaging and storage temperature, with microbial counts: could set the fridge storage advice on After the harvest. |

## Nothing is removed

Records are never deleted from this archive. A newer finding is added beside an older one, a record appraised later keeps its original queue entry in the dated log and the queue table, and an off-route record is tagged, not dropped.

## Files

- [frontier_scan_2026-12-01.json](frontier_scan_2026-12-01.json): every lane’s PubMed terms, hit counts and kept records, with archive status. Metadata only.
- [CHANGELOG.md](../CHANGELOG.md): what the research changed on the site.
- [Source catalog](../source_docs/README.md#s97): the new appraisals, from S97.
