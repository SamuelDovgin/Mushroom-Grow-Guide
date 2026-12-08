# 12 · Substrate energy, access and contamination pressure

*Compiled December 8, 2026. This note is additive: the core catalog, its S-IDs and its counts are unchanged. The site’s [Substrate energy explorer](../../index.html#substrate-energy) applies this note.*

## The question

A grower’s theory about why each mushroom gets its substrate has three parts:

1. Every substrate holds about the same energy, and each mushroom unlocks a different share of it.
2. Straw holds more reachable food for lion’s mane than hardwood does, but lion’s mane grows too slowly to hold straw against molds, so hardwood is the better choice.
3. Enough grain spawn makes a nearly empty substrate such as coir work.

This note gives the evidence on each part, the model the site uses to test it, a check of that model against 51 published results, and the gaps. Yields are biological efficiency (BE): grams of fresh mushroom per 100 g of dry substrate. Each number belongs to the study named beside it, and nothing is averaged across studies. Source IDs E01 to E51 belong to this topic and are listed in the [source index](#source-index); S and PMC IDs point to the [core catalog](../source_docs/README.md). Modeled figures here come from the model’s reference run; the page computes them live, so its figures can differ slightly by rounding.

## What the evidence says

### Part 1. Every substrate holds about the same energy, and each mushroom unlocks a different share

**Verdict: Supported in direction. The size of each share is an assumption.**

- A gram of dry wheat straw burns for 4.30 kcal ([E01](#e01)), rye grain for 4.30 ([E03](#e03)), soy hulls for 4.35 ([E05](#e05)), wheat bran for 4.52 ([E04](#e04)) and hardwood for 4.74 ([E07](#e07)).
- Hardwood tops the list mostly because it carries almost no ash, 0.5% against 9.1% in wheat straw ([E06](#e06), [E01](#e01)), and per gram of burnable matter the two are nearly level ([04](04_substrate_chemistry_and_energy.md)). Lignin itself does burn hotter, at about 6.25 kcal/g against 4.2 kcal/g for cellulose and starch ([E07](#e07), [E11](#e11)).
- What differs is how locked the energy is. A cow’s rumen has no lignin enzymes either, and it digests 45% of the energy in wheat straw, 71% in wheat bran, 80% in soy hulls and 86% in rye grain; the energy it can use after losses in gas and urine (metabolizable energy) is 37%, 58%, 63% and 72% of the gross energy ([E02](#e02), [E04](#e04), [E05](#e05), [E03](#e03)).
- Species differ on one recipe. On sterilized oak sawdust with 15% bran, incubated in the dark, four species ran from BE 11.6 (pink oyster) to 62.3 (shiitake), with lion’s mane at 27.0 and oyster at 35.2 ([S99](../source_docs/README.md#s99)). On one wheat straw recipe, four species ran from BE 69 to 100 ([E20](#e20)).
- Species remove different things. On one corn stover mix, the paper prints lignin consumption of 4.9 for lion’s mane, 23.6 and 35.1 for two oyster strains and 8–18 for shiitake strains, in units it does not make clear: lion’s mane consumed a fifth to a seventh of the lignin the oysters did ([E21](#e21)). Shiitake left on wheat straw for 12 weeks removed up to 87% of the lignin ([E16](#e16)). Enoki and pioppino used the cellulose and left the lignin ([E22](#e22)).
- Limits: no study has measured how much energy each species takes from a substrate, so the model’s access shares are assumptions set to fit these directions ([01](01_oyster_yields_by_substrate.md), [02](02_lions_mane_evidence.md), [05](05_bioenergetics_and_enzymes.md)). Strains differ as much as species: eight oyster strains ran from BE 19 to 76 on one mix ([E21](#e21)), thirteen *Pleurotus ostreatus* strains from 5.6 to 65.5 on another ([E27](#e27)), and two lion’s mane strains gave 47 and 89 on wheat straw ([E37](#e37)).

### Part 2. Straw holds more reachable food for lion’s mane, but lion’s mane grows too slowly to hold straw against molds, so hardwood is better

**Verdict: Half right. Straw is richer on paper, but lion’s mane did worse on it even with molds shut out, and the contamination half has never been tested.**

- On paper, straw is richer. Wheat straw is 14% open food and 30% easy fiber, with 0.67% nitrogen ([E01](#e01), [E02](#e02)). Hardwood is 23% lignin with about 71% cellulose and hemicellulose ([E06](#e06)). The model gives it an assumed 2% open food and 3% easy fiber, and 0.2% nitrogen, inside the range for oak sawdust: 0.34% and 0.41% measured ([E39](#e39), [E42](#e42)), and about 0.16% worked out from a carbon-to-nitrogen ratio of 300 ([E31](#e31)). Starch and sugar made up 4.1% of the dry matter in oak trunks and 2.3% in beech, which supports a low open-food figure for wood ([E48](#e48)). In the model, lion’s mane reaches BE 65 on sterilized straw and 36 on sterilized oak, both at 3% spawn.
- The one head-to-head trial was autoclaved, so molds were out of play. Lion’s mane gave BE 37.3 on oak sawdust, 32.4 on poplar sawdust and 19.5 on wheat straw. The straw filled the bag faster, in 17.6 days against 23.6, but the growth was thin, and yield tracked lignin content, not nitrogen ([E31](#e31)). Something other than contamination favors wood for lion’s mane, and the model misses it: the model gives 65 where the trial got 19.5.
- In supplemented mixes lion’s mane tolerates straw. Corn straw in place of 20% of a sawdust mix gave BE 92.3 against 90.9, and in place of 40% it gave 70.5 ([E34](#e34)). A rice straw and corn cob formula nearly matched wood chips, at 89.1 against 92.5 ([E33](#e33)).
- The speed gap is real. Lion’s mane advances 2.4–5.5 mm a day in tube and plate tests ([E32](#e32), [E33](#e33), [E36](#e36)), against 7.5–9.0 mm a day for oyster down tubes of wheat straw ([E20](#e20)). A green mold colony widens by 21–26 mm a day at 25 °C on an agar of glucose and dried oyster mushroom ([E19](#e19)), so its edge advances 10–13 mm a day.
- The contamination half is untested. No pasteurized-straw lion’s mane trial with contamination counts has been published ([02](02_lions_mane_evidence.md)). Eight Chinese production standards for lion’s mane all sterilize, and none uses straw as the base ([E38](#e38)). The nearest stand-in is shiitake, the slowest of the three species: older trials on pasteurized straw got about half the yield of sterilized sawdust and blamed green mold ([E40](#e40)), though two later trials reached BE 69 and 78 ([E22](#e22), [E41](#e41)).
- The model’s pressure index agrees with the theory’s direction. On hot-soaked straw at 5% spawn it scores lion’s mane 578, high, and oyster 325, moderate. The lion’s mane pellet bucket at 20% spawn scores 80, low. The index ranks recipes against each other; it is not a probability of contamination.

### Part 3. Enough grain spawn makes a nearly empty substrate such as coir work

**Verdict: The arithmetic holds. No trial has tested it.**

- Coir pith is 54.3% lignin and 35.7% cellulose, with 0.31% nitrogen, in the analysis the model uses ([E08](#e08)), so the model lets a mushroom reach almost none of it. A second analysis found 30–46% lignin, 25–26% cellulose and 0.24–0.26% nitrogen ([E49](#e49)).
- In the model, at 30% spawn the grain carries 95% of the energy an oyster can reach in a coir bucket and 80% of the nitrogen. The yield per kg of dry coir is BE 122, but counted against all the dry matter that went in, coir plus grain, it is 70. The model gives oyster on hot-soaked straw at 5% spawn 71 counted the same way. The mushrooms grow on the grain, and the coir holds the water.
- For: on switchgrass, a poor substrate, oyster yield rose with spawn rate yet stayed under half of a rich mix ([E29](#e29)). Shiitake on pasteurized straw went from BE 78 to 188 when the spawn itself was enriched with bran and peat ([E41](#e41)). Oyster spawned at 3.75% fruited 9.2 days sooner than at 1.25% ([S66](../source_docs/README.md#s66)).
- Against: on pure coir dust, oysters gave 0.6–3.6 g per 100 g of wet substrate, where rice straw gave 22.5–24.9; the trial does not give its spawn rate or moisture ([S45](../source_docs/README.md#s45)). No study pairs a high spawn rate with an inert bulk, and none measures contamination against spawn rate with the treatment held fixed ([01](01_oyster_yields_by_substrate.md), [03](03_other_species_and_comparisons.md), [06](06_contamination_spawn_and_practice.md)).

## The model in brief

The model splits each ingredient’s dry matter into energy pools, gives each species and the molds a share of each pool, turns what a species reaches into a yield, and turns what molds reach into a relative pressure index. Its rules:

1. **Energy.** Each ingredient holds four pools per 100 g of dry matter: open food (sugars, starch, protein and fat) at its own heat of combustion, easy fiber and locked fiber at 4.2 kcal/g, and lignin at 6.25 kcal/g ([E11](#e11), [E07](#e07)).
2. **Access.** Each species reaches a fixed share of the open food, easy fiber and locked fiber, and none of the lignin. A lignin guard cuts access to locked fiber: guard = lignin ÷ (lignin + easy fiber + locked fiber); openness = (0.65 − guard) ÷ (0.65 − 0.25), kept between 0.05 and 1; and a species’ access to locked fiber is its locked share × openness. Openness is 1.00 for hardwood, straw, cardboard, soy hulls, bran and rye, and 0.12 for coir.
3. **Grain.** Spawn is a share of the wet bulk’s weight. Per kg of dry bulk, the wet bulk weighs 1,000 g ÷ (1 − its water share), and the grain adds spawn rate × that weight × 0.5 of dry matter, since spawn is taken as half water. The grain’s pools count like any other ingredient’s.
4. **Soaks.** A drained soak removes its leach share of the bulk’s open food and of the bulk’s nitrogen, never the grain’s.
5. **Yield.** Fresh yield per kg of dry bulk is the lower of two limits. Energy limit = eta × reachable kcal ÷ kcal per g of dry mushroom ÷ the mushroom’s dry-matter share. Nitrogen limit = substrate nitrogen × nitrogen recovery ÷ the mushroom’s nitrogen share ÷ its dry-matter share. BE is that fresh weight per 100 g of dry bulk, shown with a ±30% band. A second figure counts the grain’s dry weight in the denominator too.
6. **Days to colonize** = 12 × (8 ÷ the species’ speed in mm a day) × the cube root of (0.05 ÷ spawn rate).
7. **Mold food** per 100 g of dry mix. Mold energy = the sum of (open food + half the easy fiber) × held, where held is 0.15 for colonized grain and 1 for the bulk. Mold nitrogen = the sum of nitrogen grams × held. Mold food is the lower of the mold energy and 280 kcal per gram of mold nitrogen.
8. **Pressure index** = mold food per 100 g × the treatment’s survivor share × days, rounded. Below 120 is low, 120–449 moderate, 450–899 high, and 900 or more very high. The bands were set against practice, not against contamination counts. The index ranks recipes against each other; it is not a probability of contamination.

In the tables below, a plain value is measured in the sources listed, “calculated” marks a value worked out from measured inputs, and “assumed” marks a value the model sets.

### Ingredients

Values are percent of dry matter unless a column says otherwise.

| Ingredient | Open food | kcal per g of open food | Easy fiber | Locked fiber | Lignin | Ash | Nitrogen | Water, % of wet weight | Gross energy, measured (kcal/g) | Four pools as a share of measured gross energy | Openness of locked fiber | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hardwood pellets | 2 (assumed) | 4.6 (calculated) | 3 (assumed) | 68 | 23 | 0.5 | 0.2 | 60 (assumed) | 4.74 | 95% | 1.00 | [E06](#e06), [E07](#e07), [E31](#e31), [E39](#e39), [E42](#e42), [E10](#e10), [E48](#e48) |
| Wheat straw | 14 | 4.6 (calculated) | 30 | 26 | 16.3 | 9.1 | 0.67 | 70 (assumed) | 4.30 | 93% | 1.00 | [E01](#e01), [E02](#e02) |
| Coconut coir | 1 (assumed) | 4.6 (calculated) | 2 (assumed) | 34 | 54.3 | 5.0 (assumed) | 0.31 | 80 (assumed) | Not measured | Not applicable | 0.12 | [E08](#e08), [E49](#e49) |
| Cardboard | 2 (assumed) | 4.2 (calculated) | 48 (assumed) | 24 | 12 | 1.7 | 0.1 (assumed) | 70 (assumed) | Not measured | Not applicable | 1.00 | [E09](#e09) |
| Soy hulls | 30 | 5.1 (calculated) | 47 | 15 | 2.3 | 5.2 | 2.10 | 60 (assumed) | 4.35 | 98% | 1.00 | [E05](#e05) |
| Wheat bran | 49 | 5.1 (calculated) | 20 | 21 | 3.8 | 5.6 | 2.77 | 60 (assumed) | 4.52 | 99% | 1.00 | [E04](#e04) |
| Rye grain spawn | 84 | 4.44 (calculated) | 5 | 8 | 1.1 | 2.0 | 1.65 | 50 (assumed) | 4.30 | 101% | 1.00 | [E03](#e03) |

- **Hardwood pellets.** Lignin 23%, cellulose plus hemicellulose about 71% and ash 0.5% are means for US hardwoods ([E06](#e06)). Gross energy is the mean of four hardwoods burned in a calorimeter ([E07](#e07)). Nitrogen 0.2% sits inside the range for oak sawdust: 0.34% and 0.41% measured ([E39](#e39), [E42](#e42)), and about 0.16% worked out from a carbon-to-nitrogen ratio of 300 ([E31](#e31)). Pellets are taken to match the wood they are pressed from: they leave the die hot, at about 150 °C, and are dried to 8% water or less ([E10](#e10)). No pellet-specific analysis was found, and sawdust has no usable entry in the feed tables, so the 3% easy fiber is an assumption ([04](04_substrate_chemistry_and_energy.md)). The 2% open food is also an assumption. Its support is the starch and sugar stored in the outer rings of oak trunks, 4.1% of dry matter on average and 2.0–6.4% across a year, and 2.3% in beech ([E48](#e48)).
- **Wheat straw.** Fiber, lignin, ash, water-soluble matter and gross energy come from one reference sample ([E01](#e01)); nitrogen is the feed-table mean ([E02](#e02)). Open food plus easy fiber is set close to the 45% of straw energy that ruminants digest, since a rumen has no lignin enzymes either ([E02](#e02)).
- **Coconut coir.** Two analyses disagree on lignin: 54.3% in one sample of raw pith ([E08](#e08)) and 30–46% across samples and fractions in another ([E49](#e49)). The model uses the higher figure. Lignin outweighs cellulose in both: 54.3% against 35.7% in the first, and 30–46% against 25–26% in the second. Nothing read measured coir’s soluble matter, ash, digestibility or energy, so those are assumptions ([04](04_substrate_chemistry_and_energy.md), [07](07_followup_gaps.md)).
- **Cardboard.** A compost table lists brown cardboard at 72% cellulose, 12% lignin and 1.7% ash and gives no nitrogen, digestibility or energy ([E09](#e09)). Pulping has already stripped much of the lignin shield, so two-thirds of the fiber is counted as easy: an assumption.
- **Soy hulls.** Feed-table means. Ruminants digest about 80% of their energy, and open food plus easy fiber is set close to that ([E05](#e05)).
- **Wheat bran.** Feed-table means: 23% starch, 7% sugars and 17% protein. Ruminants digest about 71% of its energy ([E04](#e04)).
- **Rye grain spawn.** Feed-table means: 62% starch and 10% protein. Ruminants digest about 86% of its energy ([E03](#e03)). The 50% water is the handbook’s grain recipe; one trial measured commercial spawn at 75% water ([S15](../source_docs/README.md#s15)).

The heat of each open-food pool is calculated from its protein, fat, starch and sugar at Handbook 74’s heats of combustion ([E11](#e11)). Open food plus easy fiber is set close to the share of each feed’s energy that ruminants digest, within five points: the model’s open and easy pools hold 47% of straw’s energy, 82% of soy hulls’, 75% of bran’s and 91% of rye’s, against 45%, 80%, 71% and 86% digested. Hardwood, coir and cardboard have no usable entry in the feed tables, so theirs is assumed. For the five ingredients with a measured gross energy, the four pools add up to 93–101% of it.

### Species

| Species | Access to open food / easy fiber / locked fiber | Speed, mm a day | Measured speed range, mm a day | Share of consumed dry matter that becomes mushroom (eta) | Mushroom dry matter, % of fresh weight | kcal per g of dry mushroom | Mushroom nitrogen, % of dry matter | Nitrogen recovery | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Oyster | 0.9 / 0.6 / 0.3 (assumed) | 8 | 7.5–9.0 | 0.2 | 10.8 | 4.3 (calculated) | 4.3 | 0.6 (assumed) | [E20](#e20), [E15](#e15), [E21](#e21), [E12](#e12) |
| Lion’s mane | 0.9 / 0.5 / 0.2 (assumed) | 4.5 | 2.4–5.5 | 0.2 | 11.4 | 4.3 (calculated) | 3.5 | 0.6 (assumed) | [E32](#e32), [E33](#e33), [E36](#e36), [E21](#e21), [E31](#e31), [E13](#e13) |
| Shiitake | 0.9 / 0.6 / 0.4 (assumed) | 2.5 (assumed) | None measured | 0.2 | 11.4 | 4.3 (calculated) | 3.4 | 0.6 (assumed) | [E39](#e39), [E31](#e31), [E16](#e16), [E22](#e22), [E14](#e14) |

- **Oyster.** The speed is the range measured down tubes of wheat straw ([E20](#e20)). On one corn stover mix, the paper prints lignin consumption of 23.6 and 35.1 for two oyster strains, in units it does not make clear ([E21](#e21)). Worked out in this note from yield and substrate loss, about a fifth of the dry matter an oyster crop consumes ends up in the mushrooms ([E15](#e15), [E21](#e21)).
- **Lion’s mane.** The speed range spans three studies: 2.4–3.3 mm a day in tubes of sunflower hulls ([E32](#e32)), 3.5–4.9 on plates ([E33](#e33)) and 5.1–5.5 in tubes of a supplemented mix ([E36](#e36)). On the corn stover mix the paper prints 4.9 for its lignin consumption, a fifth to a seventh of the oysters’ figures ([E21](#e21)).
- **Shiitake.** No tube measurement was found, so the speed is worked back from bags: shiitake took 44 days to fill oak sawdust ([E39](#e39)) where lion’s mane took 23.6 days in the same lab’s method ([E31](#e31)). Left on wheat straw for 12 weeks, shiitake removed up to 87% of the lignin ([E16](#e16)).
- **Eta.** One value, 0.2, serves all three species, because the spread within a species is as wide as the gaps between them. Fruit dry matter as a share of dry matter consumed was about 20% for oyster on wheat straw ([E15](#e15)); 18–22% for oyster, 17% for lion’s mane and 10–13% for shiitake on one corn stover mix ([E21](#e21)); and about 21% for shiitake on commercial sawdust ([E22](#e22)). These shares are worked out in this note from each paper’s yield and substrate loss with the USDA dry-matter figures ([E12](#e12), [E13](#e13), [E14](#e14)). Only the 28–36% for button mushroom is as printed in its source ([E17](#e17)).
- **The mushroom.** Dry matter and nitrogen are the USDA records: 10.76% and 4.31% for oyster, 11.40% and 3.51% for lion’s mane, 11.40% and 3.39% for shiitake ([E12](#e12), [E13](#e13), [E14](#e14)). The 4.3 kcal per g of dry mushroom is calculated from the USDA composition at Handbook 74’s heats ([E11](#e11)); nobody has burned these fruit bodies in a calorimeter ([04](04_substrate_chemistry_and_energy.md)).
- **Nitrogen recovery.** The 0.6 is assumed. It reproduces the highest plain-straw results, BE 101–107 ([E23](#e23), [E24](#e24), [S67](../source_docs/README.md#s67)), and Atila’s oak sawdust result ([E31](#e31)).
- **Molds.** Green mold and bacteria take all the open food and, in the weeks the race lasts, about half the easy fiber; these shares, 1 and 0.5, are assumed. The model assumes molds cannot open lignin. A review lists lignin-rich substrate among the ways to hold green mold back ([PMC13462021](../source_docs/README.md#pmc13462021)), and nothing read measured a mold growing on lignin ([06](06_contamination_spawn_and_practice.md)). A green mold colony widens 21–26 mm a day at 25 °C ([E19](#e19)), and molds favor a carbon-to-nitrogen ratio of 15–25 to 1 ([PMC13462021](../source_docs/README.md#pmc13462021)). A mold can burn about 280 kcal of food for each gram of nitrogen it finds, from the 30-to-1 carbon-to-nitrogen rule ([E18](#e18)).

### Treatments

| Treatment | Survivor share | Share of the bulk’s open food and nitrogen drained off |
| --- | --- | --- |
| Sterilized in a filter bag | 0.02 (assumed) | 0 |
| Hot-water soak, then drained | 0.25 (assumed) | 0.3 (assumed) |
| Boiling water poured on, nothing drained | 0.25 (assumed) | 0 |
| Hydrated-lime soak, then drained | 0.25 (assumed) | 0.2 (assumed) |
| No treatment | 1 | 0 |

The three pasteurizing treatments get the same survivor share because the trials found little between them. Contamination, the mean of green mold and inky cap, ran from 12% to 16% across steam, hot water and a chemical soak, with hot water highest ([E23](#e23)); every heat or lime treatment left almost no visible contamination at 1.25% spawn, and all 6 untreated bags were overrun ([S15](../source_docs/README.md#s15)). Sugars, nitrogen, phosphorus, potassium and calcium were found in the water drained from hot-soaked straw, and yield fell by at least 20% ([S67](../source_docs/README.md#s67)); the sizes 0.3 and 0.2 are assumed.

### Constants

| Constant | Value | Status and basis |
| --- | --- | --- |
| Heat of fiber | 4.2 kcal/g | Measured: cellulose and starch both burn at 4.20 kcal/g ([E11](#e11)) |
| Heat of lignin | 6.25 kcal/g | Calculated: White’s fit of wood heating value against lignin, read at 100% lignin, is 11,242 Btu/lb ([E07](#e07)) |
| Grain still open to molds | 0.15 | Assumed: the share of colonized grain’s food and nitrogen a mold can still take |
| Mold food per gram of nitrogen | 280 kcal | Calculated from the 30-to-1 carbon-to-nitrogen rule: 30 g of carbon is about 68 g of carbohydrate, about 280 kcal ([E18](#e18)) |
| Lignin guard | full access below 0.25, none above 0.65, floor 0.05 | Assumed, fitted to one coir trial ([S45](../source_docs/README.md#s45)) |
| Reference colonization | 12 days at 8 mm a day and 5% spawn | Assumed reference run |
| Yield band | ±30% | Set; 25 of the 43 published results the model can run fall inside it |
| Pressure bands | 120, 450, 900 | Calibrated against practice, not against contamination counts |

## Model against published results

The model can run 43 of the 51 published results. The other eight are listed without a model figure: a chemical soak, a fermented straw mix, a legume straw, sunflower hulls, a mix of paper, stalk and bran, two results whose recipe or treatment is not stated, and one yield measured per wet substrate. A row is inside the band when its reported value or range overlaps the modeled BE ±30%.

| Species | Substrate | Modeled as | Reported BE | Flushes | Contamination | Model BE | Inside the ±30% band | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Oyster | Rice straw, presoaked for 12 hours, then steamed | Straw, boiling pour, not drained, 3.2% spawn | 101.4 | 3 | 13.0%, the mean of green mold and inky cap | 80 | Yes | [E23](#e23) |
| Oyster | Rice straw, hot water, drained | Straw, hot soak, drained, 3.2% spawn | 90.4 | 3 | 16.0%, the mean of green mold and inky cap | 72 | Yes | [E23](#e23) |
| Oyster | Rice straw, chemical soak | Not modeled | 79.75 | 3 | 11.75%, the mean of green mold and inky cap | Not run | Not run | [E23](#e23) |
| Oyster | Wheat straw, pasteurized at 60–65 °C for 8 hours | Straw, boiling pour, not drained, 5% spawn | 105 | Not stated | Not reported | 84 | Yes | [E24](#e24) |
| Oyster | Wheat straw, autoclaved | Straw, sterilized, 5% spawn | 41.9 | Not stated | Not reported | 84 | No, model high | [E25](#e25) |
| Oyster | Wheat straw with 30% wheat bran, autoclaved | Straw + 30% bran, sterilized, 5% spawn | 45.3 | Not stated | Not reported | 101 | No, model high | [E25](#e25) |
| Oyster | Wheat straw, autoclaved | Straw, sterilized, 3% spawn | 35.9 | 2 | Not reported | 79 | No, model high | [E26](#e26) |
| Oyster | Waste paper, autoclaved | Cardboard, sterilized, 3% spawn | 34.2 | 2 | Not reported | 24 | No, model low | [E26](#e26) |
| Oyster | Sawdust, autoclaved | Hardwood, sterilized, 3% spawn | 9.7 | 2 | Not reported | 34 | No, model high | [E26](#e26) |
| Oyster | Straw, lime soak | Straw, lime soak, drained, 10% spawn | 41, basis not stated | Not stated | Contaminated bags were left out of the figure | 92 | No, model high | [S57](../source_docs/README.md#s57) |
| Oyster | Straw, hot water | Straw, hot soak, drained, 10% spawn | 29, basis not stated | Not stated | Contaminated bags were left out of the figure | 90 | No, model high | [S57](../source_docs/README.md#s57) |
| Oyster | Wheat straw, hot-water immersion | Straw, hot soak, drained, 5% spawn | 75.8, basis not stated (abstract only) | Not stated | Not reported | 77 | Yes | [S67](../source_docs/README.md#s67) |
| Oyster | Wheat straw with a commercial protein supplement at an unstated rate, autoclaved, averaged over five light colors | Straw + 5% soy hulls, sterilized, 3% spawn | 91 | 2 | Not reported | 82 | Yes | [S41](../source_docs/README.md#s41) |
| Oyster | Straw and sunflower husks 2:3, fermented to 65 °C | Not modeled | 21.2 (range 5.6–65.5) | Not stated | Mold on 5.1–6.6% of the substrate by weight in the worst strains | Not run | Not run | [E27](#e27) |
| Oyster | Maize stalk, no bran | Straw, boiling pour, not drained, 2% spawn | 67 | 3 | Not reported | 77 | Yes | [E28](#e28) |
| Oyster | Maize stalk with 12% wheat bran | Straw + 12% bran, boiling pour, not drained, 2% spawn | 113 | 3 | Not reported | 84 | No, model low | [E28](#e28) |
| Oyster | Maize stalk with 20% wheat bran | Straw + 20% bran, boiling pour, not drained, 2% spawn | 32 | 3 | 3 of 4 bags | 88 | No, model high | [E28](#e28) |
| Oyster | Wheat straw with 5% bran, autoclaved | Straw + 5% bran, sterilized, 3% spawn | 70.2 | Not stated | Not reported | 82 | Yes | [E20](#e20) |
| Oyster | Corn stover mix with 15% supplements, autoclaved | Straw + 15% bran, sterilized, 5% spawn | 76 (range 19–76) | Not stated | Not reported | 93 | Yes | [E21](#e21) |
| Oyster | Mixed straw, autoclaved | Straw, sterilized, 1.25% spawn | 66.8 | Not stated | None recorded | 75 | Yes | [S15](../source_docs/README.md#s15) |
| Oyster | Mixed straw, hot water at 63–70 °C | Straw, hot soak, drained, 1.25% spawn | 75.7 | Not stated | None recorded | 65 | Yes | [S15](../source_docs/README.md#s15) |
| Oyster | Mixed straw, lime soak | Straw, lime soak, drained, 1.25% spawn | 52 | Not stated | Slime mold and a small green mold, one bag each | 70 | Yes | [S15](../source_docs/README.md#s15) |
| Oyster | Mixed straw, untreated | Straw, no treatment, 1.25% spawn | 0 | Not stated | Pests in every replicate | 75 | No, model high | [S15](../source_docs/README.md#s15) |
| Oyster | Oak sawdust with 15% wheat bran, sterilized, incubated in the dark | Hardwood + 15% bran, sterilized, 5% spawn | 35.2 | Not stated | Not reported | 66 | No, model high | [S99](../source_docs/README.md#s99) |
| Oyster | Oak sawdust with 15% wheat bran, sterilized, incubated under blue light | Hardwood + 15% bran, sterilized, 5% spawn | 78.2 | Not stated | Not reported | 66 | Yes | [S99](../source_docs/README.md#s99) |
| Oyster | Sawdust with 20% bran, sterilized | Hardwood + 20% bran, sterilized, 2% spawn | 49.1 | Not stated | Not reported | 65 | Yes | [PMC13302646](../source_docs/README.md#pmc13302646) |
| Oyster | Waste paper, pasteurized | Cardboard, hot soak, drained, 5% spawn | 17.9 | Not stated | Not reported | 27 | No, model high | [E30](#e30) |
| Oyster | Waste paper 50%, corn stalk 25%, wheat bran 25% | Not modeled | 64.6 | Not stated | Not reported | Not run | Not run | [E30](#e30) |
| Oyster | Pure coir dust | Not modeled | 3.56 (range 0.61–3.56), per 100 g of wet substrate | Not stated | Not reported | Not run | Not run | [S45](../source_docs/README.md#s45) |
| Lion’s mane | Oak sawdust, no supplement, autoclaved | Hardwood, sterilized, 3% spawn, 68% water | 37.3 | 2 | Not reported | 36 | Yes | [E31](#e31) |
| Lion’s mane | Poplar sawdust, no supplement, autoclaved | Hardwood, sterilized, 3% spawn, 68% water | 32.4 | 2 | Not reported | 36 | Yes | [E31](#e31) |
| Lion’s mane | Wheat straw, no supplement, autoclaved | Straw, sterilized, 3% spawn | 19.5 | 2 | Not reported | 65 | No, model high | [E31](#e31) |
| Lion’s mane | Common vetch straw, no supplement, autoclaved | Not modeled | 28.2 | 2 | Not reported | Not run | Not run | [E31](#e31) |
| Lion’s mane | Oak sawdust with 15% wheat bran, sterilized, incubated in the dark | Hardwood + 15% bran, sterilized, 5% spawn | 27 | Not stated | Not reported | 51 | No, model high | [S99](../source_docs/README.md#s99) |
| Lion’s mane | Oak sawdust with 15% wheat bran, sterilized, incubated under blue light | Hardwood + 15% bran, sterilized, 5% spawn | 38.5 | Not stated | Not reported | 51 | Yes | [S99](../source_docs/README.md#s99) |
| Lion’s mane | Rubber sawdust, corn cob and rice bran 3:1:1, sterilized | Hardwood + 20% bran, sterilized, 2% spawn | 42.6 | Not stated | Not reported | 50 | Yes | [E35](#e35) |
| Lion’s mane | Sawdust with 18% bran and 2% corn flour, autoclaved | Hardwood + 20% bran, sterilized, 5% spawn | 90.9 | Not stated | Not reported | 56 | No, model low | [E34](#e34) |
| Lion’s mane | Wood chips with 20% bran (heat treatment not stated) | Hardwood + 20% bran, sterilized, 5% spawn | 92.5 | Not stated | Not reported | 56 | No, model low | [E33](#e33) |
| Lion’s mane | Rice straw 16%, corn cob 60%, bran 20% (heat treatment not stated) | Straw + 20% bran, sterilized, 5% spawn | 89.1 | Not stated | Not reported | 81 | Yes | [E33](#e33) |
| Lion’s mane | Corn stover mix with 15% supplements, autoclaved | Straw + 15% bran, sterilized, 5% spawn | 38 (range 32–44) | Not stated | Not reported | 78 | No, model high | [E21](#e21) |
| Lion’s mane | Sunflower seed hulls | Not modeled | 37.4 | 2 | Not reported | Not run | Not run | [E32](#e32) |
| Lion’s mane | Wheat straw | Not modeled | 88.9 (range 47.2–88.9) | Not stated | Not reported | Not run | Not run | [E37](#e37) |
| Shiitake | Oak sawdust, no supplement, autoclaved | Hardwood, sterilized, 3% spawn, 55% water | 30.6 | 3 | Not reported | 39 | Yes | [E39](#e39) |
| Shiitake | Oak sawdust with 15% wheat bran, sterilized, incubated in the dark | Hardwood + 15% bran, sterilized, 5% spawn | 62.3 | Not stated | Not reported | 73 | Yes | [S99](../source_docs/README.md#s99) |
| Shiitake | Oak sawdust with 15% wheat bran, sterilized, incubated under blue light | Hardwood + 15% bran, sterilized, 5% spawn | 69.8 | Not stated | Not reported | 73 | Yes | [S99](../source_docs/README.md#s99) |
| Shiitake | Oak sawdust with 48% grain and bran supplements, steamed at 111 °C for 20 minutes, which the authors call pasteurizing | Hardwood + 48% bran, sterilized, 5% spawn | 80.4 (range 71.4–88.8) | 3 | Not reported | 98 | Yes | [E40](#e40) |
| Shiitake | The same mix with 16% wheat straw in place of sawdust | Hardwood + 48% bran, sterilized, 5% spawn | 98.9 | 3 | Not reported | 98 | Yes | [E40](#e40) |
| Shiitake | Wheat straw, pasteurized at 65 °C | Straw, hot soak, drained, 5% spawn | 77.8 (range 66–93.1) | 2 | Not reported | 78 | Yes | [E41](#e41) |
| Shiitake | Wheat straw, pasteurized | Straw, boiling pour, not drained, 2% spawn | 68.8 | Not stated | Not reported | 77 | Yes | [E22](#e22) |
| Shiitake | Commercial sawdust block, sterilized | Not modeled | 94.2 | Not stated | Not reported | Not run | Not run | [E22](#e22) |
| Shiitake | Corn stover mix with 15% supplements, autoclaved | Straw + 15% bran, sterilized, 5% spawn | 44 (range 2.6–44) | Not stated | Not reported | 92 | No, model high | [E21](#e21) |

The model lands inside its band for 25 of the 43 results it can run. Of the 18 misses, 14 are the model running high and 4 running low. The likely reasons:

- **Light.** The same oak and bran recipe gave oyster BE 35.2 when incubated in the dark and 78.2 when incubated under blue light, and lion’s mane 27.0 and 38.5 ([S99](../source_docs/README.md#s99)). Both dark rows miss high.
- **Strain.** Both Lu studies used a lion’s mane strain selected for yield, and both of their sawdust rows miss low ([E33](#e33), [E34](#e34)). On the corn stover mix, two lion’s mane strains gave 32–44 and four shiitake strains 2.6–44, and both rows miss high ([E21](#e21)).
- **Flushes counted.** Miśkiewicz does not state how many flushes were counted, and both rows miss high ([E25](#e25)). Girmay counted two flushes, and its straw and sawdust rows miss high; it spawned at 8% of the air-dry weight, about 3% of the wet weight, and the kind of wood is not stated ([E26](#e26)).
- **Bags lost.** The model’s yield has no losses. The farm trial left contaminated bags out of its figures, and both of its rows miss high ([S57](../source_docs/README.md#s57)). Untreated straw gave no harvest, with pests in every replicate ([S15](../source_docs/README.md#s15)); the index scores that recipe 2400, very high, but the modeled yield still assumes a crop.
- **Supplement overshoot.** On maize stalk, 12% bran lifted BE from 67 to 113 and 20% dropped it to 32, with 3 of 4 bags contaminated ([E28](#e28)). The model misses the 12% row low and the 20% row high, because in the model supplements only ever add yield.
- **Substrate.** Lion’s mane on autoclaved wheat straw gave 19.5 against the model’s 65, the Part 2 disagreement ([E31](#e31)). Waste paper is run as cardboard: Tesfay’s paper row misses high ([E30](#e30)) and Girmay’s misses low ([E26](#e26)).

Read the modeled yield as what a clean, well-lit crop of a good strain could reach, not as a forecast. Two results that sit outside the table point the same way. An Oregon farm trial got 358 g of blue oyster per bag on plain oak pellets and 350 g with 10% bran, and 271 g of lion’s mane on plain oak pellets, first flush only ([S39](../source_docs/README.md#s39)). Soy hulls about doubled oyster yield on lime-soaked straw ([S22](../source_docs/README.md#s22)).

## Contamination pressure against practice

The index multiplies three things:

- **Food molds can reach.** This is capped by nitrogen: molds thrive at a carbon-to-nitrogen ratio of 15–25 to 1, where mushrooms want 30–90 to 1 ([PMC13462021](../source_docs/README.md#pmc13462021)), and compost science puts the optimum near 30 to 1 ([E18](#e18)).
- **Survivors.** The share of competitors the treatment leaves, from the treatments table.
- **Days.** How long the mushroom takes to colonize, from its speed and the spawn rate.

Index values below are from the model’s reference run.

| Species | Recipe | Index | Band | What practice says | Source |
| --- | --- | --- | --- | --- | --- |
| Oyster | Sawdust with 20% bran, sterilized, 5% spawn | 17 | Low | Standard practice | [S53](../source_docs/README.md#s53) |
| Lion’s mane | Sawdust with 20% bran, sterilized, 5% spawn | 30 | Low | Standard practice | [E38](#e38) |
| Shiitake | Sawdust with 20% bran, sterilized, 5% spawn | 54 | Low | Standard practice | [S23](../source_docs/README.md#s23) |
| Oyster | Hardwood pellets, boiling pour, 15% spawn | 46 | Low | Sold as a no-sterilize recipe | [S95](../source_docs/README.md#s95) |
| Lion’s mane | Hardwood pellets, boiling pour, 20% spawn | 80 | Low | The guide’s own home trial; no published result | None |
| Oyster | Wheat straw, hot soak, drained, 5% spawn | 325 | Moderate | Standard practice, with some bags lost | [S16](../source_docs/README.md#s16), [E23](#e23) |
| Oyster | Sawdust with 20% bran, boiling pour, 5% spawn | 210 | Moderate | Extension guides say to sterilize this | [S53](../source_docs/README.md#s53) |
| Oyster | Master’s Mix (half hardwood, half soy hulls), boiling pour, 5% spawn | 387 | Moderate | Growers sterilize this | [E50](#e50) |
| Lion’s mane | Wheat straw, hot soak, drained, 5% spawn | 578 | High | Nobody reports doing it | [E38](#e38) |
| Shiitake | Wheat straw, hot soak, drained, 7% spawn | 917 | Very high | Works in some trials; older ones lost yield to green mold | [E41](#e41), [E40](#e40) |
| Oyster | Wheat straw, no treatment, 5% spawn | 1464 | Very high | Fails: mold in 6 of 6 untreated bags by week three, and no harvest | [S15](../source_docs/README.md#s15) |

The index ranks sterile mixes lowest, plain pellets low, pasteurized straw moderate for oyster and high to very high for the slower species, and untreated straw very high, which matches practice. It does not separate sawdust with bran under a boiling pour (210) from hot-soaked straw (325) for oyster, both moderate. Extension guides say to sterilize supplemented sawdust ([S53](../source_docs/README.md#s53)), which suggests the index underrates raw bran, but one supplier’s pellet block with soy and cottonseed hulls skips sterilizing and warns that the risk rises the longer the block sits ([S95](../source_docs/README.md#s95)).

What the index leaves out:

- Sterilized straw was the most open to added green mold, in 5 of 5 replicates, while untreated and hot-water-treated straw resisted it until mushroom spawn was present ([E46](#e46)). Surviving microbes are a brake the index does not count; it counts them only as a threat.
- In autoclaved shiitake blocks, yield peaked at 7.5% bran and Penicillium spread from 10% bran up ([E47](#e47)).
- Warm rooms tilt the race toward green mold ([PMC5658199](../source_docs/README.md#pmc5658199)).
- In the one trial that counted it, contamination ran from 12% to 16% across steam, hot water and a chemical soak, the mean of green mold and inky cap, with hot water highest ([E23](#e23)); the index gives every pasteurizing treatment the same survivor share.

## What growers and guides do

Lean material gets pasteurized and 5–10% spawn; enriched material gets sterilized, at 2–5% spawn in the extension guides; where a reason is given, it is almost always food or time ([S16](../source_docs/README.md#s16), [S53](../source_docs/README.md#s53), [S23](../source_docs/README.md#s23)). Most trials read used 1.25–8% spawn ([S15](../source_docs/README.md#s15), [E26](#e26), [E32](#e32)), and extension guides advise 5–10% for straw ([S16](../source_docs/README.md#s16), [S53](../source_docs/README.md#s53)); one study compiled in a review went to 16% and 18% and found both out-yielded 12% ([S65](../source_docs/README.md#s65)). The guide’s oyster bucket, at 15% spawn, sits just under that, and its lion’s mane bucket, at 20%, just over it.

| Who | Source type | Substrate | Treatment | Spawn rate | Reason given | Source |
| --- | --- | --- | --- | --- | --- | --- |
| Oyster on straw | Extension | Chopped straw, nothing added | Hot water at about 165 °F for 1–2 hours, drained and cooled | 5–10% | Lean straw only needs pasteurizing; more spawn colonizes faster and lowers the risk. | [S16](../source_docs/README.md#s16), [S53](../source_docs/README.md#s53) |
| Oyster on straw, low energy | Extension | Straw, nothing added | Lime soak at pH 12–13 for 16–18 hours, or a cold ferment of 5–10 days | Not given | Cornell notes high contamination rates for the cold ferment. | [S60](../source_docs/README.md#s60) |
| Oyster on lime straw with soy hulls | Extension | Straw with half a pound of soy hulls per 10 lb damp straw | Lime soak overnight | 5% of damp weight | About double the yield in Cornell’s trial, with no contamination counts reported. | [S22](../source_docs/README.md#s22) |
| Oyster on pellets | Supplier | Hardwood fuel pellets with cottonseed and soy hull pellets | Boiling water, no sterilizing | 1.5 cups of grain spawn to 5 cups of pellets | Field & Forest says the risk of contamination rises the longer the block sits. | [S95](../source_docs/README.md#s95) |
| Any species on supplemented sawdust | Extension | Sawdust with bran or soy hulls | Fully sterilized | 2–5% | Supplements raise nitrogen and yield, and raise the contamination risk unless the mix is properly treated. | [S53](../source_docs/README.md#s53) |
| Shiitake | Extension | Supplemented sawdust | Pressurized steam | About 2.5% | Sterility matters most with nitrogen-rich mixes; shiitake takes 42–84 days to colonize where oyster takes 10–20, and stretching one bag of spawn over 50 bags slowed colonization and raised contamination. | [S23](../source_docs/README.md#s23) |
| Lion’s mane | Production standards | Cottonseed hulls, corn cob or sawdust with bran | Sterilized in every one of eight Chinese standards | 3–8% in the trials read | None of the eight standards uses straw as the base. | [E38](#e38), [E31](#e31), [E32](#e32) |
| The general rule | Extension | Straw and sawdust | Not given | Not given | A University of California sheet calls plain straw and sawdust nitrogen-poor and semi-selective, and says adding nitrogen always raises the risk of contamination. | [E51](#e51) |

## Trends between mushrooms

Three things travel together across cultivated mushrooms: how fast the mycelium moves, how much lignin it can take, and how rich and how clean its substrate has to be. Fast lignin-takers such as oyster get lean straw and a light treatment ([E20](#e20), [E21](#e21), [S16](../source_docs/README.md#s16)). Slow species such as shiitake and lion’s mane get rich mixes and full sterilization ([E40](#e40), [E38](#e38)). Species that cannot open lignin, such as paddy straw and button mushrooms, get soft or composted material ([E45](#e45), [E18](#e18)).

| Mushroom | Latin name | How it feeds | Speed | Usual substrate and treatment | BE in the studies cited | Sources |
| --- | --- | --- | --- | --- | --- | --- |
| Oyster | *Pleurotus ostreatus* | Takes lignin and carbohydrate together: on one corn stover mix the paper prints lignin consumption of 23.6 and 35.1 for two strains, in units it does not make clear. | 7.5–9.0 mm a day down wheat straw | Pasteurized straw, or sterilized sawdust mixes | 19–105 | [E21](#e21), [E20](#e20), [E24](#e24) |
| King oyster | *Pleurotus eryngii* | A white rot like the oyster, slower. | 5.6–6.4 mm a day down wheat straw | Sterilized, supplemented mixes | 32–88 | [E20](#e20), [E21](#e21), [E22](#e22) |
| Pioppino | *Cyclocybe cylindracea* | Used the cellulose and left the lignin alone in a commercial-substrate comparison. | 4.4–5.4 mm a day down wheat straw | Sterilized, supplemented mixes | 32–69 | [E22](#e22), [E20](#e20) |
| Shiitake | *Lentinula edodes* | Strips lignin first: up to 87% of wheat straw’s lignin in 12 weeks. | Slow: 44 days to fill a bag of oak sawdust | Sterilized oak sawdust with supplements | 31 on plain oak to 99 heavily supplemented | [E16](#e16), [E39](#e39), [E40](#e40) |
| Lion’s mane | *Hericium erinaceus* | Takes little lignin: on the same corn stover mix the paper prints 4.9, a fifth to a seventh of the two oyster strains’ 23.6 and 35.1 (units unclear). | 2.4–5.5 mm a day | Sterilized hardwood, cottonseed hull or corn cob mixes with bran | 12–92 | [E21](#e21), [E32](#e32), [E36](#e36), [E38](#e38), [E31](#e31), [E33](#e33) |
| Enoki | *Flammulina velutipes* | Used the cellulose and left the lignin alone. | Not found | Sterilized, supplemented mixes | 30 | [E22](#e22) |
| Reishi | *Ganoderma lucidum* | A wood specialist: it did not fruit on nitrogen-rich coffee grounds or hazelnut husk. | Not found | Sterilized oak or beech sawdust | 5–9 | [E42](#e42) |
| Wood ear | *Auricularia* | Two species on rubber sawdust: one gave 105–134, the other lost 87% of its bags to contamination on plain sawdust. | Not found | Sterilized rubber sawdust recipes | 105–134 for the better species | [E43](#e43) |
| Paddy straw | *Volvariella volvacea* | Does not break down lignin, so it lives on the soft part of the straw. | Not found | Rice straw and other soft farm residues | 34 on rice straw | [E45](#e45) |
| Button | *Agaricus bisporus* | Grows on compost: composting first turns the nitrogen into forms the mushroom can use and molds mostly cannot. | Not found | Composted straw and manure, then pasteurized, 2.1–2.7% nitrogen | About 300 kg of mushrooms per tonne of fresh compost; 28–36% of the dry matter consumed ends up in mushrooms | [E18](#e18), [E17](#e17) |
| Wine cap | *Stropharia rugosoannulata* | Has cellulases and laccases, per the trial’s authors, who say it grows on unprocessed material. | Not found | Greenhouse beds of rice straw and husk with other residues at about 8% spawn; no heat treatment is described | 47–72 | [E44](#e44) |

## Gaps

These are the gaps in the notes that bear on the three parts of the theory.

**Part 1: energy and access**

- No study has measured the energy each species takes from a substrate; the evidence is mass losses, lignin removal and BE ([01](01_oyster_yields_by_substrate.md), [02](02_lions_mane_evidence.md), [05](05_bioenergetics_and_enzymes.md)).
- No verified heat of combustion was found for coir pith or corrugated cardboard, and none for fresh or spent substrate or for the fruit bodies ([04](04_substrate_chemistry_and_energy.md), [05](05_bioenergetics_and_enzymes.md), [07](07_followup_gaps.md)).
- No usable digestibility figure was found for hardwood sawdust or cardboard. The only untreated wood value opened is aspen, 23.0–23.4% in vitro, and the cardboard figures sit on a datasheet marked as under construction ([07](07_followup_gaps.md)).
- Sawdust, coir and cardboard have no usable entry in the feed tables, so their easy-fiber shares are assumed ([04](04_substrate_chemistry_and_energy.md)). Coir pith digestibility and mass loss during incubation were not found ([07](07_followup_gaps.md)).
- No direct nitrogen balance of fruit bodies was found for shiitake, lion’s mane or oyster, so nitrogen recovery is assumed ([05](05_bioenergetics_and_enzymes.md)).

**Part 2: lion’s mane, straw and molds**

- No pasteurized, hot-water or lime lion’s mane trial reports contamination counts, and no trial compares pasteurized straw with pasteurized hardwood for lion’s mane ([02](02_lions_mane_evidence.md)).
- No lion’s mane result on a boiling-water pour or in a bucket was found, and the Oregon pellet trial does not document its heat treatment ([02](02_lions_mane_evidence.md)).
- No measured shiitake growth rate was found: the model’s 2.5 mm a day is worked back from bag colonization days ([07](07_followup_gaps.md)). No paper compares the growth of lion’s mane with oyster or shiitake by the same method ([02](02_lions_mane_evidence.md)).
- Contamination rates are rarely reported, and links between nitrogen and contamination rest on author statements rather than measurements ([03](03_other_species_and_comparisons.md)).
- No survivor counts by temperature and hold time exist for mushroom substrates, so the survivor shares are assumed ([06](06_contamination_spawn_and_practice.md)).
- No mill temperature, hold time or microbe count was found for fuel pellets, and no trial compares boiling-water hydration of pellets with steam pasteurization ([04](04_substrate_chemistry_and_energy.md), [06](06_contamination_spawn_and_practice.md)).
- No nitrogen analysis of fuel pellets or cardboard was found ([07](07_followup_gaps.md)).

**Part 3: grain spawn on a nearly empty substrate**

- No experiment varies spawn rate on a nearly inert substrate for any species ([01](01_oyster_yields_by_substrate.md), [03](03_other_species_and_comparisons.md), [06](06_contamination_spawn_and_practice.md)).
- No study reports contamination across a spawn-rate gradient with the treatment held fixed ([06](06_contamination_spawn_and_practice.md)).
- No lion’s mane trial varies spawn rate, and no paper says whether the spawn grain is in its BE denominator ([02](02_lions_mane_evidence.md)).

## Source index

E01 to E47 are the page’s own sources in the order the page first listed them, and E48 and E49 are the two added on December 8. E50 and E51 are existing site sources with no core record.

| ID | Citation | Link | What was read | What this note uses it for |
| --- | --- | --- | --- | --- |
| <a id="e01"></a>E01 | Idaho National Laboratory · Wheat straw reference material, composition sheet (2016) | [Link](https://bioenergylibrary.inl.gov/content/uploads/36/2024/12/Reference-Materials_Wheat-Straw_AH-20161128.pdf) | Full text (three-page composition sheet) | Wheat straw fiber, lignin, ash, water-soluble matter and gross energy (4.30 kcal/g) |
| <a id="e02"></a>E02 | Feedipedia · Wheat straw: composition and digestibility | [Link](https://www.feedipedia.org/node/12758) | Page extract (datasheet tables read in full) | Straw nitrogen (0.67%), the 45% of its energy ruminants digest and the 37% they can use |
| <a id="e03"></a>E03 | Feedipedia · Rye grain: composition and digestibility | [Link](https://www.feedipedia.org/node/12542) | Page extract (datasheet tables read in full) | Rye grain composition, gross energy (4.30 kcal/g) and the 72% of its energy ruminants can use |
| <a id="e04"></a>E04 | Feedipedia · Wheat bran: composition and digestibility | [Link](https://www.feedipedia.org/node/726) | Page extract (datasheet tables read in full) | Wheat bran composition, gross energy (4.52 kcal/g) and the 58% of its energy ruminants can use |
| <a id="e05"></a>E05 | Feedipedia · Soybean hulls: composition and digestibility | [Link](https://www.feedipedia.org/node/719) | Page extract (datasheet tables read in full) | Soy hull composition, gross energy (4.35 kcal/g) and the 63% of its energy ruminants can use |
| <a id="e06"></a>E06 | USDA Forest Products Laboratory · Cell wall chemistry of wood (Rowell et al. 2013) | [Link](https://research.fs.usda.gov/treesearch/42245) | Part of the full text (first five pages, Table 3.1) | Lignin, cellulose plus hemicellulose and ash means for US hardwoods |
| <a id="e07"></a>E07 | Wood and Fiber Science · Lignin, extractives and the heating value of wood (White 1987) | [Link](https://wfs.swst.org/index.php/wfs/article/view/721) | Full text (page images) | Hardwood gross energy (4.74 kcal/g) and lignin’s 6.25 kcal/g from the heating-value fit |
| <a id="e08"></a>E08 | Agricultural Sciences · What raw coir pith is made of (Muthurayar & Dhanarajan 2013) | [Link](https://doi.org/10.4236/as.2013.45B005) | Full text | The coir pith lignin (54.3%), cellulose (35.7%) and nitrogen (0.31%) the model uses |
| <a id="e09"></a>E09 | Cornell Waste Management Institute · Lignin and cellulose in compost materials, a table | [Link](https://compost.css.cornell.edu/calc/lignin.noframes.html) | Page extract (a secondary compilation) | Brown cardboard cellulose (72%), lignin (12%) and ash (1.7%) |
| <a id="e10"></a>E10 | Penn State Extension · Manufacturing fuel pellets from biomass | [Link](https://extension.psu.edu/manufacturing-fuel-pellets-from-biomass) | Page extract | Pellets leave the die at about 150 °C and are dried to 8% water or less |
| <a id="e11"></a>E11 | USDA Agriculture Handbook 74 · Energy value of foods: heats of combustion (Merrill & Watt) | [Link](https://ars.usda.gov/ARSUSERFILES/80400535/DATA/CLASSICS/USDA%20HANDBOOK%2074.PDF) | Full text, selected tables (scanned 1955 edition) | Heats of combustion: 4.2 kcal/g for cellulose and starch, and the heats behind each open-food value |
| <a id="e12"></a>E12 | USDA FoodData Central · Oyster mushrooms, raw: water and nitrogen | [Link](https://fdc.nal.usda.gov/food-details/1999627/nutrients) | Page extract (database record) | Oyster fruit body water and nitrogen |
| <a id="e13"></a>E13 | USDA FoodData Central · Lion’s mane mushrooms, raw: water and nitrogen | [Link](https://fdc.nal.usda.gov/food-details/1999626/nutrients) | Page extract (database record; its energy row was not retrieved) | Lion’s mane fruit body water and nitrogen |
| <a id="e14"></a>E14 | USDA FoodData Central · Shiitake mushrooms, raw: water and nitrogen | [Link](https://fdc.nal.usda.gov/food-details/1999628/nutrients) | Page extract (database record) | Shiitake fruit body water and nitrogen |
| <a id="e15"></a>E15 | Applied and Environmental Microbiology · What oyster mycelium removes from wheat straw (Tsang et al. 1987) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC203859) | Abstract only | Yield and substrate loss, from which this note works out that about 20% of the dry matter an oyster crop consumes ends up in the mushrooms |
| <a id="e16"></a>E16 | Journal of Animal Science and Biotechnology · Shiitake on wheat straw and wood chips over 12 weeks (van Kuijk et al. 2016) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC5034620) | Full text | Shiitake removed up to 87% of wheat straw’s lignin in 12 weeks |
| <a id="e17"></a>E17 | Wageningen UR · Dry matter balance of button mushroom crops (Baars et al. 2015) | [Link](https://edepot.wur.nl/420929) | Full text | Button mushroom: 28–36% of consumed dry matter ends up in the mushrooms |
| <a id="e18"></a>E18 | Applied Microbiology and Biotechnology · Nitrogen in button mushroom compost, a review (Noble et al. 2024) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC10798912/) | Full text | Compost nitrogen and a carbon-to-nitrogen optimum near 30 to 1 |
| <a id="e19"></a>E19 | Annals of the Faculty of Engineering Hunedoara · How fast green mold strains grow, by temperature (Kredics et al. 2009) | [Link](https://annals.fih.upt.ro/pdf-full/2009/ANNALS-2009-4-40.pdf) | Full text | Green mold colony growth by temperature (21–26 mm a day at 25 °C) |
| <a id="e20"></a>E20 | BioMed Research International · Four mushrooms on wheat straw and olive mill waste, with growth rates (Zervakis et al. 2013) | [Link](https://doi.org/10.1155/2013/546830) | Full text | Four species on one straw recipe (BE 69–100) and oyster speed (7.5–9.0 mm a day); one evidence row |
| <a id="e21"></a>E21 | PLOS ONE · Seventeen strains of five mushrooms on one corn stover mix (Lorenzana-Moreno et al. 2023) | [Link](https://doi.org/10.1371/journal.pone.0286514) | Full text | Lignin consumption by species (units unclear), strain spread, and the data behind this note’s eta figures for three species; three evidence rows |
| <a id="e22"></a>E22 | Microorganisms · Four mushrooms on commercial substrates and what each broke down (Zied et al. 2023) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC10142386/) | Full text (Table S1 not read) | Enoki and pioppino left the lignin; the data behind a shiitake eta of about 21%, worked out in this note; two shiitake rows |
| <a id="e23"></a>E23 | Agraarteadus · Steam, hot water and chemical treatment of rice straw for oyster (Shrestha et al. 2021) | [Link](https://doi.org/10.15159/jas.21.03) | Full text | Contamination from 12% to 16% across three straw treatments, the mean of green mold and inky cap, with hot water highest; three oyster rows |
| <a id="e24"></a>E24 | Scientifica · Oyster on wheat straw and olive pruning residues (Abou Fayssal et al. 2020) | [Link](https://doi.org/10.1155/2020/3950357) | Full text | One of the highest plain-straw oyster results found (BE 105) |
| <a id="e25"></a>E25 | Scientific Reports · Bran and other farm by-products added to oyster straw (Miśkiewicz et al. 2025) | [Link](https://doi.org/10.1038/s41598-025-26843-y) | Full text | Two autoclaved oyster straw rows. Also core record PMC12663327 ([catalog section](../source_docs/README.md#substrate-spawn-and-yield)) |
| <a id="e26"></a>E26 | AMB Express · Oyster on cotton seed, paper waste, wheat straw and sawdust (Girmay et al. 2016) | [Link](https://doi.org/10.1186/s13568-016-0265-1) | Full text | Four autoclaved oyster substrates (three modeled), spawned at 8% of the air-dry weight, about 3% of the wet weight. Also core record PMC5050175 ([catalog section](../source_docs/README.md#substrate-spawn-and-yield)) |
| <a id="e27"></a>E27 | BioResources · Nineteen oyster strains on one straw and sunflower-husk substrate (Myronycheva et al. 2017) | [Link](https://bioresources.cnr.ncsu.edu/resources/assessment-of-the-growth-and-fruiting-of-19-oyster-mushroom-strains-for-indoor-cultivation-on-lignocellulosic-wastes) | Full text | Strain spread: thirteen *Pleurotus ostreatus* strains from BE 5.6 to 65.5 on one substrate |
| <a id="e28"></a>E28 | Food Science and Technology · Wheat bran doses on maize stalk for oyster (Mkhize et al. 2017) | [Link](https://doi.org/10.1590/1678-457X.27216) | Full text | Bran doses on maize stalk (67, 113, 32), the supplement overshoot |
| <a id="e29"></a>E29 | Bioresource Technology · Spawn and supplement rates on switchgrass for oyster (Royse et al. 2004) | [Link](https://doi.org/10.1016/s0960-8524(03)00151-2) | Abstract only | On switchgrass, yield rose with spawn rate but stayed under half of a rich mix |
| <a id="e30"></a>E30 | AMB Express · Oyster on waste paper with corn stalk and wheat bran (Tesfay et al. 2020) | [Link](https://doi.org/10.1186/s13568-020-0945-8) | Full text | Waste paper alone and with stalk and bran. Also core record PMC6969873 ([catalog section](../source_docs/README.md#substrate-spawn-and-yield)) |
| <a id="e31"></a>E31 | Scientia Horticulturae · Lion’s mane on six unsupplemented substrates (Atila 2019) | [Link](https://doi.org/10.1016/j.scienta.2019.108779) | Full text | The head-to-head lion’s mane trial (oak 37.3, poplar 32.4, straw 19.5) and an oak carbon-to-nitrogen ratio of about 300 |
| <a id="e32"></a>E32 | International Journal of Medicinal Mushrooms · Lion’s mane on sunflower seed hulls (Figlas et al. 2007) | [Link](http://hdl.handle.net/11336/30430) | Full text (author proof) | Lion’s mane tube speed (2.4–3.3 mm a day), 8% spawn and the sunflower hull row |
| <a id="e33"></a>E33 | Frontiers in Plant Science · A straw and corn cob formula for lion’s mane (Lu et al. 2024) | [Link](https://doi.org/10.3389/fpls.2024.1436385) | Full text | A straw and corn cob formula against wood chips (89.1, 92.5) and lion’s mane plate speed. Also core record [S46](../source_docs/README.md#s46) |
| <a id="e34"></a>E34 | Horticulturae · Crop straw replacing sawdust for lion’s mane (Lu et al. 2025) | [Link](https://doi.org/10.3390/horticulturae11101220) | Full text | Corn straw in place of 20% and 40% of a sawdust mix (92.3, 70.5). Also core record [S47](../source_docs/README.md#s47) |
| <a id="e35"></a>E35 | Scientific Reports · Rubber and bamboo sawdust for lion’s mane (Chutimanukul et al. 2023) | [Link](https://doi.org/10.1038/s41598-023-40601-y) | Full text | Rubber sawdust lion’s mane row (42.6) |
| <a id="e36"></a>E36 | Foods · Ginger straw in lion’s mane substrate, with tube growth rates (Zhang et al. 2026) | [Link](https://doi.org/10.3390/foods15050898) | Full text | Lion’s mane tube speed in a supplemented mix (5.1–5.5 mm a day). Also core record PMC12985026 ([catalog section](../source_docs/README.md#substrate-spawn-and-yield)) |
| <a id="e37"></a>E37 | International Journal of Medicinal Mushrooms · Five lion’s mane strains on wheat straw (Mishra et al. 2026) | [Link](https://doi.org/10.1615/intjmedmushrooms.2026063599) | Abstract only | Two lion’s mane strains on wheat straw (47 and 89) |
| <a id="e38"></a>E38 | Journal of Fungi · Eight Chinese production standards for lion’s mane compared (Yang et al. 2026) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC13117637) | Full text (review) | Eight Chinese lion’s mane standards all sterilize and none uses straw. Also core record PMC13117637 ([catalog section](../source_docs/README.md#specialty-species-and-ecology)) |
| <a id="e39"></a>E39 | Scientia Horticulturae · Shiitake on five unsupplemented substrates (Atila 2019) | [Link](https://doi.org/10.1016/j.scienta.2018.10.029) | Full text | Shiitake on plain oak (30.6 in 44 days) and oak nitrogen (0.34%) |
| <a id="e40"></a>E40 | Bioresource Technology · Wheat straw in oak sawdust substrate for shiitake (Royse & Sánchez 2007) | [Link](https://doi.org/10.1016/j.biortech.2006.08.023) | Full text | Straw in oak sawdust for shiitake (80.4, 98.9), steamed at 111 °C for 20 minutes, which the authors call pasteurizing, and older pasteurized-straw trials lost to green mold |
| <a id="e41"></a>E41 | Brazilian Journal of Microbiology · Shiitake on pasteurized wheat straw with supplemented spawn (Gaitán-Hernández et al. 2014) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC4166270/) | Abstract and tables only | Shiitake on pasteurized straw (77.8), and 188 with enriched spawn |
| <a id="e42"></a>E42 | PLOS ONE · Reishi on oak, beech, straw and husk substrates (Akcay et al. 2025) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12282901/) | Full text | Reishi on oak and other substrates (trends table) and oak nitrogen (0.41%) |
| <a id="e43"></a>E43 | Life · Two wood ear species on rubber sawdust recipes (Jatuwong et al. 2026) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC13705923/) | Full text (tables and methods) | Two wood ear species on rubber sawdust (trends table). Also core record PMC13705923 ([catalog section](../source_docs/README.md#specialty-species-and-ecology)) |
| <a id="e44"></a>E44 | Open Life Sciences · Wine cap on nine farm and orchard residues (Shen et al. 2026) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC12917568/) | Full text | Wine cap in greenhouse beds of rice straw, husk and other residues (trends table) |
| <a id="e45"></a>E45 | Revista Internacional de Contaminación Ambiental · Paddy straw mushroom on farm residues (Salmones et al. 1996) | [Link](https://www.revistascca.unam.mx/rica/index.php/rica/article/download/31098/28804/67633) | Full text (one table not legible) | Paddy straw mushroom on rice straw (trends table) |
| <a id="e46"></a>E46 | Brazilian Journal of Microbiology · Which substrate treatments hold back added green mold (Colavolpe et al. 2014) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC4323299/) | Full text | Sterilized straw was the most open to added green mold. Also core record PMC4323299 ([catalog section](../source_docs/README.md#contamination-and-process-comparisons)) |
| <a id="e47"></a>E47 | Hokkaido Forest Products Research Institute · Bran level, molds and shiitake yield, in Japanese (Gisusi et al. 2000) | [Link](https://www.hro.or.jp/upload/10675/20014610105.pdf) | Full text (in Japanese; yield-table column alignment inferred) | Shiitake yield peaked at 7.5% bran and Penicillium spread from 10% up |
| <a id="e48"></a>E48 | Tree Physiology · Starch and sugar stored in oak and beech trunks (Barbaroux & Bréda 2002) | [Link](https://doi.org/10.1093/treephys/22.17.1201) | Abstract only | Starch and sugar in oak trunks (4.1% of dry matter, 2.0–6.4% across a year) and beech (2.3%), support for hardwood’s 2% open food |
| <a id="e49"></a>E49 | CORD · Coir pith composition, and composting it with an oyster fungus (Radhakrishnan et al. 2012) | [Link](https://journal.coconutcommunity.org/index.php/journalicc/article/download/107/94) | Full text, keyword-filtered lines only (see [07](07_followup_gaps.md)) | A second coir pith analysis: lignin 30–46%, cellulose 25–26%, nitrogen 0.24–0.26% |
| <a id="e50"></a>E50 | FreshCap · Substrates and Master’s Mix | [Link](https://freshcap.com/blogs/growing/understanding-mushroom-substrates) | Not recorded | Growers sterilize Master’s Mix (practice check) |
| <a id="e51"></a>E51 | UC ANR · Substrates, sterilization and spawn: grain jars cooked twice, a day apart | [Link](https://ucanr.edu/sites/default/files/2011-06/111961.pdf) | Full text | Plain straw and sawdust are nitrogen-poor and semi-selective, and added nitrogen raises the contamination risk |

Existing site sources that this note reuses and that have a core record are cited by their core ID:

| Site key | Core record | Citation | Link | What was read | What this note uses it for |
| --- | --- | --- | --- | --- | --- |
| `spawnRate` | [S66](../source_docs/README.md#s66) | Applied Microbiology and Biotechnology · Spawn rate and oyster yield (Royse et al. 2002) | [Link](https://doi.org/10.1007/s00253-001-0915-2) | Abstract only | Spawn at 3.75% fruited 9.2 days sooner than at 1.25% |
| `hotWaterStraw` | [S67](../source_docs/README.md#s67) | Revista Iberoamericana de Micología · Hot-water soaking of straw lowers oyster yield (Mejía & Albertó 2013) | [Link](https://doi.org/10.1016/j.riam.2012.11.004) | Abstract only | Sugars and nitrogen in the drained water, a fungicide arm at BE 106.9, and one evidence row whose BE basis is not stated |
| `limeStraw` | [S57](../source_docs/README.md#s57) | SARE · Lime, heat, wood ash and fermentation for oyster straw (2017) | [Link](https://projects.sare.org/project-reports/fne15-825/) | Full text of the report | Two farm-trial rows |
| `pelletTrial` | [S39](../source_docs/README.md#s39) | SARE · Oak pellets vs hemp stalks for blue oyster and lion’s mane (2026) | [Link](https://projects.sare.org/project-reports/fw23-422/) | Page extract (machine-written summary) | Blue oyster and lion’s mane yields on plain oak pellets |
| `substrate` | [S22](../source_docs/README.md#s22) | Cornell Small Farms · DIY mushroom substrates, with a lime-straw and soy hull trial | [Link](https://smallfarms.cornell.edu/2025/04/the-science-of-diy-mushroom-substrates/) | Page extract | Soy hulls about doubled yield on lime-soaked straw |
| `cornellMethods` | [S60](../source_docs/README.md#s60) | Cornell Small Farms · Four methods of commercial cultivation | [Link](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/4-four-methods-of-commercial-cultivation/) | Page extract | Lime soak and cold ferment for straw |
| `stages` | [S23](../source_docs/README.md#s23) | Cornell Small Farms · Seven stages of cultivation | [Link](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/2-seven-stages-of-cultivation/) | Page extract | Shiitake practice, colonization days and sterility for nitrogen-rich mixes |
| `ncat` | [S53](../source_docs/README.md#s53) | NCAT · Mushroom cultivation and materials | [Link](https://www.ncat.org/publication/mushroom-cultivation/) | Full text | Spawn rates by substrate and sterilizing supplemented sawdust |
| `straw` | [S16](../source_docs/README.md#s16) | UF/IFAS · DIY oyster mushroom guide (PDF) | [Link](https://ask.ifas.ufl.edu/publication/SS662/pdf) | Full text | Hot-water pasteurized straw at 5–10% spawn |
| `ffOysterDiy` | [S95](../source_docs/README.md#s95) | Field & Forest · Low-tech oyster blocks from fuel pellets and boiling water | [Link](https://fieldforest.net/how-to-make-oyster-mushroom-grow-blocks/) | Page extract | A pellet block recipe with boiling water and no sterilizing |
| `lightWavelength2025` | [S41](../source_docs/README.md#s41) | Frontiers in Horticulture · Light color and oyster yield at Penn State (2025) | [Link](https://doi.org/10.3389/fhort.2025.1720226) | Full text (first 100,000 characters) | One straw row with a commercial protein supplement at an unstated rate (91.0) |
| `coirBlend` | [S45](../source_docs/README.md#s45) | Asian Journal of Mycology · Oysters on coir and rice-straw blends (Aguilar et al. 2026) | [Link](https://www.asianjournalofmycology.org/pdf/AJOM_9_1_7.pdf) | Full text | The pure coir dust row, and the coir trial the lignin guard is fitted to |
| `lowSterile2026` | [PMC13302646](../source_docs/README.md#pmc13302646) | Journal of Fungi · Full, short and no sterilization of oyster substrate compared (Ukii et al. 2026) | [Link](https://pubmed.ncbi.nlm.nih.gov/42346562/) | Full text | One sawdust and bran row (49.1) |
| `blueLight2026` | [S99](../source_docs/README.md#s99) | Plant Foods for Human Nutrition · Blue light against darkness in five mushroom species (Guzmán-de-Casa et al. 2026) | [Link](https://pubmed.ncbi.nlm.nih.gov/42560541/) | Full text | Four species on one recipe, six evidence rows, and light during incubation as a reason for misses |
| `greenMoldReview` | [PMC13462021](../source_docs/README.md#pmc13462021) | 3 Biotech · Green mold (Trichoderma) and cultivated mushrooms: what helps control it, a review (Bari et al. 2026) | [Link](https://pubmed.ncbi.nlm.nih.gov/42591466/) | Abstract only | Molds favor a carbon-to-nitrogen ratio of 15–25 to 1, mushrooms 30–90 to 1; lignin-rich substrate is listed among the ways to hold green mold back |
| `greenMoldHeat` | [PMC5658199](../source_docs/README.md#pmc5658199) | PLOS ONE · Heat-stressed oyster mycelium is easier for green mold to infect (2017) | [Link](https://doi.org/10.1371/journal.pone.0187055) | Full text | Warm rooms tilt the race toward green mold |
| `pasteurizationTrial` | [S15](../source_docs/README.md#s15) | Wageningen University · Pasteurization and sterilization methods for oyster substrate (2024) | [Link](https://research.wur.nl/en/publications/evaluation-of-different-pasteurization-and-sterilization-methods-/) | Full text | Four rows at 1.25% spawn, untreated straw lost, and commercial spawn at 75% water |
| `pleurotusFactors` | [S65](../source_docs/README.md#s65) | Saudi Journal of Biological Sciences · What affects oyster mushroom growth, a review (Bellettini et al. 2019) | [Link](https://pmc.ncbi.nlm.nih.gov/articles/PMC6486501/) | Full text (review; the spawn-rate studies it compiles are secondary) | One compiled study in which 16% and 18% spawn out-yielded 12% |

## Lane notes

The working notes behind this topic, edited only to remove process detail and fix links:

- [01 · Oyster yields by substrate](01_oyster_yields_by_substrate.md): published oyster yields by substrate, supplement, heat treatment and spawn rate.
- [02 · Lion’s mane evidence](02_lions_mane_evidence.md): lion’s mane yields by substrate, growth speed, contamination sensitivity and enzymes.
- [03 · Other species and comparisons](03_other_species_and_comparisons.md): other cultivated mushrooms, their substrates and yields, and same-substrate comparisons.
- [04 · Substrate chemistry and energy](04_substrate_chemistry_and_energy.md): composition and energy of substrate ingredients and of the fruit bodies.
- [05 · Bioenergetics and enzymes](05_bioenergetics_and_enzymes.md): where substrate mass, energy and nitrogen go during cultivation, and how species differ in enzymes.
- [06 · Contamination, spawn and practice](06_contamination_spawn_and_practice.md): contamination against substrate nutrition, heat treatment and spawn rate, and what growers and suppliers do.
- [07 · Follow-up gaps](07_followup_gaps.md): six late questions: hardwood and cardboard digestibility, nitrogen of coir, pellets and cardboard, shiitake growth rate, heating values, and starch and sugar in hardwood.
