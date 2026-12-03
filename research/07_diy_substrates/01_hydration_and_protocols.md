# Hydration by weight and method selection

## Set the right denominator

Initial substrate moisture is the mass of water divided by the combined mass of dry solids and water before adding spawn. Room relative humidity, residual water after pasteurizing, and the moisture of the harvested mushrooms are different measurements.

For dry material:

```text
water to add = dry solids × target moisture ÷ (1 − target moisture)
```

For pellets with known starting moisture:

```text
water to add = as-bought mass × (target moisture − starting moisture) ÷ (1 − target moisture)
```

Use fractions in the formula. For example, 500 g of pellets already at 8% moisture needs approximately **814 g** additional water to reach 65%, assuming no losses. **500 g bone-dry material** needs **929 g** for the same target. Weigh water in grams. At kitchen scales, 1 g of water is approximately 1 mL. Label a target as nominal when the starting moisture is unknown.

| Target wet-basis moisture | Water per 500 g of bone-dry solids | Water per 500 g of pellets at a hypothetical 8% starting moisture |
| --- | ---: | ---: |
| 55% | 611 g | 522 g |
| 60% | 750 g | 650 g |
| 62% | 816 g | 711 g |
| 65% | 929 g | 814 g |
| 67% | 1,015 g | 894 g |
| 70% | 1,167 g | 1,033 g |
| 75% | 1,500 g | 1,340 g |

These quantities exclude spawn, bath water poured away, and evaporation. They are conversions, with the appropriate target determined by the chosen material and protocol. The guide's 500 g plus 750 g example is 60% if the material is bone dry. If 500 g of pellets already contain 8% water, that addition gives approximately **63.2%**.

## Grain spawn hydration by mass

Fungaia’s video transcript reports 2,100 g of rye before soaking and 3,631 g after soaking, heating and draining. That is a gain of **1,531 g**, or **72.905 g per 100 g** of starting grain. At 12% estimated initial moisture, the starting grain contains 252 g of water and the final wet-basis estimate is **(252 + 1,531) ÷ 3,631 = 49.10%**. Assuming 10% or 14% initial moisture shifts that estimate to 47.95% or 50.26%, respectively. The later bag batch used a rounded starting-to-target ratio of 0.58. It illustrates the same top-up method with a different batch. [Fungaia video](https://youtu.be/AvWC55higVw)

For a 250 g trial, the video ratio gives **432.3 g** as the target. If the drained batch weighs 410 g, the mass deficit is **22.3 g**. Divide both the drained grain and the top-up by the number of equal jars. Keep the tare, drain duration and surface drying consistent. Mass gain approximates retained water when loss of solids is negligible. It can include surface water and gives no measure of how evenly the kernels hydrated.

- **Soak-only observations.** One grower weighed one 1 lb sample per grain. At 14/24/36 hours the mass gains were 54.0/63.1/71.1% for wheat, 44.2/51.1/54.7% for white proso millet and 44.7/49.7/54.1% for corn-free birdseed. Oats gained 80.8% by 14 hours and left the trial then. The thread supplies one measurement per grain at each reported time, with limited process detail and no comparative cultivation outcomes. [Grower measurements](https://www.reddit.com/r/indoormushroomgrowers/comments/1whz0kz/grain_hydration_test_soak_only/)
- **Published workflows.** UF/IFAS gives about 12 hours for millet in its oyster-spawn protocol and warns of fermentation with longer soaking. It gives no mass-gain target. Penn State’s rye is measured by volume, combined with water and minerals, and autoclaved in flasks. That documents direct mixing in that setup. [UF/IFAS, p. 3](https://edis.ifas.ufl.edu/publication/SS663/pdf#page=3) · [Penn State, Rye Grain Spawn](https://plantpath.psu.edu/about/facilities/mushroom/cultures-spawn/spawn-preparation)
- **Grain performance.** Nguyen and Ranamukhaarachchi compared wheat, rye, oats and barley in four replicate 30 g dishes per treatment, after soaking, boiling and autoclaving. After one week, mean <i>P. ostreatus</i> mycelial diameters on oats and rye were 7.86 cm and 7.48 cm. The experiment varied grain type and measured early growth. It leaves moisture targets, grain jar performance, and extrapolation to lion’s mane unresolved. [Nguyen and Ranamukhaarachchi, Methods and Table 2](https://doi.org/10.3923/pjbs.2020.223.230)
- **Pressure processing.** The two 150-minute indicator benchmarks used the IP-DUO80 and Ultra 60, respectively, without a representative grain jar load. The Pro’s ordinary water minimum gives no validated reserve for a three-hour grain run. Jar size, arrangement and heating at the coldest point remain unknown for this load. [Instant Pot evidence review](../01_steam_and_instant_pot/README.md)

## What the moisture trials support

- **Wheat-straw pellets and oyster strain 5081:** 60%, 65%, 70% and 75% were compared. Mean BE was about 50% at 65% and 51% at 70%. The yield differences were statistically inconclusive with three yield replicates per treatment. Growth was weakest at 60%. Use 65–70% as a bracket to investigate in the same material, with the study’s strain and processing limits in mind. [Wiesnerová et al.](../source_docs/README.md#s38)
- **Shiitake sawdust:** Two studies used **55–60%** and **60–70%** in different mixtures and setups. Those are reported preparation ranges. Neither study randomly tested different moisture levels to isolate a best value. [Strain 0912](../source_docs/README.md#s43) · [Strain 3782](../source_docs/README.md#s42)
- **Lion’s mane and chestnut:** A lion’s mane study used 62% in its supplemented wood-chip control and a chestnut study tested 50%, 65% and 80% in a fortified mix. These protocols explain what researchers did. An exact target for retail plain-oak pellets remains a separate comparison. [Lion’s mane](../source_docs/README.md#s46) · [Chestnut](../source_docs/README.md#pmc12111476)

## Pick the method before setting the water

| Home workflow | Practical sequence | Evidence boundary |
| --- | --- | --- |
| **Oyster straw** | Follow a complete documented hot-water workflow. Weigh dry straw, wet and treat it as directed, drain and cool, then weigh the drained substrate before adding the specified spawn. Cornell’s method describes 140–160°F for at least two hours. Treat the temperature and time as part of that particular procedure. | The water in the bath is a processing input. The mass retained after draining determines substrate hydration. A controlled straw study found first-harvest, water-use and energy tradeoffs across treatment methods. [Cornell method](../source_docs/README.md#s60) · [Controlled comparison](../source_docs/README.md#s15) |
| **Untreated hardwood-chip oyster bucket** | Use the Wisconsin procedure and measured chip amounts and soak/drain steps. Record drainage and bucket mass for repeatability. Keep the documented fruiting openings and ventilation. | A chip bucket retains structure after wetting. Fine expanded pellets can compact differently, so carry over neither the packing nor the soak schedule by default. [Wisconsin bucket protocol](../source_docs/README.md#s21) |
| **Plain oak-pellet bag or matched pellet kit** | Record dry pellet lot, measure water by mass, allow pellets to expand and distribute moisture before filling. Use the matched treatment and spawn instructions. Keep bag size and packing fixed when comparing moisture. | The Oregon trial demonstrated first-flush crops in its managed bag system. The report provides incomplete numerical detail for water and treatment, so its yield result does not supply a home preparation recipe. [Oregon trial](../source_docs/README.md#s39) · [PoHu kit](../source_docs/README.md#s54) |
| **Supplemented sawdust/soy bag** | Start with a commercially prepared bag if you lack a documented treatment for the exact home equipment, bag and load. For a DIY comparison, record the dry proportions separately from total water and spawn. | Studies on straw treatment and small diagnostic agar loads leave your original 6-quart Pro and the dense bag unresolved. A supplier’s premix also leaves the exact dry formula unknown. [Instant Pot review](../01_steam_and_instant_pot/README.md) · [Prepared substrate spec](../source_docs/README.md#s56) |
| **Outdoor logs or wine cap beds** | Follow species-specific log or bed instructions. Record rainfall, soaking and shade for logs, and watering and surface drying for beds. | A log or open bed continuously exchanges water with the environment. A wet-basis starting target borrowed from a sealed bag has little use here. [Cornell outdoor methods](../source_docs/README.md#s26) · [Illinois Extension](../source_docs/README.md#s52) |

A handful squeeze can flag puddling or unusually dry pockets after water has dispersed. It cannot reliably assign a percentage across straw, sawdust and coir. Retained mass is a more reproducible check. If you weigh substrate before and after a treatment or drain step, note that lost solids can make the apparent moisture estimate imperfect. [Wheat-straw pellet trial](../source_docs/README.md#s38) · [Treatment and water-use study](../source_docs/README.md#s15)

## Cold methods in context

Cornell documents cold fermentation and hydrated lime as distinct straw methods. In an older SARE farm comparison, lime averaged 41% BE, hot water 29%, wood ash 20%, and fermentation 18%. The lime-to-heat difference was 12 percentage points. The Illinois farm also used alkaline treatment on straw, but the evolving layout and limited replication prevent a reliable rank there. If you are trying a first bucket, a measured hot-water procedure or the Wisconsin hardwood-chip route has fewer variables to reproduce. [Cornell methods](../source_docs/README.md#s60) · [SARE comparative report](../source_docs/README.md#s57) · [Illinois farm report](../source_docs/README.md#s40)

## A small home comparison with your blue oyster

1. Choose a documented plain oak pellet preparation for the baseline, or first get a reference crop from the published straw route. Use one commercial spawn lot across any matched comparison.
2. If you already have unused plain coir, compare the guide’s **75:25 hardwood–coir dry split** with plain hardwood. Keep the total dry solids, nominal moisture, spawn mass, block dimensions and fruiting window fixed. Label the split as a pilot.
3. To study hydration, first fix the substrate and method. Compare the protocol’s starting moisture with one nearby target that stays compatible with that same process. Avoid changing supplementation and water simultaneously.
4. Start with at least three separate bags per arm if space allows, rotate shelf positions, and repeat the comparison on a second date before making a larger purchase. For each arm, log days to full colonization and pins, failure count, and usable grams across the same flush window. Count a failed bag as zero for yield per bag started.
5. A useful comparison endpoint is **fresh marketable grams per kg of initial dry solids** plus **finished yield per bag started**. Record elapsed time and total delivered material cost. Use the required treatment for each workflow. If the treatments differ, the result compares the complete workflows.

[Substrate and yield definitions](../04_substrates_and_fruiting/README.md) · [Coir evidence](../source_docs/README.md#s45) · [Whole-bag crop comparison](../source_docs/README.md#s39)
