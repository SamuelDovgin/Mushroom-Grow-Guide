// Data for the substrate energy explorer (#substrate-energy): ingredients, species, the competitor, treatments,
// recipe presets, substrate families, the published results, the tables on practice and on other mushrooms, and what
// guides advise on spawn rate.
// The model lives in energy-model.js; the source keys resolve in sources-energy.js and the site's other source files.
//
// Where the numbers come from: composition from feed tables (Feedipedia), the Idaho National Laboratory straw
// reference, the USDA Forest Products Laboratory, two coir pith analyses and a Cornell compost table; heats of
// combustion from USDA Handbook 74 and White 1987; fruit water and nitrogen from USDA FoodData Central; speeds,
// yields and contamination from the studies keyed on each row. Fields listed in `assumed` are the model's own
// settings, not measurements, and the page tags them.
//
// Units, one rule throughout: composition is in percent, as feed and biomass tables print it; model coefficients
// are shares from 0 to 1.
//
// Ingredient: {
//   name, short,        names for tables and chart labels
//   role,               'base' (a bulk substrate), 'supplement' (mixed into the bulk) or 'spawn' (the grain)
//   family,             key of `families`, for grouping evidence
//   open,               sugars, starch, protein and fat: food any microbe can take, % of dry matter
//   openKcal,           kcal per g of that open fraction
//   easyFiber,          cellulose and hemicellulose a microbe without lignin enzymes can digest, % of dry matter
//                       (open food plus easy fiber is set close to `digestible` where a feed table gives it)
//   lockedFiber,        cellulose and hemicellulose shielded by lignin, % of dry matter
//   lignin, ash,        % of dry matter
//   n,                  nitrogen, % of dry matter
//   moisture,           typical moisture once hydrated and ready to spawn, % of wet weight
//   grossMeasured,      measured gross energy, kcal per g dry, for a cross-check (null if none)
//   digestible?,        share of the feed's gross energy that ruminants digest, % (feeds in the feed tables only)
//   sources: [],        keys in sources
//   assumed: [],        names of the fields above that are model assumptions rather than measurements
//   note                one or two plain sentences for the parameter tables
// }
// Species: {
//   name, short, latin,
//   access: { open, easy, locked },  share of each pool it converts over one crop: the page's "multipliers"
//   mmDay, mmDayRange,  linear growth through substrate, mm per day, and the measured range (null if none)
//   eta,                share of the dry matter it consumes that ends in harvested fruit bodies
//   fruit: { dm, kcalDry, n },  dry matter (% of fresh weight), kcal per g dry, nitrogen (% of dry matter)
//   nRecovery,          share of the bucket's nitrogen that ends in the harvest
//   sources: [], assumed: [], note
// }
// Treatment: { name, short, survive, leach, note }
//   survive: share of competitors still in play after treatment and spawning;
//   leach: share of the bulk's open food and nitrogen carried off with drained water.
// Preset: { id, name, species?, base, supplement, share, treatment, spawn, moisture?, family, usedBy, practice,
//   practiceSources, mine? }
//   share: the supplement's share of the dry bulk, 0 to 0.5. spawn: wet grain spawn as a share of the hydrated bulk's
//   weight (the handbook's basis). moisture: optional override, % of wet weight. usedBy: species ids growers pair
//   with this recipe. practice: one sourced sentence on what growers do with it; practiceSources: its source keys.
//   species and mine: the handbook's own buckets set the species too.
//
// Evidence row: {
//   id,                 unique, kebab-case: 'author2019-oyster-straw'
//   species,            key of `species`
//   family,             key of `families`
//   substrate,          the substrate as the study or grower describes it
//   recipe,             { base, supplement, share, treatment, spawn, moisture? }: the nearest model recipe, or null
//                       when none fits (listed in the table, kept off the model-versus-reported chart)
//   be,                 reported biological efficiency, % (fresh g per 100 g dry substrate)
//   beRange,            [low, high] across replicates or strains, or null
//   basis,              'bulk' if BE counts the dry substrate alone, 'total' if it counts the spawn's dry weight too,
//                       'wet' if it is per wet substrate (not comparable, kept off the charts), '' if unstated
//   flushes,            number of flushes counted, or null
//   contamination,      reported contamination, in plain words, or ''
//   kind,               'study', 'extension' or 'grower'
//   source,             a key in sources
//   note                one short sentence in plain words
// }
import { R } from './route.js';

// kcal per g. Fiber: cellulose and starch both burn at 4.20 kcal per g (enHandbook74, Table 2). Lignin: White's fit
// of wood heating value against lignin content, read at 100% lignin, is 11,242 Btu per lb, 6.25 kcal per g
// (enWhite1987).
export const energy = { fiber: 4.2, lignin: 6.25 };

// grainHeld: assumed share of colonized grain's food and nitrogen a mold can still take. yieldBand: the ±30% band;
// 25 of the 43 published results the model can be run on fall inside it.
// moldKcalPerGramN: the C:N 30 rule; 30 g of carbon per g of nitrogen is about 68 g of carbohydrate, about 280 kcal.
// guard: the lignin guard on locked fiber, fitted to one coir trial. colonize: the reference run, 12 days at 8 mm a
// day and 5% spawn. spawnFloor: the least spawn rate the explorer ever suggests, the fallback for a mix no guide speaks
// to (the guide rows' own lows come first): NCAT's table gives 2–5% for sterilized sawdust blocks, with a minimum of 2%
// for sterile conditions, the least any guide read gives (ncat).
export const constants = {
  grainHeld: 0.15,
  yieldBand: 0.3,
  moldKcalPerGramN: 280,
  guard: { full: 0.25, none: 0.65, floor: 0.05 },
  colonize: { days: 12, mmDay: 8, spawn: 0.05 },
  spawnFloor: 0.02
};

// Upper bounds of the relative index. Calibrated against practice, not against contamination counts.
export const pressureBands = [
  { id: 'low', label: 'Low', below: 120 },
  { id: 'moderate', label: 'Moderate', below: 450 },
  { id: 'high', label: 'High', below: 900 },
  { id: 'very-high', label: 'Very high', below: Infinity }
];

export const grainId = 'rye';

// The share of each feed's gross energy that ruminants digest, % (enFeedStraw, enFeedSoyHulls, enFeedBran,
// enFeedRye). A rumen has no lignin enzymes either, so open food plus easy fiber is set close to it.
const digest = { straw: 45, soyhulls: 80, bran: 71, rye: 86 };

// Pool energy against measured gross energy: hardwood 95%, straw 93%, soy hulls 98%, bran 99%, rye 101%.
// openKcal everywhere is calculated from the protein, fat, starch and sugar in the open pool at Handbook 74's heats of
// combustion (enHandbook74); it is in `assumed` because it is a calculation, not a measurement.
export const ingredients = {
  hardwood: {
    name: 'Hardwood pellets', short: 'Hardwood', role: 'base', family: 'wood',
    open: 2, openKcal: 4.6, easyFiber: 3, lockedFiber: 68, lignin: 23, ash: 0.5, n: 0.2, moisture: 60, grossMeasured: 4.74,
    sources: ['enRowell2013', 'enWhite1987', 'enAtila2019Lion', 'enAtila2019Shiitake', 'enAkcay2025', 'enPennPellets', 'enBarbaroux2002'],
    assumed: ['open', 'openKcal', 'easyFiber', 'moisture'],
    note: 'Lignin 23%, cellulose plus hemicellulose about 71% and ash 0.5% are means for US hardwoods. Gross energy is the mean of four hardwoods burned in a calorimeter. Nitrogen 0.2% sits among three oak sawdust analyses: 0.34% and 0.41% measured, and about 0.16% worked out from a carbon-to-nitrogen ratio of 300. Pellets are taken to match the wood they are pressed from (hot, at about 150 °C, then dried to 8% water or less): no pellet-specific analysis was found, and feed tables have no usable entry for sawdust, so the 3% easy fiber is an assumption. The 2% open food is an estimate: starch and sugar averaged 4.1% of dry matter in the outer rings of oak trunks (2.0–6.4% across a year) and 2.3% in beech, and sawdust from a whole trunk holds less.'
  },
  straw: {
    name: 'Wheat straw', short: 'Straw', role: 'base', family: 'straw',
    open: 14, openKcal: 4.6, easyFiber: 30, lockedFiber: 26, lignin: 16.3, ash: 9.1, n: 0.67, moisture: 70, grossMeasured: 4.30, digestible: digest.straw,
    sources: ['enInlStraw', 'enFeedStraw'],
    assumed: ['openKcal', 'moisture'],
    note: `Fiber, lignin, ash, water-soluble matter and gross energy come from one reference sample of wheat straw; nitrogen is the feed-table mean. Open food plus easy fiber is set close to the ${digest.straw}% of straw energy that ruminants digest, since a rumen has no lignin enzymes either.`
  },
  coir: {
    name: 'Coconut coir', short: 'Coir', role: 'base', family: 'coir',
    open: 1, openKcal: 4.6, easyFiber: 2, lockedFiber: 34, lignin: 54.3, ash: 5, n: 0.31, moisture: 80, grossMeasured: null,
    sources: ['enCoirPith2013', 'enCoirPith2012'],
    assumed: ['open', 'openKcal', 'easyFiber', 'ash', 'moisture'],
    note: 'The model uses one analysis of raw coir pith: 35.7% cellulose, 54.3% lignin and 0.31% nitrogen. A second analysis found less lignin (30–46%), 25–26% cellulose and 0.24–0.26% nitrogen. In both, lignin outweighs the cellulose it guards. Nothing read measured its soluble matter, ash, digestibility or energy, so those are assumptions.'
  },
  cardboard: {
    name: 'Cardboard', short: 'Cardboard', role: 'base', family: 'paper',
    open: 2, openKcal: 4.2, easyFiber: 48, lockedFiber: 24, lignin: 12, ash: 1.7, n: 0.1, moisture: 70, grossMeasured: null,
    sources: ['enCornellSubstrate'],
    assumed: ['open', 'openKcal', 'easyFiber', 'n', 'moisture'],
    note: 'A compost table lists brown cardboard at 72% cellulose, 12% lignin and 1.7% ash and gives no nitrogen, digestibility or energy. Pulping has already stripped much of the lignin shield, so two-thirds of the fiber is counted as easy: an assumption.'
  },
  soyhulls: {
    name: 'Soy hulls', short: 'Soy hulls', role: 'supplement', family: 'woodSupplemented',
    open: 30, openKcal: 5.1, easyFiber: 47, lockedFiber: 15, lignin: 2.3, ash: 5.2, n: 2.10, moisture: 60, grossMeasured: 4.35, digestible: digest.soyhulls,
    sources: ['enFeedSoyHulls'],
    assumed: ['openKcal', 'moisture'],
    note: `Feed-table means. Ruminants digest about ${digest.soyhulls}% of its energy, and open food plus easy fiber is set close to that.`
  },
  bran: {
    name: 'Wheat bran', short: 'Bran', role: 'supplement', family: 'woodSupplemented',
    open: 49, openKcal: 5.1, easyFiber: 20, lockedFiber: 21, lignin: 3.8, ash: 5.6, n: 2.77, moisture: 60, grossMeasured: 4.52, digestible: digest.bran,
    sources: ['enFeedBran'],
    assumed: ['openKcal', 'moisture'],
    note: `Feed-table means: 23% starch, 7% sugars, 17% protein. Ruminants digest about ${digest.bran}% of its energy.`
  },
  rye: {
    name: 'Rye grain spawn', short: 'Grain', role: 'spawn', family: 'grain',
    open: 84, openKcal: 4.44, easyFiber: 5, lockedFiber: 8, lignin: 1.1, ash: 2.0, n: 1.65, moisture: 50, grossMeasured: 4.30, digestible: digest.rye,
    sources: ['enFeedRye', 'pasteurizationTrial'],
    assumed: ['openKcal', 'moisture'],
    note: `Feed-table means: 62% starch and 10% protein. Ruminants digest about ${digest.rye}% of its energy. Spawn moisture of 50% is the handbook’s grain recipe; one trial measured commercial spawn at 75% water.`
  }
};

// eta 0.2 for all three: fruit dry matter as a share of dry matter consumed, worked out here from each paper's yield
// and substrate loss with the USDA dry-matter figures: about 20% for oyster on wheat straw (enTsang1987), 18–22% for
// oyster, 17% for lion's mane and 10–13% for shiitake on one corn stover mix (enLorenzana2023) and about 21% for
// shiitake on commercial sawdust (enZied2023). Button mushroom's 28–36% is as printed (enBaars2015). One value is used
// because the spread within a species is as wide as the gaps between them.
// fruit.kcalDry 4.3: calculated from the USDA composition at Handbook 74's heats of combustion; nobody has burned
// these fruit bodies in a calorimeter. fruit.dm and fruit.n are the USDA Foundation records (10.76/4.31,
// 11.40/3.51, 11.40/3.39). nRecovery 0.6: assumed; it reproduces the highest plain-straw results (BE 101–107:
// enShrestha2021, enAbouFayssal2020, hotWaterStraw) and Atila's oak sawdust result.
// Lignin figures from enLorenzana2023 are ratios from its own table (units unclear): lion's mane 4.9 against 23.6
// and 35.1 for two oyster strains and 8–18 for shiitake strains.
export const species = {
  oyster: {
    name: R.parent.name, short: 'Oyster', latin: R.parent.latin,
    access: { open: 0.9, easy: 0.6, locked: 0.3 }, mmDay: 8, mmDayRange: [7.5, 9.0], eta: 0.2, nRecovery: 0.6,
    fruit: { dm: 10.8, kcalDry: 4.3, n: 4.3 },
    sources: ['enZervakis2013', 'enTsang1987', 'enLorenzana2023', 'enUsdaOyster'],
    assumed: ['access', 'nRecovery'],
    note: 'Speed is the range measured down tubes of wheat straw. On one corn stover mix two oyster strains consumed five to seven times the lignin lion’s mane did (23.6 and 35.1 against 4.9 in the paper’s table). Worked out from one wheat straw study’s yield and substrate loss, about a fifth of the dry matter an oyster crop consumes ends up in the mushrooms.'
  },
  lion: {
    name: R.second.name, short: 'Lion’s mane', latin: R.second.latin,
    access: { open: 0.9, easy: 0.5, locked: 0.2 }, mmDay: 4.5, mmDayRange: [2.4, 5.5], eta: 0.2, nRecovery: 0.6,
    fruit: { dm: 11.4, kcalDry: 4.3, n: 3.5 },
    sources: ['enFiglas2007', 'enLu2024', 'enZhang2026', 'enLorenzana2023', 'enAtila2019Lion', 'enUsdaLion'],
    assumed: ['access', 'nRecovery'],
    note: 'Speed spans three studies: 2.4–3.3 mm a day in tubes of sunflower hulls, 3.5–4.9 on plates and 5.1–5.5 in tubes of a supplemented mix. On the corn stover mix it consumed a fifth to a seventh of the lignin the oysters did (4.9 against 23.6 and 35.1 in the paper’s table).'
  },
  shiitake: {
    name: 'Shiitake', short: 'Shiitake', latin: 'Lentinula edodes',
    access: { open: 0.9, easy: 0.6, locked: 0.4 }, mmDay: 2.5, mmDayRange: null, eta: 0.2, nRecovery: 0.6,
    fruit: { dm: 11.4, kcalDry: 4.3, n: 3.4 },
    sources: ['enAtila2019Shiitake', 'enAtila2019Lion', 'enVanKuijk2016', 'enZied2023', 'enUsdaShiitake'],
    assumed: ['access', 'mmDay', 'nRecovery'],
    note: 'No tube measurement was found, so speed is worked back from bags: shiitake took 44 days to fill oak sawdust where lion’s mane took 23.6 days in the same lab’s method. Left on wheat straw for 12 weeks it removed up to 87% of the straw’s lignin.'
  }
};

export const competitor = {
  name: 'Green mold and bacteria', short: 'Molds',
  access: { open: 1, easy: 0.5, locked: 0 },
  sources: ['enKredics2009', 'greenMoldReview', 'enNoble2024'],
  assumed: ['access'],
  note: 'Molds take all the open food and, in the weeks the race lasts, about half the easy fiber. The model assumes molds cannot open lignin. A review lists lignin-rich substrate among the ways to hold green mold back, and nothing read measured a mold growing on lignin. Molds are also capped by nitrogen: a mold can burn about 280 kcal of food for each gram of nitrogen it finds.'
};

// survive values are assumed. The three pasteurizing treatments share one value. In the one trial that counted,
// contamination (the mean of green mold and inky cap) ran from 12% to 16% across steam, hot water and a chemical
// soak, with hot water highest (enShrestha2021); visible contamination was near zero for every heat or lime treatment
// at 1.25% spawn, and 6 of 6 untreated bags were overrun (pasteurizationTrial).
// leach: sugars, nitrogen, phosphorus, potassium and calcium were found in the drained water and yield fell at least
// 20% (hotWaterStraw). The 0.3 and 0.2 are assumed sizes.
export const treatments = {
  sterile: { name: 'Sterilized in a filter bag', short: 'Sterilized', survive: 0.02, leach: 0, note: 'Pressure-sterilized and spawned in still air, so very few competitors are left.' },
  soak: { name: 'Hot-water soak, then drained', short: 'Hot soak', survive: 0.25, leach: 0.3, note: 'Pasteurized: held hot in water, then drained. The drained water carries off sugars and nitrogen.' },
  pour: { name: 'Boiling pour, nothing drained', short: 'Boiling pour', survive: 0.25, leach: 0, note: 'The handbook’s heat hold: the water stays in, so the food stays in too.' },
  lime: { name: 'Lime soak, then drained', short: 'Lime soak', survive: 0.25, leach: 0.2, note: 'A cold soak at high pH, then drained.' },
  none: { name: 'No treatment', short: 'Untreated', survive: 1, leach: 0, note: 'Hydrated with clean water and spawned as it is.' }
};

// Substrate families group the evidence, each with the recipe the model draws its band from ('other' has none).
export const families = [
  { id: 'wood', name: 'Plain hardwood', short: 'Hardwood', recipe: { base: 'hardwood', supplement: '', share: 0, treatment: 'pour', spawn: 0.1 } },
  { id: 'woodSupplemented', name: 'Supplemented hardwood', short: 'Wood mix', recipe: { base: 'hardwood', supplement: 'bran', share: 0.2, treatment: 'sterile', spawn: 0.05 } },
  { id: 'straw', name: 'Straw', short: 'Straw', recipe: { base: 'straw', supplement: '', share: 0, treatment: 'soak', spawn: 0.05 } },
  { id: 'coir', name: 'Coir', short: 'Coir', recipe: { base: 'coir', supplement: '', share: 0, treatment: 'pour', spawn: 0.2 } },
  { id: 'paper', name: 'Cardboard and paper', short: 'Cardboard', recipe: { base: 'cardboard', supplement: '', share: 0, treatment: 'soak', spawn: 0.1 } },
  { id: 'other', name: 'Other residues', short: 'Other', recipe: null }
];

// The handbook's buckets: plain pellets with their boiling water kept in, at each species' spawn rate.
const handbookMoisture = 100 * R.bucketPlan.waterG / (R.bucketPlan.pelletsG + R.bucketPlan.waterG);
const bucket = { base: 'hardwood', supplement: '', share: 0, treatment: 'pour', moisture: handbookMoisture, family: 'wood', mine: true };

export const presets = [
  { ...bucket, id: 'oyster-bucket', name: 'Your oyster bucket', species: 'oyster', spawn: R.bucketPlan.oyster.spawnPercent / 100, usedBy: ['oyster'],
    practice: 'Field & Forest sells a block recipe of fuel pellets and boiling water with no sterilizing, and an Oregon farm trial fruited blue oyster on plain oak pellets.', practiceSources: ['ffOysterDiy', 'pelletTrial'] },
  { ...bucket, id: 'lion-bucket', name: `Your ${R.second.name.toLowerCase()} bucket`, species: 'lion', spawn: R.bucketPlan.lion.spawnPercent / 100, usedBy: [],
    practice: 'Published lion’s mane methods all sterilize a supplemented mix. Plain pellets with a boiling pour is your own trial; the Oregon farm trial did fruit lion’s mane on plain oak pellets.', practiceSources: ['enYang2026', 'pelletTrial'] },
  { id: 'straw-soak', name: 'Straw, hot soak', base: 'straw', supplement: '', share: 0, treatment: 'soak', spawn: 0.05, family: 'straw', usedBy: ['oyster'],
    practice: 'Extension guides pasteurize straw for oyster in hot water and spawn at 5–10%.', practiceSources: ['straw', 'ncat'] },
  { id: 'straw-lime', name: 'Straw, lime soak', base: 'straw', supplement: '', share: 0, treatment: 'lime', spawn: 0.05, family: 'straw', usedBy: ['oyster'],
    practice: 'A cold lime soak is the low-energy way to treat straw for oyster.', practiceSources: ['cornellMethods', 'limeStraw'] },
  { id: 'masters', name: 'Master’s Mix, sterilized', base: 'hardwood', supplement: 'soyhulls', share: 0.5, treatment: 'sterile', spawn: 0.05, family: 'woodSupplemented', usedBy: ['oyster', 'lion'],
    practice: 'Half hardwood, half soy hulls is sterilized in filter bags before spawning.', practiceSources: ['masters'] },
  { id: 'sawdust-bran', name: 'Sawdust and bran, sterilized', base: 'hardwood', supplement: 'bran', share: 0.2, treatment: 'sterile', spawn: 0.05, family: 'woodSupplemented', usedBy: ['lion', 'shiitake', 'oyster'],
    practice: 'Sawdust with bran in a sterilized filter bag is the usual way to grow lion’s mane and shiitake.', practiceSources: ['ncat', 'stages'] },
  { id: 'coir-grain', name: 'Coir and grain', base: 'coir', supplement: '', share: 0, treatment: 'pour', spawn: 0.3, family: 'coir', usedBy: [],
    practice: 'No trial pairs coir with a high spawn rate. On pure coir dust, oysters barely fruited.', practiceSources: ['coirBlend'] },
  { id: 'cardboard', name: 'Cardboard, hot soak', base: 'cardboard', supplement: '', share: 0, treatment: 'soak', spawn: 0.1, family: 'paper', usedBy: [],
    practice: 'No trial of cardboard itself was found. Waste paper alone gave oysters a biological efficiency of 17.9% in one trial and 34.2% in another, where wheat straw gave 35.9% and cotton seed 74.2%.', practiceSources: ['enTesfay2020', 'enGirmay2016'] }
];

// Published results, one row per result. r() writes the recipe shape; row() the row shape (see the schema above).
const r = (base, treatment, spawn, supplement = '', share = 0, moisture) => ({ base, supplement, share, treatment, spawn, ...(moisture ? { moisture } : {}) });
const row = (id, speciesId, family, substrate, recipe, be, beRange, basis, flushes, contamination, kind, source, note) =>
  ({ id, species: speciesId, family, substrate, recipe, be, beRange, basis, flushes, contamination, kind, source, note });

export const evidence = [
  // ---- oyster ----
  row('shrestha2021-steam', 'oyster', 'straw', 'Rice straw, steamed', r('straw', 'pour', 0.032), 101.4, null, 'bulk', 3, '13.0% (mean of green mold and inky cap)', 'study', 'enShrestha2021', 'Presoaked for 12 hours, then steamed.'),
  row('shrestha2021-hot-water', 'oyster', 'straw', 'Rice straw, hot water, drained', r('straw', 'soak', 0.032), 90.4, null, 'bulk', 3, '16.0% (mean of green mold and inky cap)', 'study', 'enShrestha2021', 'Same straw and spawn as the steamed arm.'),
  row('shrestha2021-chemical', 'oyster', 'straw', 'Rice straw, chemical soak', null, 79.75, null, 'bulk', 3, '11.75% (mean of green mold and inky cap)', 'study', 'enShrestha2021', 'A chemical soak the model has no setting for.'),
  row('aboufayssal2020-straw', 'oyster', 'straw', 'Wheat straw, pasteurized at 60–65 °C for 8 hours', r('straw', 'pour', 0.05), 105.0, null, 'bulk', null, '', 'study', 'enAbouFayssal2020', 'Colonized in 7.7 days at 5% spawn.'),
  row('miskiewicz2025-straw', 'oyster', 'straw', 'Wheat straw, autoclaved', r('straw', 'sterile', 0.05), 41.9, null, 'bulk', null, '', 'study', 'enMiskiewicz2025', 'Flushes counted are not stated.'),
  row('miskiewicz2025-bran', 'oyster', 'straw', 'Wheat straw with 30% wheat bran, autoclaved', r('straw', 'sterile', 0.05, 'bran', 0.3), 45.3, null, 'bulk', null, '', 'study', 'enMiskiewicz2025', 'Not significantly above plain straw; a mix with bran and beet pulp fell to 13.8.'),
  row('girmay2016-straw', 'oyster', 'straw', 'Wheat straw, autoclaved', r('straw', 'sterile', 0.03), 35.9, null, 'bulk', 2, '', 'study', 'enGirmay2016', 'Two flushes only. Spawned at 8% of the air-dry weight, about 3% of the wet weight.'),
  row('girmay2016-paper', 'oyster', 'paper', 'Waste paper, autoclaved', r('cardboard', 'sterile', 0.03), 34.2, null, 'bulk', 2, '', 'study', 'enGirmay2016', 'Two flushes only.'),
  row('girmay2016-sawdust', 'oyster', 'wood', 'Sawdust, autoclaved', r('hardwood', 'sterile', 0.03), 9.7, null, 'bulk', 2, '', 'study', 'enGirmay2016', 'Two flushes; the kind of wood is not stated.'),
  row('crosby2017-lime', 'oyster', 'straw', 'Straw, lime soak', r('straw', 'lime', 0.1), 41, null, '', null, 'Contaminated bags were left out of the figure', 'grower', 'limeStraw', 'A farm trial, about 10% spawn.'),
  row('crosby2017-hot-water', 'oyster', 'straw', 'Straw, hot water', r('straw', 'soak', 0.1), 29, null, '', null, 'Contaminated bags were left out of the figure', 'grower', 'limeStraw', 'Same farm trial as the lime arm.'),
  row('mejia2013-hot-water', 'oyster', 'straw', 'Wheat straw, hot-water immersion', r('straw', 'soak', 0.05), 75.8, null, '', null, '', 'study', 'hotWaterStraw', 'A fungicide-treated arm reached 106.9; sugars and nitrogen were found in the drained water.'),
  row('debonis2026-straw', 'oyster', 'straw', 'Supplemented straw, autoclaved', r('straw', 'sterile', 0.03, 'soyhulls', 0.05), 91.0, null, 'bulk', 2, '', 'study', 'lightWavelength2025', 'A commercial protein supplement at an unstated rate, modeled as 5% soy hulls. Two flushes at 3% spawn, averaged over five light colors.'),
  row('myronycheva2017-strains', 'oyster', 'straw', 'Straw and sunflower husks 2:3, fermented to 65 °C', null, 21.2, [5.6, 65.5], 'bulk', null, 'Mold on 5.1–6.6% of the substrate by weight in the worst strains', 'study', 'enMyronycheva2017', 'One substrate, 13 oyster strains: the commercial strain gave 21.2 and the range ran from 5.6 to 65.5.'),
  row('mkhize2017-plain', 'oyster', 'straw', 'Maize stalk, no bran', r('straw', 'pour', 0.02), 67, null, 'bulk', 3, '', 'study', 'enMkhize2017', 'Pleurotus pulmonarius, pasteurized at 100 °C for 12 hours.'),
  row('mkhize2017-bran12', 'oyster', 'straw', 'Maize stalk with 12% wheat bran', r('straw', 'pour', 0.02, 'bran', 0.12), 113, null, 'bulk', 3, '', 'study', 'enMkhize2017', 'The best dose in the series.'),
  row('mkhize2017-bran20', 'oyster', 'straw', 'Maize stalk with 20% wheat bran', r('straw', 'pour', 0.02, 'bran', 0.2), 32, null, 'bulk', 3, '3 of 4 bags', 'study', 'enMkhize2017', 'More bran than the best dose: most bags were lost.'),
  row('zervakis2013-oyster', 'oyster', 'straw', 'Wheat straw with 5% bran, autoclaved', r('straw', 'sterile', 0.03, 'bran', 0.05), 70.2, null, 'bulk', null, '', 'study', 'enZervakis2013', 'Three other species on the same recipe gave 69 to 100.'),
  row('lorenzana2023-oyster', 'oyster', 'straw', 'Corn stover mix with 15% supplements, autoclaved', r('straw', 'sterile', 0.05, 'bran', 0.15), 76, [19, 76], 'bulk', null, '', 'study', 'enLorenzana2023', 'Eight oyster strains on one mix ran from 19 to 76.'),
  row('grimm2024-autoclave', 'oyster', 'straw', 'Mixed straw, autoclaved', r('straw', 'sterile', 0.0125), 66.8, null, 'bulk', null, 'None recorded', 'study', 'pasteurizationTrial', 'First harvest at 23 days with only 1.25% spawn.'),
  row('grimm2024-hot-water', 'oyster', 'straw', 'Mixed straw, hot water at 63–70 °C', r('straw', 'soak', 0.0125), 75.7, null, 'bulk', null, 'None recorded', 'study', 'pasteurizationTrial', 'The highest yield of the treatments, ahead of the autoclave.'),
  row('grimm2024-lime', 'oyster', 'straw', 'Mixed straw, lime soak', r('straw', 'lime', 0.0125), 52, null, 'bulk', null, 'Slime mold and a small green mold, one bag each', 'study', 'pasteurizationTrial', 'Lime to pH 9.5 for 8 hours.'),
  row('grimm2024-untreated', 'oyster', 'straw', 'Mixed straw, untreated', r('straw', 'none', 0.0125), 0, null, 'bulk', null, 'Pests in every replicate', 'study', 'pasteurizationTrial', 'No harvest at all.'),
  row('guzman2026-oyster-dark', 'oyster', 'woodSupplemented', 'Oak sawdust with 15% wheat bran, sterilized, incubated in the dark', r('hardwood', 'sterile', 0.05, 'bran', 0.15), 35.2, null, 'bulk', null, '', 'study', 'blueLight2026', 'The same recipe incubated under blue light gave 78.2.'),
  row('guzman2026-oyster-blue', 'oyster', 'woodSupplemented', 'Oak sawdust with 15% wheat bran, sterilized, incubated under blue light', r('hardwood', 'sterile', 0.05, 'bran', 0.15), 78.2, null, 'bulk', null, '', 'study', 'blueLight2026', 'Light during incubation more than doubled the yield.'),
  row('ukii2026-sawdust', 'oyster', 'woodSupplemented', 'Sawdust with 20% bran, sterilized', r('hardwood', 'sterile', 0.02, 'bran', 0.2), 49.1, null, 'bulk', null, '', 'study', 'lowSterile2026', 'On coffee parchment the same study got 83 sterilized, 64 with a short sterilization and 54 with lime and no heat.'),
  row('tesfay2020-paper', 'oyster', 'paper', 'Waste paper, pasteurized', r('cardboard', 'soak', 0.05), 17.9, null, 'bulk', null, '', 'study', 'enTesfay2020', 'Paper alone.'),
  row('tesfay2020-mix', 'oyster', 'paper', 'Waste paper 50%, corn stalk 25%, wheat bran 25%', null, 64.6, null, 'bulk', null, '', 'study', 'enTesfay2020', 'Adding stalk and bran more than tripled the paper-only yield.'),
  row('aguilar2026-coir', 'oyster', 'coir', 'Pure coir dust', null, 3.56, [0.61, 3.56], 'wet', null, '', 'study', 'coirBlend', 'Measured per wet substrate, where rice straw alone gave 22.5–24.9.'),
  // ---- lion's mane ----
  row('atila2019-lion-oak', 'lion', 'wood', 'Oak sawdust, no supplement, autoclaved', r('hardwood', 'sterile', 0.03, '', 0, 68), 37.3, null, 'bulk', 2, '', 'study', 'enAtila2019Lion', 'The best of six plain substrates; 23.6 days to fill the bag.'),
  row('atila2019-lion-poplar', 'lion', 'wood', 'Poplar sawdust, no supplement, autoclaved', r('hardwood', 'sterile', 0.03, '', 0, 68), 32.4, null, 'bulk', 2, '', 'study', 'enAtila2019Lion', '21.2 days to fill the bag.'),
  row('atila2019-lion-straw', 'lion', 'straw', 'Wheat straw, no supplement, autoclaved', r('straw', 'sterile', 0.03), 19.5, null, 'bulk', 2, '', 'study', 'enAtila2019Lion', 'Filled the bag faster than oak (17.6 days) but the growth was thin.'),
  row('atila2019-lion-vetch', 'lion', 'straw', 'Common vetch straw, no supplement, autoclaved', null, 28.2, null, 'bulk', 2, '', 'study', 'enAtila2019Lion', 'A legume straw; it also beat wheat straw.'),
  row('guzman2026-lion-dark', 'lion', 'woodSupplemented', 'Oak sawdust with 15% wheat bran, sterilized, incubated in the dark', r('hardwood', 'sterile', 0.05, 'bran', 0.15), 27.0, null, 'bulk', null, '', 'study', 'blueLight2026', 'The same recipe under blue light gave 38.5.'),
  row('guzman2026-lion-blue', 'lion', 'woodSupplemented', 'Oak sawdust with 15% wheat bran, sterilized, incubated under blue light', r('hardwood', 'sterile', 0.05, 'bran', 0.15), 38.5, null, 'bulk', null, '', 'study', 'blueLight2026', 'Same recipe as the oyster and shiitake rows from this study.'),
  row('chutimanukul2023-rubber', 'lion', 'woodSupplemented', 'Rubber sawdust, corn cob and rice bran 3:1:1, sterilized', r('hardwood', 'sterile', 0.02, 'bran', 0.2), 42.6, null, 'bulk', null, '', 'study', 'enChutimanukul2023', 'Bamboo sawdust in the same recipe gave 14.5.'),
  row('lu2025-sawdust', 'lion', 'woodSupplemented', 'Sawdust with 18% bran and 2% corn flour, autoclaved', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 90.9, null, 'bulk', null, '', 'study', 'enLu2025', 'Swapping 20% of the mix for corn straw gave 92.3; at 40% it fell to 70.5.'),
  row('lu2024-wood', 'lion', 'woodSupplemented', 'Wood chips with 20% bran', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 92.5, null, 'bulk', null, '', 'study', 'enLu2024', 'A strain selected for yield; the heat treatment is not stated, so the model run assumes sterilized.'),
  row('lu2024-straw', 'lion', 'straw', 'Rice straw 16%, corn cob 60%, bran 20%', r('straw', 'sterile', 0.05, 'bran', 0.2), 89.1, null, 'bulk', null, '', 'study', 'enLu2024', 'A straw and cob formula that nearly matched wood chips; heat treatment not stated.'),
  row('lorenzana2023-lion', 'lion', 'straw', 'Corn stover mix with 15% supplements, autoclaved', r('straw', 'sterile', 0.05, 'bran', 0.15), 38, [32, 44], 'bulk', null, '', 'study', 'enLorenzana2023', 'On the mix where the best oyster strain gave 76.'),
  row('figlas2007-hulls', 'lion', 'other', 'Sunflower seed hulls', null, 37.4, null, 'bulk', 2, '', 'study', 'enFiglas2007', '8% spawn; adding 20% bran changed nothing (37.2).'),
  row('mishra2026-straw', 'lion', 'straw', 'Wheat straw', null, 88.9, [47.2, 88.9], 'bulk', null, '', 'study', 'enMishra2026', 'Two strains, 47 and 89; only the abstract was read, so the treatment is unknown.'),
  // ---- shiitake ----
  row('atila2019-shiitake-oak', 'shiitake', 'wood', 'Oak sawdust, no supplement, autoclaved', r('hardwood', 'sterile', 0.03, '', 0, 55), 30.6, null, 'bulk', 3, '', 'study', 'enAtila2019Shiitake', '44 days to fill the bag.'),
  row('guzman2026-shiitake-dark', 'shiitake', 'woodSupplemented', 'Oak sawdust with 15% wheat bran, sterilized, incubated in the dark', r('hardwood', 'sterile', 0.05, 'bran', 0.15), 62.3, null, 'bulk', null, '', 'study', 'blueLight2026', 'The highest of four species on this recipe in the dark.'),
  row('guzman2026-shiitake-blue', 'shiitake', 'woodSupplemented', 'Oak sawdust with 15% wheat bran, sterilized, incubated under blue light', r('hardwood', 'sterile', 0.05, 'bran', 0.15), 69.8, null, 'bulk', null, '', 'study', 'blueLight2026', 'Blue light added only a little for shiitake.'),
  row('royse2007-oak', 'shiitake', 'woodSupplemented', 'Oak sawdust with 48% grain and bran supplements', r('hardwood', 'sterile', 0.05, 'bran', 0.48), 80.4, [71.4, 88.8], 'bulk', 3, '', 'study', 'enRoyseSanchez2007', 'Steamed at 111 °C for 20 minutes, which the authors call pasteurizing; modeled as sterilized. Three flushes.'),
  row('royse2007-straw16', 'shiitake', 'woodSupplemented', 'Oak sawdust and 16% wheat straw with 48% grain and bran supplements', r('hardwood', 'sterile', 0.05, 'bran', 0.48), 98.9, null, 'bulk', 3, '', 'study', 'enRoyseSanchez2007', 'A little straw in the sawdust raised the yield.'),
  row('gaitan2014-straw', 'shiitake', 'straw', 'Wheat straw, pasteurized at 65 °C', r('straw', 'soak', 0.05), 77.8, [66.0, 93.1], 'bulk', 2, '', 'study', 'enGaitan2014', 'Spawn enriched with bran and peat raised this to 188.'),
  row('zied2023-straw', 'shiitake', 'straw', 'Wheat straw, pasteurized', r('straw', 'pour', 0.02), 68.8, null, 'bulk', null, '', 'study', 'enZied2023', 'A commercial pasteurized-straw block at 2% spawn.'),
  row('zied2023-sawdust', 'shiitake', 'woodSupplemented', 'Commercial sawdust block, sterilized', null, 94.2, null, 'bulk', null, '', 'study', 'enZied2023', 'The recipe is not given, so the model cannot be run on it.'),
  row('lorenzana2023-shiitake', 'shiitake', 'straw', 'Corn stover mix with 15% supplements, autoclaved', r('straw', 'sterile', 0.05, 'bran', 0.15), 44, [2.6, 44], 'bulk', null, '', 'study', 'enLorenzana2023', 'Four shiitake strains ran from 2.6 to 44.')
];

// Trends between mushrooms: a table, not modeled.
// [name, latin, how it feeds, speed, usual substrate and treatment, BE in the studies cited, sources]
export const trends = [
  ['Oyster', 'Pleurotus ostreatus', 'Takes lignin and carbohydrate together: on one corn stover mix, two strains consumed five to seven times the lignin lion’s mane did.', '7.5–9.0 mm a day down wheat straw', 'Pasteurized straw, or sterilized sawdust mixes', '19–105', ['enLorenzana2023', 'enZervakis2013', 'enAbouFayssal2020']],
  ['King oyster', 'Pleurotus eryngii', 'A white rot like the oyster, slower.', '5.6–6.4 mm a day down wheat straw', 'Sterilized, supplemented mixes', '32–88', ['enZervakis2013', 'enLorenzana2023', 'enZied2023']],
  ['Pioppino', 'Cyclocybe cylindracea', 'Used the cellulose and left the lignin alone in a commercial-substrate comparison.', '4.4–5.4 mm a day down wheat straw', 'Sterilized, supplemented mixes', '32–69', ['enZied2023', 'enZervakis2013']],
  ['Shiitake', 'Lentinula edodes', 'Strips lignin first: up to 87% of wheat straw’s lignin in 12 weeks.', 'Slow: 44 days to fill a bag of oak sawdust', 'Sterilized oak sawdust with supplements', '31 on plain oak to 99 heavily supplemented', ['enVanKuijk2016', 'enAtila2019Shiitake', 'enRoyseSanchez2007']],
  ['Lion’s mane', 'Hericium erinaceus', 'Takes little lignin: a fifth to a seventh of what two oyster strains consumed on the same corn stover mix.', '2.4–5.5 mm a day', 'Sterilized hardwood, cottonseed hull or corn cob mixes with bran', '12–92', ['enLorenzana2023', 'enFiglas2007', 'enZhang2026', 'enYang2026', 'enAtila2019Lion', 'enLu2024']],
  ['Enoki', 'Flammulina velutipes', 'Used the cellulose and left the lignin alone.', 'Not found', 'Sterilized, supplemented mixes', '30', ['enZied2023']],
  ['Reishi', 'Ganoderma lucidum', 'A wood specialist: it did not fruit on nitrogen-rich coffee grounds or hazelnut husk.', 'Not found', 'Sterilized oak or beech sawdust', '5–9', ['enAkcay2025']],
  ['Wood ear', 'Auricularia', 'Two species on rubber sawdust: one gave 105–134, the other lost 87% of its bags to contamination on plain sawdust.', 'Not found', 'Sterilized rubber sawdust recipes', '105–134 for the better species', ['enJatuwong2026']],
  ['Paddy straw', 'Volvariella volvacea', 'Does not break down lignin, so it lives on the soft part of the straw.', 'Not found', 'Rice straw and other soft farm residues', '34 on rice straw', ['enSalmones1996']],
  ['Button', 'Agaricus bisporus', 'Grows on compost: composting first turns the nitrogen into forms the mushroom can use and molds mostly cannot.', 'Not found', 'Composted straw and manure, then pasteurized, 2.1–2.7% nitrogen', 'About 300 kg of mushrooms per tonne of fresh compost; 28–36% of the dry matter consumed ends up in mushrooms', ['enNoble2024', 'enBaars2015']],
  ['Wine cap', 'Stropharia rugosoannulata', 'Has cellulases and laccases, per the trial’s authors, who say it grows on unprocessed material.', 'Not found', 'Greenhouse beds of rice straw and husk with other residues at about 8% spawn; no heat treatment is described', '47–72', ['enShen2026']]
];

// What growers and guides do, and the reason each gives.
// [who, kind, substrate, treatment, spawn rate, reason, sources]
export const practiceRows = [
  ['Oyster on straw', 'extension', 'Chopped straw, nothing added', 'Hot water at about 165 °F for 1–2 hours, drained and cooled', '5–10%', 'Lean straw only needs pasteurizing; more spawn colonizes faster and lowers the risk.', ['straw', 'ncat']],
  ['Oyster on straw, low energy', 'extension', 'Straw, nothing added', 'Lime soak at pH 12–13 for 16–18 hours, or a cold ferment of 5–10 days', 'Not given', 'Cornell notes the cold ferment has high contamination rates.', ['cornellMethods']],
  ['Oyster on lime straw with soy hulls', 'extension', 'Straw with half a pound of soy hulls per 10 lb damp straw', 'Lime soak overnight', '5% of damp weight', 'About double the yield in Cornell’s trial, with no contamination counts reported.', ['substrate']],
  ['Oyster on pellets', 'supplier', 'Hardwood fuel pellets with cottonseed and soy hull pellets', 'Boiling water, no sterilizing', '1.5 cups of grain spawn to 5 cups of pellets', 'Field & Forest says the risk of contamination rises the longer the block sits.', ['ffOysterDiy']],
  ['Any species on supplemented sawdust', 'extension', 'Sawdust with bran or soy hulls', 'Fully sterilized', '2–5%', 'Supplements raise nitrogen and yield, and raise the contamination risk unless the mix is properly treated.', ['ncat']],
  ['Shiitake', 'extension', 'Supplemented sawdust', 'Pressurized steam', 'About 2.5%', 'Sterility matters most with nitrogen-rich mixes; shiitake takes 42–84 days to colonize where oyster takes 10–20, and stretching one bag of spawn over 50 bags slowed colonization and raised contamination.', ['stages']],
  ['Lion’s mane', 'standards', 'Cottonseed hulls, corn cob or sawdust with bran', 'Sterilized in every one of eight Chinese standards', '3–8% in the trials read', 'None of the eight standards uses straw as the base.', ['enYang2026', 'enAtila2019Lion', 'enFiglas2007']],
  ['The general rule', 'extension', 'Straw and sawdust', '', '', 'A University of California sheet calls plain straw and sawdust nitrogen-poor and semi-selective, and says adding nitrogen always raises the risk of contamination.', ['ucSpawn']]
];

// Does the index agree with practice? [species, recipe, what practice says, sources]. The page computes each index.
export const practiceCheck = [
  ['oyster', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 'Standard practice', ['ncat']],
  ['lion', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 'Standard practice', ['enYang2026']],
  ['shiitake', r('hardwood', 'sterile', 0.05, 'bran', 0.2), 'Standard practice', ['stages']],
  ['oyster', r('hardwood', 'pour', 0.15), 'Sold as a no-sterilize recipe', ['ffOysterDiy']],
  ['lion', r('hardwood', 'pour', 0.2), 'Your trial; no published result', []],
  ['oyster', r('straw', 'soak', 0.05), 'Standard practice, with some contamination', ['straw', 'enShrestha2021']],
  ['oyster', r('hardwood', 'pour', 0.05, 'bran', 0.2), 'Guides say to sterilize this', ['ncat']],
  ['oyster', r('hardwood', 'pour', 0.05, 'soyhulls', 0.5), 'Growers sterilize this', ['masters']],
  ['lion', r('straw', 'soak', 0.05), 'Nobody reports doing it', ['enYang2026']],
  ['shiitake', r('straw', 'soak', 0.07), 'Works in some trials; older ones lost yield to green mold', ['enGaitan2014', 'enRoyseSanchez2007']],
  ['oyster', r('straw', 'none', 0.05), 'Fails: mold in 6 of 6 untreated bags by week three, and no harvest', ['pasteurizationTrial']]
];

// What guides, suppliers and trials advise on spawn rate, set beside the explorer's suggestion. Each row is keyed so a
// recipe can find it: species (absent: any mushroom), bases (the bulk substrates it covers; absent: any),
// supplemented (true or false where the advice turns on it) and treatment ('sterile', 'pasteurized' for a soak, pour or
// lime, or 'none'). rate: the advice as the source gives it, on the source's own basis. kind: 'extension', 'supplier',
// 'trial' or 'manual'. low: only on extension and supplier rows whose advice is a share by weight a recipe can be set
// to, the least the row advises, as a fraction; the suggested rate never goes under the least low among the rows that
// fit a mix (spawnAdvice in energy-model.js). Cup recipes, trials and manuals carry none.
// The two manuals and three of the trials are read through one review (pleurotusFactors). The Field & Forest, NCAT,
// UF/IFAS and La Mycosphère rows were checked against the live pages on 2026-12-08.
export const spawnGuides = [
  { id: 'ncat-sawdust', bases: ['hardwood'], treatment: 'sterile', who: 'NCAT', kind: 'extension', low: 0.02,
    rate: '2–5% for sterilized sawdust or supplemented sawdust blocks in indoor bags or bottles, with a minimum of 2% for sterile conditions', sources: ['ncat'] },
  { id: 'ncat-pasteurized', bases: ['hardwood', 'straw', 'coir', 'cardboard'], supplemented: false, treatment: 'pasteurized', who: 'NCAT', kind: 'extension', low: 0.05,
    rate: '5–10% for pasteurized straw or unsupplemented substrates in buckets, bags or totes', sources: ['ncat'] },
  { id: 'ufifas-straw', species: 'oyster', bases: ['straw'], supplemented: false, treatment: 'pasteurized', who: 'UF/IFAS', kind: 'extension', low: 0.05,
    rate: '5–10% by volume or weight, for pasteurized straw', sources: ['straw'] },
  { id: 'ff-straw', species: 'oyster', bases: ['straw'], treatment: 'pasteurized', who: 'Field & Forest', kind: 'supplier', low: 0.05,
    rate: '5–10% of the straw’s wet weight, and at least 10% when starting out', sources: ['ffOysterStraw'] },
  { id: 'cornell-lime-soy', species: 'oyster', bases: ['straw'], supplemented: true, treatment: 'pasteurized', who: 'Cornell Small Farms', kind: 'extension', low: 0.05,
    rate: '5% of the damp weight, for lime-soaked straw with soy hulls', sources: ['substrate'] },
  { id: 'ff-pellets', species: 'oyster', bases: ['hardwood'], treatment: 'pasteurized', who: 'Field & Forest', kind: 'supplier',
    rate: '1.5 cups of grain spawn to 5 cups of fuel, cottonseed hull and soy hull pellets, with boiling water and no sterilizing; no weights are given', sources: ['ffOysterDiy'] },
  { id: 'lamycosphere-pellets', bases: ['hardwood'], supplemented: false, treatment: 'pasteurized', who: 'La Mycosphère', kind: 'supplier', low: 0.1,
    rate: 'about 10% of the moistened weight, for 1 kg of beech pellets hydrated with 1.8 L of boiling water; it names oyster, shiitake and lion’s mane among six mushrooms the pellets suit', sources: ['laMycospherePellets'] },
  { id: 'cornell-shiitake', species: 'shiitake', bases: ['hardwood'], treatment: 'sterile', who: 'Cornell Small Farms', kind: 'extension', low: 0.025,
    rate: 'about 2.5% by weight; stretching one bag of spawn over 50 bags slowed colonizing and raised contamination', sources: ['stages'] },
  { id: 'freshcap-lion', species: 'lion', bases: ['hardwood'], supplemented: true, treatment: 'sterile', who: 'FreshCap', kind: 'supplier', low: 0.1,
    rate: '10–15% added to sterilized hardwood with bran, or to Master’s Mix', sources: ['freshcapLion'] },
  // Field & Forest gives its lion's mane spawn's rates for any substrate, so these rows carry no bases.
  { id: 'ff-lion-sterile', species: 'lion', treatment: 'sterile', who: 'Field & Forest', kind: 'supplier', low: 0.05,
    rate: '5–10% with sterilized substrate; it suggests hardwood sawdust or fuel pellets with bran', sources: ['ffLionGrain'] },
  { id: 'ff-lion-pasteurized', species: 'lion', treatment: 'pasteurized', who: 'Field & Forest', kind: 'supplier', low: 0.2,
    rate: '20% with non-sterilized substrate, though it recommends growing the spawn into sterilized hardwood sawdust or pellets', sources: ['ffLionGrain'] },
  { id: 'lion-trials', species: 'lion', bases: ['hardwood', 'straw'], treatment: 'sterile', who: 'The lion’s mane trials read', kind: 'trial',
    rate: '3% on oak sawdust and wheat straw, 5% on a corn stover mix and 8% on sunflower hulls; none varied the rate', sources: ['enAtila2019Lion', 'enLorenzana2023', 'enFiglas2007'] },
  // The two evidence rows gaitan2014-straw and zied2023-straw; a test holds this text to their numbers.
  { id: 'shiitake-straw-trials', species: 'shiitake', bases: ['straw'], treatment: 'pasteurized', who: 'Two shiitake trials', kind: 'trial',
    rate: '5% by weight on pasteurized wheat straw gave a biological efficiency of 77.8%, the mean of four strains (Gaitán-Hernández 2014), and 2% by weight in a commercial pasteurized-straw block gave 68.8% (Zied 2023); neither varied the rate', sources: ['enGaitan2014', 'enZied2023'] },
  { id: 'royse', species: 'oyster', bases: ['straw'], treatment: 'pasteurized', who: 'Royse’s trials', kind: 'trial',
    rate: 'yield peaked at 3.75–5% of the wet weight on cottonseed hulls and straw; on switchgrass, a poor substrate, it rose across 2.5–5%', sources: ['spawnRate', 'enRoyse2004'] },
  { id: 'zhang-straw', species: 'oyster', bases: ['straw'], supplemented: false, who: 'Zhang 2002, in a review', kind: 'trial',
    rate: '16% and 18% out-yielded 12% on plain rice or wheat straw', sources: ['pleurotusFactors'] },
  { id: 'review-trials', species: 'oyster', who: 'Two trials in a review', kind: 'trial',
    rate: 'yield rose across 5–10% in Alananbeh 2014 and did not differ across 6–10% in Smita 2011', sources: ['pleurotusFactors'] },
  { id: 'manuals', species: 'oyster', who: 'Two cultivation manuals, in a review', kind: 'manual',
    rate: 'no more than 10% of the substrate’s weight, 7–10% commercially, because yield stops rising past that', sources: ['pleurotusFactors'] }
];
