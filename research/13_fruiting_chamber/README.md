# 13 · Shelf fruiting chamber

*Compiled December 20, 2026. This note is additive: the core catalog, its S-IDs and its counts are unchanged. The site’s [Shelf fruiting chamber](../../index.html#fruiting-chamber) page applies this note, and its settings live in `R.chamber` in `route.js`.*

## The question

The grower fruits four 2-gallon pails (two pearl oyster, two lion’s mane) under loose clear bags and mists them by hand. They asked how to close in a wire shelf and humidify it so the pails fruit better. This note collects what the guides, manuals, extension services and studies say about a home fruiting chamber: the humidity, fresh air and light it should hold, how the parts fit together, the settings to start from, and the safety rules for a humid box indoors.

Source IDs C01 to C26 belong to this topic and are listed in the [source index](#source-index). Where a source is already on the site, its site key is given beside it.

## What the evidence says

### Humidity

**Setting: the controller switches the humidifier on at 85% and off at 90%.**

- UF/IFAS fruits oysters in a chamber at about 20 °C with 90% humidity from humidifiers or foggers, and light for periods like day and night ([C01](#c01)).
- GroCycle gives 85–95% for most species and says young mushrooms lose water and weight quickly below 85% ([C02](#c02)). Trimleaf’s species table gives oysters 85–90% and lion’s mane 90–95%, adding that lion’s mane spines dry and brown if the humidity is low or unsteady ([C03](#c03)).
- Tent guides run wider bands. North Spore’s Martha tent guide cycles its controller from 70% to 90% ([C04](#c04)). GroCycle’s Martha tent guide cycles 80–90% ([C05](#c05)). North Spore’s BoomRoom II manual recommends 80–90% ([C06](#c06)).
- Cornell Small Farms asks for more than 85% for about the first four days after pins form, after which the 80% range is fine, with 60% as a floor ([C07](#c07)).
- Too much is a problem too. GroCycle warns that too-high humidity encourages contaminants ([C02](#c02)). Penn State ties bacterial blotch on button mushrooms to caps that stay wet for 4–6 hours after watering ([C08](#c08)), and brown blotch strikes oysters ([C09](#c09)). Penn State lists cobweb mold as favored by 95–100% humidity ([C10](#c10)).
- The handbook already fruits at 85–95% (`R.bucketPlan.humidity`). The chamber’s 85–90% band sits inside it, close to UF/IFAS’s 90% and above the 85% floor GroCycle and Cornell name for young mushrooms.

### Lion’s mane: the sources disagree

- Field &amp; Forest fruits its lion’s mane blocks at 55–65 °F and 70–80% humidity, “kept above 70%”, with at least 8–12 hours of light a day ([C11](#c11)). The site already uses these figures (`R.second`).
- Trimleaf gives 90–95% ([C03](#c03)), and many grower guides give similar figures. Neither side cites a trial.
- The chamber’s 85–90% band sits between the two. The page asks the grower to watch the spines: dry, brown tips mean raise the setting; water beading on the heads or yellowing means lower it.
- One study isolated the bacterium *Ewingella americana* from yellow-browning, rotting fruit bodies of oyster, king oyster, lion’s mane and enoki grown in Japan, and reproduced the yellow-browning by spraying it on oysters ([C12](#c12)). The page names it as one cause of yellowing, soft lion’s mane and keeps standing water off the heads.

### Fresh air and CO₂

**Setting: the exhaust fan runs 1 minute and rests 9, day and night.**

- Cornell Small Farms keeps CO₂ below 1,000 ppm for most species and below 800 ppm for oysters, aims to change all the air in a fruiting room every 5–10 minutes, and says a short, strong burst works better than a weak constant fan. Its example runs a fan for 60 seconds about every 7 minutes ([C07](#c07)).
- At 1% CO₂ or more, oyster fruit bodies formed cauliflower-like clumps ([C13](#c13), site key `co2Shape`). A 2022 proteomics study at 1% CO₂ found smaller caps, stems whose expansion was held back, and proteins suggesting spore formation was suppressed ([C14](#c14)). Most guides read long stems as stale air, as North Spore’s manual does ([C06](#c06)). The studies and the guides agree on the remedy, more air, but not on what stale air does to stems.
- The 1-in-10 cycle is within Cornell’s every 5–10 minutes. Its CO₂ ceiling of 800 ppm for oysters is printed on the page as the target for anyone who adds a monitor.

### Light

**Setting: a light on a timer, 12 hours a day.**

- In Penn State’s 2025 pearl oyster trial, 8 hours a day of LED light at 26–28 µmol gave 0.322 kg of mushrooms per kg of substrate under white light, 0.324 under red-blue, 0.306 under blue and 0.256 under red, against 0.252 in the dark. Blue light gave larger caps, and red light and darkness gave longer stems ([C15](#c15), site key `lightWavelength2025`).
- The guides use 12 hours ([C05](#c05), [C06](#c06)), and Field &amp; Forest asks for at least 8–12 hours for lion’s mane ([C11](#c11)). Cornell’s rule of thumb: if a book can be read comfortably in the room, the light is enough ([C07](#c07)).
- Nobody tested 12 hours against 8, so 12 is the guides’ figure.

### Layout

- North Spore’s BoomRoom II manual, the newest guide read, stands the humidifier on a floor tray beside the tent, feeds the mist in through a port at the top, hangs the humidity probe just below the top rack in the middle, out of direct mist, and mounts the exhaust fan in a low port with a filter around its intake, blowing out ([C06](#c06)). The fan pulls more air out than leaks in, so spores tend to stay inside.
- North Spore’s older Martha tent guide puts the ultrasonic humidifier at the bottom of the tent and the exhaust fan on the top shelf, with a filter behind it ([C04](#c04)). GroCycle’s guide also exhausts from the top shelf and notes that venting air in through the bottom “can cause contamination more quickly” ([C05](#c05)).
- The site follows the BoomRoom II layout: fog in at the top, the fan out at the bottom. Fog is heavier than air and drifts down past every level before the fan removes it.

### The controller

- INKBIRD’s IHC-200 manual (pages read as images, since the PDF’s text is outlined) gives the logic the page uses: in humidifying mode the output switches on when the reading falls to HS − HD and off when it reaches HS; HS runs 5–99% (default 50) and HD 1–20 (default 5). The dehumidifying output switches on at HS + DD. AH and AL are alarms, PT a delay for dehumidifying only, and CA a calibration offset. Hold SET for 3 seconds to enter the settings and again to save; with no input for 10 seconds it leaves without saving. Accuracy is ±3% RH on a 2 m (6.56 ft) probe cord, 10 A output ([C16](#c16)).
- So HS 90 with HD 5 switches the humidifier on at 85% and off at 90%. The manual says nothing about what the controller does after a power cut, so the page’s build step tests it.
- A controller switches a humidifier by cutting and restoring its power. An electronic humidifier that waits for a button press after power returns cannot run on one. The site’s catalog note on the controller already said so; the page asks for a restart test before the pails go in.

### Safety

- **GFCI.** Under the 2020 National Electrical Code, any and all receptacles in a dwelling-unit basement need GFCI protection, finished or not ([C17](#c17)).
- **Cords.** GE does not recommend running a dehumidifier on an extension cord or surge protector ([C18](#c18)). The page applies the same rule to the controller, which carries the humidifier’s load.
- **Spores.** A 2021 case report describes a grower who became short of breath during a first harvest of indoor oysters and later had anaphylaxis ([C19](#c19), site key `sporeAllergy`). North Spore advises against a tent in a living space for anyone with allergies or asthma, unless it vents out a window, and says its filter stops most but not all spores ([C06](#c06)).
- **Room humidity.** The EPA asks for indoor humidity below 60%, ideally 30–50% ([C20](#c20)).
- **Humidifier care.** The EPA asks for portable humidifiers to be emptied, wiped dry and refilled daily, cleaned every third day, and filled with low-mineral water such as distilled ([C21](#c21)). In a 2021 study, the particle mass an ultrasonic humidifier released tracked the alkalinity (mineral content) of its water, and one unit raised fine particles (PM2.5) to hundreds of µg/m³ through a whole house ([C22](#c22)).
- **Cleaning.** North Spore asks for everything to be unplugged before cleaning ([C06](#c06)). The page uses the site’s existing bleach rule (100–200 ppm, never mixed with other cleaners, site key `cdcBleach`).
- **Flies.** Penn State monitors phorid flies with UV light traps and sticky paper ([C23](#c23)).

## Settings and where they come from

| Setting | Value on the site | Where it comes from |
| --- | --- | --- |
| Humidifier on, off | 85%, 90% (HS 90, HD 5 on the IHC-200) | Inside the handbook’s 85–95%; UF/IFAS’s 90% ([C01](#c01)); GroCycle’s 85% floor ([C02](#c02)); the IHC-200 logic ([C16](#c16)) |
| Fan | 1 minute on, 9 off, day and night | Cornell’s every 5–10 minutes and short bursts ([C07](#c07)) |
| Light | 12 hours a day | The guides ([C05](#c05), [C06](#c06)); Penn State’s trial supports light over dark at 8 hours ([C15](#c15)) |
| CO₂, if monitored | Under 800 ppm | Cornell’s ceiling for oysters ([C07](#c07)) |
| Room each pail needs | Its 10¼ in square plus 4 in on every side; its 9¼ in height plus 3 in above the lid | A planning figure; no source gives one. North Spore’s BoomRoom II holds four 5 lb blocks a shelf ([C06](#c06)) |

## Prices

Checked December 20, 2026 at the makers’ and Home Depot’s own pages, and entered in `purchase-catalog.js` with that date. Amazon was not checked: the browser extension refused the site. The [price snapshot](../price_snapshots/2026-12-20_fruiting_chamber_parts.md) keeps the day’s figures.

## Gaps

- No trial compares fruiting-chamber settings for pearl oyster or lion’s mane. Every setting is grower or seller practice, checked against extension guidance where it exists.
- The lion’s mane humidity figures disagree (70–80% against 90–95%), and neither side cites a trial.
- No source gives the room a pail’s clusters need, so 4 in on each side is a planning figure.
- No source tested 12 hours of light against 8.
- Whether the Myco-Mister Mini humidifier and the AIRPLATE S3 fan start again by themselves when power returns is not stated by either maker. The page asks for a restart test.
- The INMITOM mini greenhouse’s listing gives no shelf load.
- What stale air does to oyster stems is unsettled: the 2022 study found stems that grew less at 1% CO₂, while the guides read long stems as stale air.

## Source index

C01 to C26 are this topic’s sources in the order the note first cites them, with the site key where the source is already on the site.

| ID | Citation | Link | What was read | What this note uses it for |
| --- | --- | --- | --- | --- |
| <a id="c01"></a>C01 | UF/IFAS · D.I.Y. FunGuide: Grow your own oyster mushrooms at home (SS662). Site key `straw` | [Link](https://ask.ifas.ufl.edu/publication/SS662/pdf) | Full text (PDF) | Oyster fruiting chamber at about 20 °C and 90% humidity |
| <a id="c02"></a>C02 | GroCycle · Understanding humidifiers for mushroom growing. Site key `humidifiersGrocycle` | [Link](https://grocycle.com/humidifiers-for-mushroom-growing/) | Page text | 85–95% for most species; water loss below 85%; contaminants when too high; ultrasonic against evaporative units |
| <a id="c03"></a>C03 | Trimleaf · Humidity tents for mushrooms. Site key `humidityTent` | [Link](https://trimleaf.com/blogs/articles/humidity-tent-for-mushrooms) | Page text | Species table: oysters 85–90%, lion’s mane 90–95%; spines dry and brown when humidity is low or unsteady |
| <a id="c04"></a>C04 | North Spore · How to make a Martha tent fruiting chamber. Site key `marthaNorthSpore` | [Link](https://northspore.com/blogs/the-black-trumpet/martha-tent-aka-martha-tek-or-martha-technique-step-by-step-tutorial) | Page text | 70–90% controller band; humidifier at the bottom, exhaust fan on the top shelf with a filter; drip tray |
| <a id="c05"></a>C05 | GroCycle · How to build a Martha grow tent. Site key `marthaGrocycle` | [Link](https://grocycle.com/how-to-build-a-martha-grow-tent/) | Page text | 70–95% by species, with the controller set to 80% and 90%; exhaust on the top shelf; venting in through the bottom can speed contamination; around 12 hours of light |
| <a id="c06"></a>C06 | North Spore · BoomRoom II setup and grow guide. Site key `boomroomManual` | [Link](https://cdn.shopify.com/s/files/1/2418/8179/files/BoomRoomII_Manual.pdf) | Full text (PDF) | Layout (mist in at the top, probe below the top rack, fan out low through a filter); 80–90%; 12 hours of light; four 5 lb blocks a shelf; troubleshooting signs; allergy advice; unplug before cleaning; more refilling in cold, dry air |
| <a id="c07"></a>C07 | Cornell Small Farms · Seven stages of cultivation. Site key `stages` | [Link](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/2-seven-stages-of-cultivation/) | Page text | Above 85% for about four days after pinning, then the 80% range; CO₂ under 1,000 ppm, oysters under 800; all the air every 5–10 minutes in bursts; read-a-book light |
| <a id="c08"></a>C08 | Penn State Extension · Bacterial blotch disease. Site key `pennBlotch` | [Link](https://extension.psu.edu/bacterial-blotch-disease) | Page text | Caps wet for 4–6 hours after watering spot (button mushrooms) |
| <a id="c09"></a>C09 | Frontiers in Microbiology · Brown blotch of oyster mushroom, caused by *Pseudomonas tolaasii* (Luo et al. 2026). Site key `brownBlotch` | [Link](https://pubmed.ncbi.nlm.nih.gov/42453103/) | Existing site source | Brown blotch strikes oysters |
| <a id="c10"></a>C10 | Penn State Extension · Organic IPM: fungal diseases of mushrooms. Site key `pennFungal` | [Link](https://extension.psu.edu/basic-ipm-practices-for-organic-mushroom-farms-fungal-diseases-of-mushrooms) | Page text | Cobweb favored at 95–100% humidity |
| <a id="c11"></a>C11 | Field &amp; Forest · How to grow lion’s mane from ready-to-fruit blocks. Site key `ffLionBlocks` | [Link](https://fieldforest.net/how-to-grow-lion-s-mane-from-ready-to-fruit-blocks/) | Page text, re-read December 20 | 55–65 °F, 70–80% humidity kept above 70%, at least 8–12 hours of light a day |
| <a id="c12"></a>C12 | Mushroom Science and Biotechnology · *Ewingella americana* from yellow-browning, rotting oyster and lion’s mane (Arima et al. 2016). Site key `lionYellowing` | [Link](https://doi.org/10.24465/msb.24.3_136) | Abstract (English and Japanese, J-STAGE) | Bacterium isolated from yellow-browning, rotting oyster, king oyster, lion’s mane and enoki; yellow-browning reproduced on oysters |
| <a id="c13"></a>C13 | Mycologia · Oysters grown at high CO₂ turn cauliflower-shaped (2023). Site key `co2Shape` | [Link](https://doi.org/10.1080/00275514.2022.2149013) | Existing site source | Cauliflower-like clumps at 1% CO₂ or more |
| <a id="c14"></a>C14 | Journal of Fungi · Responses of *Pleurotus ostreatus* to different CO₂ concentrations, by proteomics (Lin et al. 2022). Site key `co2Lin2022` | [Link](https://doi.org/10.3390/jof8070652) | Abstract (Crossref) | At 1% CO₂: small caps, stem expansion held back, proteins suggesting spore formation was suppressed |
| <a id="c15"></a>C15 | Frontiers in Horticulture · Light color and oyster yield at Penn State (2025). Site key `lightWavelength2025` | [Link](https://doi.org/10.3389/fhort.2025.1720226) | Full text | Yield by light color at 8 hours a day against darkness |
| <a id="c16"></a>C16 | INKBIRD · IHC-200 humidity controller manual. Site key `ihc200Manual` | [Link](https://www.inkbird.com/pages/ihc-200-manual) | Full manual, pages read as images | Switching logic, setting ranges and defaults, accuracy, probe length, rating |
| <a id="c17"></a>C17 | IAEI Magazine · GFCI protection and the 2020 NEC. Site key `gfci2020` | [Link](https://iaeimagazine.org/issue/january2020/gfci-protection-and-the-2020-nec/) | Page text | GFCI on all dwelling-unit basement receptacles |
| <a id="c18"></a>C18 | GE Appliances · Dehumidifier: use of an extension cord or surge protector. Site key `cordSafety` | [Link](https://products.geappliances.com/appliance/gea-support-search-content?contentId=16793) | Page text | No extension cord or surge protector |
| <a id="c19"></a>C19 | International Journal of Occupational Medicine and Environmental Health · Anaphylaxis after inhaling oyster mushroom spores (2021). Site key `sporeAllergy` | [Link](https://doi.org/10.13075/ijomeh.1896.01610) | Existing site source | Spore allergy in a grower |
| <a id="c20"></a>C20 | US EPA · A brief guide to mold, moisture and your home. Site key `epaMold` | [Link](https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home) | Page text | Indoor humidity below 60%, ideally 30–50% |
| <a id="c21"></a>C21 | US EPA · Use and care of home humidifiers. Site key `epaHumidifier` | [Link](https://www.epa.gov/indoor-air-quality-iaq/use-and-care-home-humidifiers) | Page text | Empty, dry and refill daily; clean every third day; distilled water |
| <a id="c22"></a>C22 | Indoor Air · Particulate matter emitted from ultrasonic humidifiers (Lau et al. 2021, online 2020). Site key `humidifierParticles` | [Link](https://doi.org/10.1111/ina.12765) | Abstract (PubMed 33108019; the publisher page refused automated reading) | Particle mass tracked the water’s alkalinity; one unit raised PM2.5 to hundreds of µg/m³ through a whole house |
| <a id="c23"></a>C23 | Penn State Extension · Monitoring mushroom flies. Site key `pennFlies` | [Link](https://extension.psu.edu/all-about-monitoring-mushroom-flies) | Page text | UV light traps with sticky paper for phorid flies |
| <a id="c24"></a>C24 | 3 Biotech · Green mold (*Trichoderma*) and cultivated mushrooms: what helps control it, a review (Bari et al. 2026). Site key `greenMoldReview` | [Link](https://pubmed.ncbi.nlm.nih.gov/42591466/) | Existing site source | Green mold in mushroom growing |
| <a id="c25"></a>C25 | CDC · Cleaning and disinfecting with bleach. Site key `cdcBleach` | [Link](https://www.cdc.gov/hygiene/about/cleaning-and-disinfecting-with-bleach.html) | Existing site source (cdc.gov refused automated reading on December 20) | Bleach dilution and never mixing it with other cleaners |
| <a id="c26"></a>C26 | Field-practice pages read for parts and prices: Home Depot, AC Infinity, BN-LINK, North Spore and INKBIRD product pages | See the [price snapshot](../price_snapshots/2026-12-20_fruiting_chamber_parts.md) | Product pages | Prices, sizes, ratings and specifications for the parts list |

## Lane notes

- Five research agents on Claude Haiku read the guides, manuals, safety pages and product pages; every figure the page states was then re-read from its source before it went on the site. Two of the agents’ links were dropped: a North Spore blog address that returned 404 (the working address is C04’s), and a 2026 light study that could not be confirmed. Two of their summaries overstated a study and were corrected from the abstracts: C14 did not report thinner stems or an observed lack of spores, and C22 did not compare tap with distilled water.
- The browser extension refused Amazon, so no Amazon listing was compared. Buying from Amazon instead is open for a later check.

## Second pass: which enclosure (December 20)

Asked the same day: the page said to wrap "your wire shelf", while covering a whole shelving unit in plastic is the more common way. Which setup works best for the four 2-gallon pails, given the rack the microgreens already grow on?

**The microgreen rack.** The Microgreen Guide's rack notes record a Costco TRINITY 6-tier NSF wire rack, 48 × 18 × 72 in on its feet and 77 in on wheels, with six 48 × 18 in shelves set in 1 in steps. It holds the microgreens, so it is not free for the chamber.

| Way | The four pails | Finding |
| --- | --- | --- |
| A 48 × 18 in rack of its own, covered top to bottom | Two to a shelf on two shelves, with 6⅞ in at each side and 3⅞ in in front and behind for the clusters, and the shelves set as far apart as they need. The rack priced takes 600 lb a shelf (C32) | The Martha tent build in C04 and C05: a whole shelving unit inside one clear cover, with a plastic roof and floor. **Chosen** |
| North Spore BoomRoom II tent and rack | One to a shelf. Shelves 25½ × 17½ in, 12½ in apart, 20 lb each (C27), for a pail that needs 12¼ in with its tray | Ready-made, with a floor and holes for the fan and humidifier. Tight above each pail, and the 29 in boot trays are longer than its shelves. **The fallback** |
| A 4-tier mini greenhouse (INMITOM) | Two to a 38.4 in shelf, if the shelves hold them | The listing gives no shelf load and sells it for lightweight pots and trays (C26). **Only if its shelves hold** |
| A shelf or two of the microgreen rack | Two to a shelf | Open wire shelves above and below can't be sealed and drips fall through them. The chamber's damp air and spores would reach the greens, and damping-off is favored by warm, humid conditions (C31). **Rejected** |

The 3⅞ in in front and behind is ⅛ in under the 4 in planning figure. The shelf check now prints the room each pail gets and calls a shortfall of ½ in or less on each side close enough, since a cover hanging outside the posts gives a little.

### Covers for a 48 × 18 × 72 in rack

- **4 mil sheeting**, already on the list: clear all round, with taped seams and a clipped curtain door.
- **Formosa's all-clear PVC cover** (C28): four corner zippers, a front that rolls up and ties with Velcro tags, open at the bottom; TRINITY is among the racks it lists. $91, out of stock on December 20. The Lowe's marketplace listing, sold by Formosa, showed no price and no cart button.
- **Formosa's gray cover with a clear PVC front** (C29): 3-way zippers on the clear front and on the solid back, Velcro straps to hold a panel rolled up, woven polyester with a PU undercoat and a water-repellent top surface, sold as resisting moisture and humidity. $55, in stock. Formosa asks buyers to measure the rack including its feet or wheels. Orders ship in up to 5–7 business days; the shipping cost wasn't checked.
- Formosa's other 48 × 18 in covers that day: all-fabric covers at $55–65 in stock; gray enclosures for 72, 76 and 78 in racks at $74–90, and a semi-transparent mesh PVC cover at $101, all out of stock.

### Rust

Metro, a shelving maker, certifies its chrome wire for dry environments only and says it can rust when regularly exposed to moisture; some epoxy-coated wire, stainless steel and plastic shelving are certified for all environments (C30). The TRINITY black rack priced (C32) doesn't say what its finish is or how it stands up to damp, and a search for it found nothing. The page asks for the wire to be dried well between rounds.

### Sources added

| ID | Source | Link | Read | Used for |
| --- | --- | --- | --- | --- |
| <a id="c27"></a>C27 | North Spore · BoomRoom II Martha tent and grow rack. Site key `boomroomSpecs` | [Link](https://northspore.com/products/boomroom-mushroom-grow-tent) | Product page and its store data, December 20 | 27 × 19 × 63 in; five shelves 25.5 × 17.5 in, 12.5 in apart, 20 lb each; 18 cu ft; clear vinyl with woven siding, a built-in sub-floor, adjustable holes for the fan and humidifier; $99.99 |
| <a id="c28"></a>C28 | Formosa Covers · All-clear PVC cover for 48 × 18 × 72 in racks. Site key `formosaClear` | [Link](https://formosacovers.com/products/storage-shelving-unit-cover-fits-racks-48-w-x-18-d-x-72-h-all-clear-see-through-pvc) | Product page and its store data, December 20 | Design, compatible racks, $91, out of stock |
| <a id="c29"></a>C29 | Formosa Covers · Wire shelving cover for 48 × 18 × 72 in racks, clear front panel. Site key `formosaCover` | [Link](https://formosacovers.com/products/wire-rack-shelving-covers-sizes-48-18-72-see-through-charcoal-grey) | Product page, its store data and the store's shipping policy, December 20 | Zippers, fabric and coating, fit advice, $55, in stock, shipping time |
| <a id="c30"></a>C30 | Metro · What is the best shelving for a walk-in cooler or freezer? Site key `metroChrome` | [Link](https://metro.com/blog/what-is-the-best-shelving-for-a-walkin-cooler-or-freezer/) | Page text | Chrome certified for dry environments only and can rust when regularly exposed to moisture |
| <a id="c31"></a>C31 | Penn State Extension · Growing microgreens. Site key `pennMicrogreens` | [Link](https://extension.psu.edu/growing-microgreens) | Page text | Damping-off, the one disease or pest issue its hydroponics class met, is favored by warm, humid conditions |
| <a id="c32"></a>C32 | Home Depot · 48 × 18 × 72 in wire shelving | See the [enclosure price snapshot](../price_snapshots/2026-12-20_chamber_enclosures.md) | Search results and product page | Rack prices, ratings and the 600 lb shelf load |

### Gaps

- No trial compares a whole covered rack with a partly wrapped shelf, or measures how far a chamber's damp air and spores carry to greens nearby. The choice rests on how each way seals and drains.
- How the TRINITY black finish holds up at 85–90% humidity is unknown.
- North Spore gives the BoomRoom's shelves as 12.5 in apart without saying whether that is the clear gap.
- Whether the clear-front cover's coated fabric stays free of mildew after months at 85–90% wasn't found, nor was its shipping cost.
- Amazon still wasn't checked.
