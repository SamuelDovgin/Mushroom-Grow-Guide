// The route's numbers and decisions, in one place.
// Every page prints these values instead of typing them, and `npm run check` fails if a
// guarded phrase below is typed anywhere else. Change a value here and every page follows.
// Decisions behind the values are listed in `decisions` at the bottom and shown on #decision-log.

export const CHECKED = '2026-12-01';

export const R = {
  strain: {
    name: '‘Harbor Blue’ blue oyster', short: 'Harbor Blue', code: 'NSPO1', seller: 'North Spore',
    catalogId: 'harbor-lc', syringeMl: 10, syringeFridgeMonths: 2, bankCode: 'BO1'
  },
  // The second culture. Decided 2026-12-02: cloned from a lion's mane kit bought on sale, like the first.
  // A syringe (catalogId) stays the fallback; sellers are on #purchase/cultures (purchase-catalog.js cultureSellers).
  second: { name: 'Lion’s mane', latin: 'Hericium erinaceus', catalogId: 'lion-lc', kitId: 'lion-kit', code: 'LM1', fruitF: '55–65', humidity: '70–80%' },
  // Where the first culture really comes from (decided 2026-12-02): fruit a kit, then clone a young
  // mushroom onto agar. The named strain above stays the fallback if the clone fails.
  parent: { name: 'Pearl oyster', latin: 'Pleurotus ostreatus', code: 'PO1', kitId: 'bttr-kit', kitName: 'Back to the Roots organic oyster kit', bought: '2026-12-01', arrives: '2026-12-09' },
  // The kit's own instructions (its booklet) and the clone session. pinDays and harvestDays are the guide's kit
  // timings in days, for the grow planner: pins "about a week" after the soak (pinWeek), with "No pins after two weeks" the
  // run sheet's cue to check Fix a problem, and a first harvest from day 10, the kit's own "about 10 days"
  // (timing.kitHarvest) and the run sheet's first pick, to day 21, the end of Field & Forest's 10–21 days on the
  // learning card in content.js.
  kit: { soakHours: '6–10', sprays: '7–8', pinWeek: 'about a week', capIn: '1–2', pinDays: [7, 14], harvestDays: [10, 21] },
  clone: { plates: 3, pieces: '2–3', pieceMm: '3–5' },
  // Instant Pot Pro, 6 and 8 quart. The Pro's High setting is 10.2–11.6 psi, not 15 psi.
  // waterMl and minWaterMl are the 6-quart's, big holds the 8-quart's, and potWater below prints both sizes. The minimums
  // are the Pro manual's. Both Instant Pot studies ran on 500 mL: an 8-quart in runs of up to 300 minutes (2018) and an
  // Ultra 60 in runs of up to 150 (2025). The 200 mL the 8-quart gets over its minimum is a reserve against lost steam, a
  // choice rather than a finding (decided 2027-01-01).
  pot: {
    waterMl: 500, minWaterMl: 375, big: { waterMl: 700, minWaterMl: 500 },
    minutes: 150, setting: 'Pressure Cook on High', keepWarm: 'off',
    release: 'natural release', releaseMinutes: '20–45', psi: '10.2–11.6 psi',
    controlDays: 3, vialControlDays: 7, runHours: 4
  },
  agar: { waterMl: 500, maltG: 10, agarG: 10, percent: 2, jars: 2, plates: '20–24', packPlates: 5 },
  broth: {
    // One recipe for every jar, Jar A and Jar B alike (decided 2027-01-01).
    jarOz: 16, maxMl: 235, maltPercent: 3, waterMl: 200, maltG: 6,
    growDays: '7–14', fridgeMonths: 4, clearCheckDays: 3
  },
  // Starting from a syringe instead of a clone: what the 10 mL syringe is split into, in one still-air-box session.
  // grainMl is also the dose of Jar B for every grain bag.
  syringeDay: { plates: 3, jarAMl: '1–2', grainMl: '3–5', keepMl: '3–5' },
  // The vault. A vial's water and its plugs, cut from agar about 4 mm deep, fill about three-quarters of it.
  bank: {
    vials: 20, reserve: 3, slants: 3, slantsBought: 5, cleanupPlates: 2, proofPlates: 2,
    plugs: '3', plugMm: '5–6', vialMl: 2, vialFillMl: '1.2', reviveWeeks: 3,
    renewYears: 3, slantRefreshMonths: 12, vialsPerYear: 5, label: 'PO1 · P2 · W07 · 2027-01-02'
  },
  working: { jarBMonths: '1–2', jarAMonths: '2–4', restartsPerYear: 4 },
  // shakeDays: the days after inoculating when grain usually reaches `massage`. Fungi Academy sees white spreading "after a
  // week or two" and shakes once at 20–30%, and GroCycle at about a third, both inside `weeks` (fungiAcademyGrain,
  // grocycleGrain). It dates the planner's shake reminder; what the grain looks like decides.
  grain: { bagLb: 3, colonizeF: '65–75', weeks: '2–3', massage: 'about a third white', shakeDays: [7, 14] },
  bucket: {
    gallons: 5, holeIn: '¼', holeSpacingIn: 3, holes: '30–40', drainIn: '⅛', drains: 'about ten',
    pelletsLb: 10, waterLb: 15, waterGal: '1¾', spawnPercent: 12, colonizeF: '65–75',
    colonizeWeeks: '2–3', pinsWeeks: 2, pickWeeks: 4, humidity: '85–95%', mist: 'at least twice a day'
  },
  // The bucket handbook (#bucket-plan), first recorded December 4 and adopted in full December 5: four buckets,
  // two per species, and an undrilled 5-gallon bucket for mixing and soaks. Spawn is a share of the hydrated bulk
  // before spawn. The per-bucket grams are planning targets for a successful bucket, not results. Since December 7 the
  // list buys two spare 2-gallon pails, and the undrilled bucket can take the pellets' boiling water instead of the pot.
  // flushWeeks: the handbook's rough timeline, in weeks from packing the bucket to the first, second and third flush.
  // The hole patterns (decided December 8, #bucket-plan/holes): heights are inches above the base, marked on the outside
  // wall. wall is the pail's side unrolled flat, about 27½ in around and 9 in tall, the size the layout drawing is drawn
  // to. The handbook batch should pack fillLowIn to fillHighIn deep, an estimate from weights: it is about three fifths of
  // the 4.4–5.1 kg Folk Fungi packs into a 2-gallon bucket to the rim. fillIn, the middle, is where the drawing puts its
  // fill line. Nothing is drilled in the bottom keepClearIn, and the top holes sit low enough to keep coverIn of packed mix
  // above them even at fillLowIn; if a pack leaves less, the next batch is made a little bigger rather than the pail
  // drilled again.
  // Oyster rows are rowsIn up, apartIn apart within a row, nearIn to the nearest hole in the other row; holeRange is the
  // workable count and altIn the other size with support. Lion's mane holes sit atIn up, level with the upper oyster row.
  // holeTest is the first hole trial for the spare pails; a lion's mane hole of holeTest.lion.holeIn is the one after it.
  bucketPlan: {
    gallons: 2, buckets: ['O1', 'O2', 'L1', 'L2'], spares: 2, prepGallons: 5, pelletsG: 1000, waterG: 1500, drainIn: '⅛',
    holdF: '140–160', holdC: '60–71', holdHours: 2, colonizeF: '68–74', colonizeC: '20–23', colonizeWeeks: '1–3',
    flushWeeks: [[3, 5], [5, 7], [7, 9]],
    fruitF: '62–66', fruitC: '17–19', humidity: '85–95%', humidityNear: '90–95%', staggerWeeks: '2–3', sanitizerPpm: '100–200',
    wall: { roundIn: '27½', tallIn: '9', fillLowIn: '5', fillIn: '5½', fillHighIn: '6', keepClearIn: '2', coverIn: '1½' },
    oyster: {
      holes: '8', holeIn: '½', holeMm: '12.7', rows: 2, perRow: 4, rowsIn: ['2', '3½'], apartIn: '7', nearIn: '3¾',
      holeRange: '6–10', altIn: '⅜', spawnPercent: 15, toleratesF: '60–75', soakMin: '20–30', flushes: '2–3',
      firstG: [350, 600], secondG: [150, 300], totalG: [500, 900]
    },
    lion: {
      holes: '2', holeIn: '1', holeMm: '25', atIn: '3½', spawnPercent: 20, toleratesF: '60–70', soakMin: '5–10', flushes: '1–2',
      firstG: [200, 350], secondG: [50, 150], totalG: [250, 500]
    },
    holeTest: { oyster: { holes: '12', rows: 2, perRow: 6 }, lion: { holes: '3', holeIn: '1½' } },
    straw: { chopIn: '2–4', spawnPercent: '10–15' }
  },
  // The shelf fruiting chamber (#fruiting-chamber), first recorded 2026-12-20: a 48 × 18 in wire rack of its own
  // covered top to bottom in clear plastic, a humidifier switched by a plug-in humidity controller, and a small exhaust
  // fan on a repeat-cycle timer.
  // rhOn and rhOff: the controller turns the humidifier on when the air falls to rhOn % and off when it reaches rhOff %.
  // On INKBIRD's IHC-200 that is HS = rhOff and HD = rhOff − rhOn: its manual switches humidifying on at HS − HD and off
  // at HS, and HD's default is 5. North Spore's tent guide runs 70 to 90%, GroCycle's 80 to 90%, UF/IFAS fruits oysters at
  // about 90%. The fan runs fanOnMin minutes and rests fanOffMin, day and night: Cornell Small Farms asks for short bursts
  // that change all the air every 5–10 minutes. The light runs lightHours a day on a timer (North Spore, GroCycle).
  // co2Ppm: Cornell's ceiling for oysters, to hold if you add a CO₂ monitor. pailIn × pailTallIn: the 2-gallon pail
  // (Lowe’s lists the United Solutions pail at 10¼ × 10¼ × 9¼ in). roomIn: room for the clusters on every side of a
  // fruiting pail, a planning figure no source gives; headIn: clear space above a pail's lid, its drip tray included;
  // sideIn: room front and back of a lion's mane pail turned with its two holes along the shelf.
  chamber: {
    rhOn: 85, rhOff: 90, fanOnMin: 1, fanOffMin: 9, lightHours: 12, co2Ppm: 800,
    pailIn: '10¼', pailTallIn: '9¼', roomIn: '4', headIn: '3', sideIn: '2'
  },
  // Grain jars made at home (UF/IFAS SS663 soaks millet about 12 hours; GroCycle simmers 10–20 minutes and leaves
  // 1–2 inches of headroom). A 15 psi canner runs quart jars 90 minutes; UC cooks jars twice, 24 hours apart.
  // ryeStartG and ryeDrainedG are Fungaia's weighed rye batch: 2,100 g as sold weighed 3,631 g after soaking, heating
  // and draining. It is the rye target the calculators use (calc.js ryeGain), and it sizes the dry rye for a bucket's spawn.
  // quartRyeMinG and quartRyeMaxG: the dry rye a quart jar takes, from Out-Grow's and Magic Mycology's grain spawn guides.
  // moistureMin and moistureMax: the moisture, as a percent of the drained weight, at which grain can go on to the pressure
  // cook (FunGuy's 45–55%; a 2014 spawn study used 50 ± 3%, and The Mushroom Cultivator puts the optimum at 49–54%).
  // soakResult is your first soak-only batch, as you recorded it in the Grow planner.
  grainJar: { soakHours: 12, simmerMin: '10–20', headroomIn: '1–2', cannerMinutes: 90, cannerQuarts: 7, potPints: 4, potRuns: 2, gapHours: 24, ryeStartG: 2100, ryeDrainedG: 3631, quartRyeMinG: 200, quartRyeMaxG: 250, ryeRoundG: 25, oysterDefaultSpawnG: 375, oysterDefaultRyeG: 250, soakTrialHours: 24, soakTrialWaterRatio: 4,
    moistureMin: 45, moistureMax: 55, soakResult: { date: '2027-01-01', dryG: 250, waterMl: 900, drainedG: 418, hours: 25.7 } },
  // Fruiting temperature: the seller's figure and the study figure differ; the plan follows the room.
  fruitF: { seller: '55–65', room: '55–75', review: '68–77', reviewC: '20–25' },
  timing: { kitHarvest: 'about 10 days', bucketHarvest: '11–13 weeks', harvestFromSyringe: '5–8 weeks', nextBucketWeeks: 4 },
  // A backup is due this many days after the last one, once anything has changed.
  backupDays: 7,
  names: {
    vault: 'vault', vaultLong: 'the vault (sealed water vials)', slants: 'backup slants',
    jarA: 'Jar A, the parent jar', jarB: 'Jar B, the working jar', line: 'working line'
  }
};

// The water under the rack, for either size of Instant Pot Pro. Pages print this rather than one size's number.
export const potWater = `${R.pot.big.waterMl} mL in the 8-quart, ${R.pot.waterMl} mL in the 6-quart`;

// What goes in a broth jar, the same for Jar A and Jar B, as pages print it.
export const brothWater = `${R.broth.waterMl} mL`, brothMalt = `${R.broth.maltG} g`;

// The eight rules the plan opens with and repeats where they apply. [id, rule, why, source keys]
export const rules = [
  ['plate', 'Grow it on a plate before you copy it', 'A plate shows contamination that broth hides. Every copy you bank inherits whatever the first plate carried, so only a clean edge gets copied.', ['labskills']],
  ['early', 'Bank in the first weeks, while the clone is young', 'Fewer transfers sit behind every later grow. Once a clean plate exists, copy it into the vault before anything else.', ['richter2008', 'oysterStorage']],
  ['vault', 'Start every Jar A from the vault, never from the last jar', 'Repeated transfers lowered yield in a tested oyster line. Restarting from the vault keeps every grow the same few steps from the mushroom you cloned.', ['degeneration', 'degenerationReview']],
  ['harvest', 'Judge a culture by its harvest, not its plate', 'A culture can grow normally on a plate and still fruit poorly. Grams per bucket, read against transfer count, is the test you can run at home.', ['degenerationWang']],
  ['pot', 'Respect the pot', `Filtered or loose lids only, never a jar sealed tight. ${R.pot.minutes} minutes and a ${R.pot.release}. An aborted cycle does not count. Nothing living goes in.`, ['ipmanual', 'ipstudy']],
  ['burns', 'Treat hot water, steam and alcohol as the burn risks', 'Heat the pellets in a heat-rated pot, or pour the boiling water over them in a bucket already standing where it will stay: plastic pails are rated well below boiling, so leave that bucket alone until it cools. Pour slowly with mitts on, never carry a full pot of hot water, and let the canner’s pressure fall on its own before you open it. No flame or hot tool near alcohol or the still-air box.', ['cdcAlcohol', 'nchfpVent', 'caryPail', 'caryPail2']],
  ['spores', 'Keep spores out of your lungs and your bedroom', 'Oyster spores are a documented allergen for growers. Keep the bag on, pick before the caps flatten, and never fruit a bucket where you sleep.', ['sporeAllergy']],
  ['suspect', 'If it looks or smells wrong, close it and bin it', 'A suspect plate, jar or bag stays shut. Do not open it indoors or sniff it; bag it and throw it out.', ['labskills']]
];

// The six bench sessions with printable cards (#cards/<id>), and the Fix page's stages (#fix/<id>).
export const sessions = [
  ['pot', 'Pot run'], ['clone', 'Clone day'], ['cleanup', 'Clean-up transfer'],
  ['bank', 'Banking session'], ['grain', 'Grain jars'], ['pack', 'Pack the bucket']
];
export const fixStages = [
  ['plate', 'Plates'], ['jars', 'Jar A and Jar B'], ['vault', 'Vials and slants'],
  ['grain', 'Grain jars'], ['colonizing', 'Bucket, colonizing'], ['fruiting', 'Bucket, fruiting']
];

// Run-sheet offsets in days. Each task starts `days` after the task it follows; a date the
// grower records replaces the estimate and moves everything that depends on it. An optional
// task can be skipped, and is never overdue.
export const schedule = [
  { id: 'arrive', after: null, days: 0, step: 'kit' },
  { id: 'box', after: 'arrive', days: 0, step: 'bench', card: 'pot' },
  { id: 'pot', after: 'box', days: 1, step: 'bench', card: 'pot' },
  { id: 'controls', after: 'pot', days: R.pot.controlDays, step: 'bench' },
  { id: 'pins', after: 'arrive', days: 7, step: 'kit' },
  { id: 'clone', after: 'pins', days: 2, step: 'clone', card: 'clone' },
  { id: 'kitpick', after: 'clone', days: 1, step: 'kit' },
  { id: 'cleanup', after: 'clone', days: 7, step: 'cleanup', card: 'cleanup' },
  { id: 'kitbonus', after: 'kitpick', days: 10, step: 'kit', optional: true },
  { id: 'bank', after: 'cleanup', days: 8, step: 'bank', card: 'bank' },
  { id: 'jarb', after: 'bank', days: 10, step: 'working' },
  { id: 'prove', after: 'bank', days: 14, step: 'prove' },
  { id: 'grain1', after: 'jarb', days: 10, step: 'grain', card: 'grain' },
  { id: 'proved', after: 'prove', days: 14, step: 'prove' },
  { id: 'pack1', after: 'grain1', days: 21, step: 'bucket', card: 'pack' },
  { id: 'pins1', after: 'pack1', days: 14, step: 'harvest' },
  { id: 'pick1', after: 'pins1', days: 5, step: 'harvest' },
  { id: 'grain2', after: 'pack1', days: 7, step: 'grain', card: 'grain' },
  { id: 'pack2', after: 'grain2', days: 21, step: 'bucket', card: 'pack' }
];

// Repeating loops, counted from the last time each was done.
export const loops = [
  { id: 'grain', every: 28, from: 'grain2', step: 'grain' },
  { id: 'jarb', every: 42, from: 'jarb', step: 'working' },
  { id: 'restart', every: 91, from: 'bank', step: 'restart' },
  { id: 'slants', every: 365, from: 'bank', step: 'year' },
  { id: 'rebank', every: 365 * 3, from: 'bank', step: 'year' },
  { id: 'backup', every: R.backupDays, from: 'arrive', step: 'records' }
];

// Agar the route uses, step by step. Counts are plates unless the row says slants.
export const agarUse = [
  { step: 'clone', what: 'Clone day', plates: R.clone.plates, bought: 'Yes: use bought plates', why: 'A plate is the only way to see the clone is clean before you copy it.', year: 'first' },
  { step: 'cleanup', what: 'Clean-up transfer', plates: R.bank.cleanupPlates, bought: 'Bought or your own', why: 'Moves the cleanest edge away from anything that came in on the tissue.', year: 'first' },
  { step: 'bank', what: 'Banking session', slants: R.bank.slants, bought: 'Yes: bought slants', why: 'Vial plugs are cut from the clean-up plate, so the vault itself needs no extra agar.', year: 'first' },
  { step: 'prove', what: 'Prove the vault', plates: R.bank.proofPlates, bought: 'Bought or your own', why: 'One vial plug and one slant scraping, to show the copies revive.', year: 'first' },
  { step: 'restart', what: 'Each Jar A restart', plates: 1, perYear: R.working.restartsPerYear, bought: 'Bought or your own', why: 'Every published revival goes through a plate, and broth hides contamination.', year: 'every' },
  { step: 'year', what: 'Yearly spot check and fresh slants', plates: 1, slants: R.bank.slants, bought: 'Bought slants', why: 'An extra vial checked once a year, and slants renewed before they dry out.', year: 'every' },
  { step: 'working', what: 'Optional: a drop of each new Jar B', plates: 1, perYear: 6, optional: true, bought: 'Bought or your own', why: 'Catches a contaminated Jar B before it costs a load of grain jars. Skip it on the minimum-agar path.', year: 'every' }
];

// The whole first order: bench, bank, broth jars and the first bucket. [catalog id, quantity, note]
// Tier 'now' is bought before clone day; 'later' only if you pour your own plates; 'have' you probably own.
export const firstOrder = [
  ['Still-air box and tools', 'now', [
    ['clear-tote', 1, 'Becomes the shell of the still-air box. Reuse a suitable tote if you have one.'],
    ['sab-covers', 1, 'Two become the elastic cuffs on the arm holes.'],
    ['hole-saw', 1, 'A 4 in saw with its arbor cuts only the compact arm holes. Your Homz layout drills and snips 6 in holes, so skip it unless you want the compact ones.'],
    ['alcohol', 1, 'A 32 oz bottle for the box, gloves, jar and vial tops, and ports. 70% works better than 91% or 99%.'],
    ['gloves', 1, 'Easier to keep clean than skin.'],
    ['scalpels', 1, 'One per session, straight from the wrapper, with no flame.'],
    ['syringes', 1, 'Move culture from Jar A to Jar B and from Jar B to grain.'],
    ['needles', 1, 'Fit the syringes; a needle tip also lifts plugs out of vials.'],
    ['sharps', 1, 'Used blades and needles go straight in.']
  ]],
  ['Plates, slants and the vault', 'now', [
    ['poured-mea', 2, 'Ten bought plates: clone day, the clean-up transfer and proving the vault.'],
    ['slants', 1, 'Three backup slants for the bank and two spares.'],
    ['cryovials', 1, 'A pack of 100: 20 for the vault and plenty for re-banking.'],
    ['parafilm', 1, 'Wraps the seam of each plate and slant.'],
    ['distilled-water', 1, 'For vials, broth and agar. Never bacteriostatic water.']
  ]],
  ['Broth for Jar A and Jar B', 'now', [
    ['lc-lid', 1, 'Six filtered injection-port lids: one for each 16 oz jar and spares, so you can inject and draw without opening a jar.'],
    ['malt', 1, `Light dry malt extract: ${R.broth.maltG} g for each jar, and the agar if you pour your own.`],
    ['stir-plate', 1, 'Optional: stirs the broth, which spreads the mycelium and adds air. A daily swirl works too.']
  ]],
  ['The first bucket', 'now', [
    ['sterile-grain', 1, 'A sterile 3 lb bag with an injection port, so the Pro never handles dense grain.'],
    ['hardwood', 1, 'Plain hardwood pellets for both species. The current bucket recipe gives the amount to weigh out.'],
    ['bucket-2', R.bucketPlan.buckets.length, 'Food-grade 2-gallon pails with lids, one for each bucket in your handbook. Drill pearl oyster and lion’s mane pails with the pattern for each species.'],
    ['step-bit', 1, `One bit for both kinds of pail: ${R.bucketPlan.oyster.holeIn}-inch holes for pearl oyster and ${R.bucketPlan.lion.holeIn}-inch holes for lion’s mane.`],
    ['clear-bag', 1, 'A pack of large clear bags to drape over the bucket.'],
    ['mister', 1, 'For misting under the bag.'],
    ['hygrometer', 1, 'Shows room temperature and humidity at the bucket.'],
    ['n95', 1, 'For harvest days: oyster spores are a known allergen.']
  ]],
  ['Only if you pour your own plates', 'later', [
    ['agar-powder', 1, 'About 11 liters of agar in 8 oz.'],
    ['dishes', 1, 'Empty sterile Petri dishes, used straight from the sleeve.']
  ]],
  ['You probably own these', 'have', [
    ['bttr-kit', 1, 'Your pearl oyster kit, bought December 1 and due December 9: fruit it, then clone a young mushroom from it.'],
    ['', 5, 'Wide-mouth pint (16 oz) Mason jars: two for broth, two for agar, one to hold the vials in the pot.', 'Pint wide-mouth Mason jars'],
    ['', 1, 'A kitchen scale with 1 g steps.', 'Kitchen scale'],
    ['', 1, 'Aluminum foil, an oven mitt, paper towels, a spray bottle, labels, a permanent marker and a small lidded box for the fridge.', 'Kitchen odds and ends'],
    ['', 1, 'Two gallon zipper bags, clear packing tape and four to six wooden chopsticks, cut to 8½ in, to weight the box’s flaps.', 'Flap supplies'],
    ['', 1, 'Your 6-quart Instant Pot Pro, the sterilizer.', '6-quart Instant Pot Pro'],
    ['', 1, `A drill, a ${R.bucketPlan.drainIn}-inch bit for drains, a tray, and a heat-safe container for hydrating pellets.`, 'Bucket tools']
  ]]
];

// Phrases that must only ever be printed from R. The check script searches every other file.
export const guarded = [
  `${R.bank.vials} vials`, `${R.bank.vials} water vials`, `${R.pot.minutes} minutes on High`,
  potWater, `${R.pot.waterMl} mL of water in the pot`, `${R.bucket.pelletsLb} lb of plain hardwood pellets`,
  `${R.bucket.waterLb} lb (${R.bucket.waterGal} gallons) of boiling water`, `inject ${R.syringeDay.grainMl} mL`,
  `${R.broth.waterMl} mL distilled water + ${R.broth.maltG} g`,
  `${R.bucketPlan.oyster.holes} holes of ${R.bucketPlan.oyster.holeIn} inch`, `${R.bucketPlan.lion.holes} holes of ${R.bucketPlan.lion.holeIn} inch`,
  // Old values that disagreed with the route; they must not come back.
  '10–15 vials', '10–15 sterile water vials', '10–20 sealed vials', 'and two slants', 'Jar A (master)', 'Master liquid culture',
  '30 minutes at 15 psi', 'four to seven weeks from injecting', 'mom jar', '225 mL distilled water', '6–8 side holes', '1–1½-inch hole saw'
];

// The decisions behind the values, newest first:
// [date, decision, why, pages it shows on, date it was replaced if a later decision overrides it]
export const decisions = [
  ['2027-01-01', `Use one broth recipe for every jar: ${R.broth.waterMl} mL distilled water + ${R.broth.maltG} g light dry malt extract, for Jar A and Jar B alike. Every page that gives the recipe now gives just this one.`, `You asked what the point of two recipes was, and there wasn’t one. Jar B’s 225 mL and 7 g made the same ${R.broth.maltPercent}% malt broth, cut down from a larger first recipe. ${R.broth.waterMl} mL is still plenty, since a grain jar takes only ${R.syringeDay.grainMl} mL of Jar B. There are still two jars: Jar A is the backup that starts each new Jar B.`, ['grows', 'plan', 'starter-lab', 'cards', 'recipes']],
  ['2027-01-01', 'Link every stage of the Grow planner to the page that explains it. Each lane on the board has a row of its steps, with the one that is next filled in. A drawer opens with the step by step for its stage, then its recipe, bench card, research and Fix a problem, and each picture of its journey links to its own step. The Add forms lead with the same.', 'You asked for every stage to lead to the right step by step, with its recipe or more detail, so that the research gets used. The links carry no instructions of their own: the steps stay on the plan, the bench page and the bucket handbook, and a link lands on the line for that stage. A test follows every one of them.', ['grows', 'plan', 'starter-lab', 'bucket-plan']],
  ['2027-01-01', `Keep 200 mL of water in Jar A and 225 mL in Jar B, and say beside the amounts what each jar is for, that the difference doesn’t matter, and how full a jar should look.`, `You asked what Jar A and Jar B mean, why they need different amounts, and whether that is enough liquid. They don’t need different amounts. Jar B started at 300 mL, as the jar you draw from, and was cut to 225 mL so that a ${R.broth.jarOz} oz jar stays under half full; Jar A was 200 mL from the first. Both are ${R.broth.maltPercent}% malt. Your jars are quarts, where either amount comes to under a quarter of the jar, and that is enough: a grain jar takes only ${R.syringeDay.grainMl} mL of Jar B.`, ['grows', 'starter-lab'], '2027-01-01'],
  ['2027-01-01', `Put this much water under the rack for an Instant Pot Pro run: ${potWater}. The Grow planner’s board gives both sizes, under the broth recipe on its Liquid culture lane and in the row that says drained grain is ready to cook, and the form that records a grain cook has them at the water box. The plan, the pot card and the steps for broth and agar give them too. Fix a problem has a new row for a cracked jar, which reads the cause from the shape of the crack.`, `You wanted less than 1,000 mL in the 8-quart after a jar cracked, and the amount for the 6-quart too, in the app. The Pro’s manual sets the minimums at ${R.pot.big.minWaterMl} mL and ${R.pot.minWaterMl} mL. Both Instant Pot studies ran on 500 mL, the 2018 one in an 8-quart for up to 300 minutes, but neither says how much was left. The extra ${R.pot.big.waterMl - R.pot.big.minWaterMl} mL in the 8-quart is a reserve, a choice rather than a finding. No source turned up that blames the amount of water for a cracked jar: stovetop canners run with 2–3 inches of it.`, ['starter-lab', 'plan', 'cards', 'grows', 'calculators', 'fix']],
  ['2027-01-01', `Put the broth recipe on the Grow planner’s board. The Liquid culture lane lists the distilled water and light dry malt extract for Jar A and Jar B over a link to the steps, and the form that adds a broth jar gives those steps too. A new jar’s drawer opens on its recipe until the broth has had its ${R.broth.clearCheckDays} clear days, and the lane’s dashed row says when to make the broth by. The button beside Menu now opens the planner from every page, in place of Today.`, `You asked for Jar A’s recipe in the planner, and for the planner one tap away. The recipe was already there, but only in a form, on the Recipes tab and low in a jar’s drawer. The amounts are the same: ${R.broth.maltPercent}% malt. The row used to give the day the culture goes in, which left no time to see that the broth stays clear. Today is in the menu, under Grow.`, ['grows', 'today']],
  ['2027-01-01', `Send drained rye on to the pressure cook when its estimated moisture is ${R.grainJar.moistureMin}–${R.grainJar.moistureMax}%. When you record a batch’s drained weight, the Grow planner now says whether it is there, and what to do if it is too dry or too wet. The grain calculator says so too, and keeps your first soak-only batch.`, `You asked whether ${R.grainJar.soakResult.drainedG} g from ${R.grainJar.soakResult.dryG} g of dry rye was enough to move on. It is, at about 47.4% moisture, but the planner only said it was 14.3 g below target. That target is one weighed batch, not a limit. A seller’s guide gives 45–55%, and a 2014 study made spawn at 50 ± 3%, with its rye at 47.9% once cooked. The Mushroom Cultivator puts the best at 49–54%, so your jar is on the dry side of ideal. No trial turned up that compares drier and wetter jars.`, ['grows', 'calculators']],
  ['2026-12-23', `Put the backup at the top of the Grow planner, as one Export button that saves everything you record. On an iPhone it opens the share sheet, where Save to Files is, and the records count as backed up only once the file is saved. The row beside it says when that was and whether anything has changed since, and it turns amber when there has never been a backup, or ${R.backupDays} days after the last one if something has changed. Restore says what the file and this device each hold before it replaces anything, and you can undo it until you change something.`, `You asked for an export of everything, in case the website loses it. Opened from its home-screen icon, the old button only showed the file and still said it was saved, so its dates no longer count. The reminder used to come every 30 days whether or not anything was new. ${R.backupDays} days is a choice, not a finding: it puts at most about a week of records at risk.`, ['grows', 'records', 'today']],
  ['2026-12-23', 'Let every container in the Grow planner carry the words you wrote on it. Each dish, jar, vial, slant, bag and bucket has a box for its label, in the form that adds it and in its drawer, and what you type shows on its picture word for word. The planner’s own tag (PL1, W07) goes beside it in lists and messages, and stands in for it while the box is blank. A new batch can also say which one dish or jar it came from.', 'You asked to put down exactly what you wrote on each plate, jar and vial, so you can tell them apart when tracking them. A label is only a name: no date or window is read from it.', ['grows', 'bank-log']],
  ['2026-12-22', `Drill the pails with one step bit, ¼ to 1⅜ in, instead of a ${R.bucketPlan.oyster.holeIn} in bit and a ${R.bucketPlan.lion.holeIn} in hole saw. Buy ZELCAN’s from Amazon.`, 'You asked about the cheaper bit, since you don’t need it right away. It has the same ten sizes as NEIKO’s 10194A and was $8.99 delivered against $11.69. Its delivery was three days later, and the pails aren’t drilled for weeks. NEIKO’s is the one to get if you need a bit sooner.', ['purchase', 'bucket-plan']],
  ['2026-12-22', `Rebuild My grows as the Grow planner, at the same address. Its six lanes follow the culture: the vault, petri dishes, liquid culture, grain spawn, buckets and bags, and fruiting. Every container is drawn under its own label, from PL1 on a dish to W01–W${R.bank.vials} in the vault, and a control jar stays plain. A tile gives the days since it was cloned, inoculated or mixed, and the date of its next step on a bar. Tapping it opens one drawer with the step to record, its stages, timeline, labels, harvest and recipe. ＋ adds anything by its picture, on the day it started, and a calendar, the ratios with the amounts worked out and a history sit beside the board. What you record there is done on Today’s run sheet too, on the same day. Grain gets a date to shake it, ${R.grain.shakeDays[0]}–${R.grain.shakeDays[1]} days after inoculating.`, 'You asked for a visual planner like your microgreens one: every labeled container and its state, when dishes are ready, when grain was inoculated and when to mix it, how long a bag or bucket has been going, the ratios and recipes, and the fruiting stage, simple enough to use. The first board held most of this, but as cards of text that ran to about 13 phone screens. Every window is still the route’s own. The shake date is the one new figure: Fungi Academy sees white spreading a week or two after inoculating and shakes once, and GroCycle shakes at about a third white, so what the grain looks like decides.', ['grows', 'today', 'plan', 'cards', 'bank-log', 'bucket-plan']],
  ['2026-12-22', `Drill the pails with one step bit, ¼ to 1⅜ in, instead of a ${R.bucketPlan.oyster.holeIn} in bit and a ${R.bucketPlan.lion.holeIn} in hole saw. Buy NEIKO’s 10194A from Amazon.`, 'You asked what to buy for the two hole sizes, and one bit has both. It was $11.69 delivered, $8.30 less than Harbor Freight’s two-bit set, the cheapest well-rated one found in a store, and more people have rated it than any other step bit checked. ZELCAN’s bit has the same sizes for $2.70 less and would also do.', ['purchase', 'bucket-plan'], '2026-12-22'],
  ['2026-12-20', 'Make the fruiting chamber a 48 × 18 in wire rack of its own, covered top to bottom: two pails to a shelf on two shelves, the top shelf as the roof and a plastic floor under it, kept apart from the microgreen rack. Cover it with the 4 mil sheeting or a zip cover made for 48 × 18 × 72 in racks; North Spore’s BoomRoom II is the ready-made fallback.', 'You asked which setup works best, since covering a whole shelf unit is the more common way. It is: one cover around the whole rack seals at its roof and floor, where plastic wrapped between open wire shelves can’t, and the drips stay in. Your microgreen rack is a TRINITY 48 × 18 × 72 in, the right kind and size, but the chamber lets out damp air and spores, and Penn State notes damping-off in microgreen trays is favored by warm, humid conditions. A 48 in shelf takes two pails with room for their clusters, where the BoomRoom II takes one to a shelf, with its shelves 12½ in apart and 20 lb each. No trial compares the two ways.', ['fruiting-chamber', 'purchase']],
  ['2026-12-20', `Fruit the pails in a shelf chamber next: a wire shelf wrapped in clear plastic, with the pails uncovered on trays, a humidifier that a plug-in controller switches on at ${R.chamber.rhOn}% and off at ${R.chamber.rhOff}%, a small exhaust fan that runs ${R.chamber.fanOnMin} minute and rests ${R.chamber.fanOffMin}, and a light on ${R.chamber.lightHours} hours a day. The loose bags and misting stay until it runs.`, 'You asked for a sealed, humidified shelf to improve fruiting. Misting by hand swings the humidity and wets the caps, and a bag holds stale air. A controller holds the humidity for all four pails day and night, and a timed fan clears the CO₂. The settings follow North Spore’s and GroCycle’s tent guides, INKBIRD’s manual and Cornell Small Farms’ fruiting-room rules; none has been tried on your pails, and the room each cluster needs is a planning figure.', ['fruiting-chamber', 'bucket-plan', 'purchase']],
  ['2026-12-18','Build the still-air box from your Homz 112 qt tote standing upside down straight on the table without its lid, with two 6 in arm holes in one long wall, 12 in apart on center and 5 in up, so each runs from 2 to 8 in. Cut them by drilling a ring of ¼ in holes just inside each line and snipping between them. Each gets an elastic cuff and a 9 in wide flap weighted with chopsticks, taped at 9½ in and hanging to 1 in.', 'You prefer 6 in holes, 12 in apart with 2 in of wall below them. With the holes that low, a flap can hang only about 1 in below its hole and still clear the lip, so the flaps stop at 1 in instead of 1½ in. Your drill and shears cut the holes with no hole saw: each snip cuts only a thin sliver, so the wall isn’t strained. The study’s ports were 11 cm (4⅓ in); the bigger holes close with the same cuffs and flaps, but that size wasn’t tested.', ['still-air-box', 'cards', 'today', 'purchase', 'starter-lab']],
  ['2026-12-17', 'Build the still-air box from your Homz 112 qt tote, standing upside down straight on the table without its lid: two 5 in arm holes in one long wall, 13 in apart on center and 5½ in up from the table, each with an elastic cuff and an 8 × 8 in flap weighted with chopsticks, taped at 9½ in.', 'Your Homz sits steadier straight on the table than on its lid, and a box that rocks tugs at the cuffs and pushes air through the holes. The study’s box stood on its lid; a clean table does the same job if you wipe and spray it like the rest of the box. Your photos of the tote show both long walls plain down to a thin lip, so the flaps stop at 1½ in, clear of it, and the label in the middle of one long wall comes off first.', ['still-air-box', 'cards'], '2026-12-18'],
  ['2026-12-09', 'Put pictures on My grows. Every card shows what the batch is at the stage you last recorded: its jar, plates, pail or kit drawn empty, in prep, growing, ready or fruiting, with a track under it of the steps it goes through. Each lane has its icon, a vault entry shows its vials or slants as a row of tubes with the used ones empty, and each card’s fold opens on its stages in pictures, the one it’s at ringed.', 'You asked for icons and illustrations to help see where each batch stands. A picture changes only when you record the next stage, so it shows where you have the batch, not a measurement of how far it has really grown, and the fold says so under its pictures. The card’s words say the same as its picture, so a screen reader skips the pictures.', ['grows'], '2026-12-22'],
  ['2026-12-08', `Give lion’s mane its own rows in My grows. Its kit waits in Not started after the pearl oyster buckets, and once you start it, its clone and clean-up plates, its Jar A and Jar B, its vault and, when a later Jar A needs one, its restart plate follow, each named with its code (${R.second.code} Jar A). Each culture’s rows count only its own batches and bank entries, and a move draws only on its own culture’s kit, plates and jars. Starting its kit leaves the run sheet’s clock alone, and the kit shows no pin or harvest windows; its care on Today follows the plan’s lion’s mane step. A strain you type with any apostrophe, case or spacing counts as the same culture and is saved in the route’s spelling.`, 'You asked for lion’s mane’s own rows after the board shipped with pearl oyster’s only. The run sheet and the kit booklet’s windows are the oyster kit’s, so the lion’s mane kit takes neither. Its plates, jars and vault use the oyster’s numbers, as the plan says to bank and prove it exactly as for the oyster.', ['grows', 'today', 'plan', 'bank-log']],
  ['2026-12-08', `Make My grows a board. Every batch is a card in the lane for where it stands (Not started, Prep, Growing, Ready, Fruiting) and moves to the next with one tap, and the vault has a lane of its own. The clone and clean-up plates, Jar A and Jar B, and each bucket’s grain jars have cards like the buckets, each with its prep as a checklist, what to expect and when it’s ready. A move that clones, inoculates, packs or banks records what it was made from, with its strain and P number, and packing a bucket uses up the grain jars made for it. A card’s face shows what it is, what it came from, where it stands and its next move, with its prep while in prep and its harvest log while it fruits; the rest waits in one fold. When a jar is due for replacing its row comes back, and beside a later Jar A a restart plate’s row, whose start logs its vault vial in the bank log.`, 'You wanted each bucket to move from section to section like microgreens, grain jars of their own, the prep shown, and the culture bank, liquid culture and inoculation tracked through their stages to ready. Every window is one of the route’s own numbers: the days broth sits clear, the days it grows, the months between a fresh Jar A or Jar B, the run sheet’s days from clone day to the clean-up transfer and banking, the weeks a vault plug may take to revive, and the grain’s weeks.', ['grows', 'today', 'bank-log', 'plan', 'cards', 'bucket-plan', 'trials'], '2026-12-22'],
  ['2026-12-08', `Drill each pearl oyster pail with ${R.bucketPlan.oyster.holes} holes of ${R.bucketPlan.oyster.holeIn} inch in two staggered rows of four, about ${R.bucketPlan.oyster.rowsIn.join(' and ')} inches above the base, and each lion’s mane pail with ${R.bucketPlan.lion.holes} holes of ${R.bucketPlan.lion.holeIn} inch on opposite sides, about ${R.bucketPlan.lion.atIn} inches up. The handbook’s holes section adds a layout to scale, counts for other bucket sizes, a verdict for every species and the evidence.`, `You asked for the best hole size, number and placement for each species, backed by research. The one bucket trial of hole size and number found a middle size and a middle count beat both ends. Published guides center on ${R.bucketPlan.oyster.holeIn}-inch holes 4–6 inches apart and warn that bigger holes dry the substrate. North Spore and Field & Forest cut 1-inch openings in their lion’s mane blocks, and Folk Fungi’s guide for a 2-gallon bucket of pellets cuts two holes of 1–2 inches on opposite sides. Your batch should pack only ${R.bucketPlan.wall.fillLowIn} to ${R.bucketPlan.wall.fillHighIn} inches deep in a ${R.bucketPlan.wall.tallIn}-inch pail, so the upper oyster row and the lion’s mane holes both sit about ${R.bucketPlan.lion.atIn} inches up, to keep at least ${R.bucketPlan.wall.coverIn} inches of packed mix above them. No trial has used a ${R.bucketPlan.gallons}-gallon bucket or compared lion’s mane hole patterns, so the spare pails can.`, ['bucket-plan', 'mushroom-tiers', 'plan', 'cards', 'purchase', 'trials', 'fix']],
  ['2026-12-08', `Make My grows a grow planner. Each batch’s card says what comes next and when, with one button for its next stage that saves today’s date and can be undone the same day. A bucket’s weigh-out sheet sets your handbook’s grams beside the grams you weigh, and every card lists the windows and gram targets to expect beside what you recorded. The kit and the four buckets (${R.bucketPlan.buckets.join(', ')}) wait there as cards you start with one tap, and a bucket comes back for its next round once its batch is finished or lost. Each harvest keeps its flush number.`, 'You wanted a planner with what to expect and the gram weight of everything. It asks only for weights and dates, which your scale and calendar give you. The windows and targets are your handbook’s and the kit booklet’s planning figures, saved with a batch when you start it, so a later change to the handbook leaves a running batch alone.', ['grows', 'today', 'bucket-plan', 'plan', 'cards']],
  ['2026-12-08', 'Size the rye by the bucket: about 217 g dry in one quart jar for a pearl oyster bucket and about 290 g in two jars for a lion’s mane bucket, with one more jar for the control. Size a bucket and the grain calculator now open on your handbook’s recipe and the plan’s soak and simmer, and the grain stage of Fix a problem is about your jars.', 'You wanted the grain spawn and rye numbers ready to use, and the calculators still described the first plan’s 5-gallon bucket and bought grain bag. The rye is the least that hydrates to each bucket’s spawn at the calculator’s target, Fungaia’s weighed batch, so it leaves nothing to spare. The 200–250 g a quart jar takes comes from two sellers’ guides, Out-Grow and Magic Mycology, not from a test.', ['calculators', 'plan', 'cards', 'bucket-plan', 'fix']],
  ['2026-12-07', 'Buy the four 5-gallon buckets as Walmart’s United Solutions four-pack, sold as food grade, each with United Solutions’ lid with a food-grade gasket from Lowe’s: two for the rye, one for the wheat berries and one for the pellets, mixing and soaks.', 'You want the stored grain sealed. The gasketed lid is from the buckets’ maker, at $3.48, and the four-pack is $3.97 a bucket, 13¢ more than Menards’ bucket, and ships free in one Walmart order with the 2-gallon pails. Lowe’s lists the lid for its own United Solutions buckets, so one gets test-fitted first.', ['purchase']],
  ['2026-12-07', 'Buy six 2-gallon pails, four for the handbook and two spares: Walmart’s United Solutions pail in two-packs, with the snap-on lid Lowe’s sells for the same pail.', 'Walmart’s listing makes no food-grade claim, but a buyer’s photo shows the pail’s own Food Grade, BPA Free label, and Lowe’s sells the same-size United Solutions pail as food grade, with this lid as its fit. Six cost $35.28 with lids, $8.28 less than Lowe’s own pails. The pails are drilled with holes, so a gasket would seal nothing.', ['purchase', 'bucket-plan']],
  ['2026-12-07', 'Heat-treat the pellets in the pot or, if you’d rather, in the undrilled 5-gallon bucket: boiling water poured over them, then probed and logged like the pot’s hold.', 'Growers often pour boiling water over pellets in a bucket, and you plan to. The probe measures the hold either way, and the mix cools and takes its spawn in the same bucket. Plastic pails are rated well below boiling, so the bucket is set down before the pour and left until it cools, and it can’t be rewarmed if the hold drops early.', ['bucket-plan', 'plan']],
  ['2026-12-07', 'Keep four 5-gallon buckets, each with a lid, all from Menards: two for the 50 lb of rye, one for the 25 lb bag of wheat berries and one undrilled for mixing.', 'You’ll store 25 lb of wheat berries too, and you want buckets sold as food safe, with lids, from a store you trust. An eBay four-pack with Menards lids would cost $1.62 less but makes no food-grade claim.', ['purchase'], '2026-12-07'],
  ['2026-12-07', 'Buy the four 2-gallon fruiting buckets at Lowe’s: United Solutions’ food-grade pail and the lid Lowe’s lists for it.', 'Menards’ own 2-gallon bucket isn’t sold as food safe, and its store had one. Four from Lowe’s with lids cost about $10 less than Amazon’s food-grade six-pack delivered, and Lowe’s had them in stock for pickup.', ['purchase', 'bucket-plan'], '2026-12-07'],
  ['2026-12-07', 'Show each item’s best value overall, from Amazon or any other store, in its own column ahead of Amazon’s best value and cheapest.', 'You wanted the single best buy for each item at a glance, wherever it is sold. It is the pick the lists buy, and an Amazon column that holds the same listing points to it.', ['purchase']],
  ['2026-12-06', 'Pick up the three 5-gallon buckets and their lids at Menards in Tinley Park, with the pellets: Century Container’s 90 mil food-safe pail at $3.84 and a $2.48 snap-on lid.', 'You found that neither Amazon bucket listing is Prime, so delivery adds to each. Menards had the bucket and lid in stock, at $6.32 a bucket with its lid, against $7.96 at Home Depot, $10.96 at Lowe’s and $11.66 or more a bucket for Amazon’s three-packs delivered.', ['purchase'], '2026-12-07'],
  ['2026-12-06', 'Buy the 5-gallon buckets at Home Depot with its $1.98 orange lids.', 'Leaktite says any 5-gallon lid fits its food-grade bucket, which makes about $8 a bucket with a lid, against about $11.66 for Amazon’s cheapest three-pack once its delivery is added.', ['purchase'], '2026-12-06'],
  ['2026-12-06', 'Buy Azure’s 50 lb bag of rye and keep it in two lidded 5-gallon buckets, 25 lb each, so the 5-gallon buckets come to three with the undrilled one.', 'The 50 lb bag costs less a pound than 25 lb. Azure’s label puts this rye at about 5.9 lb a gallon, so 25 lb fills about 4.2 gallons of a bucket.', ['purchase']],
  ['2026-12-05', `Make grain in quart jars in your 15 psi canner, ${R.grainJar.cannerMinutes} minutes a load with one jar left uninoculated as a control, instead of buying a sterile grain bag. The Plan page, its bench cards and the run sheet now follow your bucket handbook: the pellets held hot in a pot, each species’ holes and spawn, and fruiting at ${R.bucketPlan.fruitF} °F to start.`, 'You have the canner and quart jars, and the Instant Pot Pro doesn’t reach 15 psi, so grain gets the standard cook. The grain bag, the drilled 5-gallon bucket and the boiling water poured into it were left over from the first plan.', ['plan', 'cards', 'today']],
  ['2026-12-05', `Run the buckets from your handbook: four ${R.bucketPlan.gallons}-gallon buckets (${R.bucketPlan.buckets.join(', ')}), two per species, with an undrilled ${R.bucketPlan.prepGallons}-gallon bucket for mixing and soaks. Heat-treat the pellets in a heat-rated pot and hold the core at ${R.bucketPlan.holdF} °F for about ${R.bucketPlan.holdHours} hours, measured. Start the second pair ${R.bucketPlan.staggerWeeks} weeks after the first.`, 'Two buckets of each species repeat every result and spread the harvests for meals. A measured hold can be repeated and compared. Boiling water poured into a plastic bucket can’t, and the bucket may not be rated for it. The large holes, heat-treated pellets and tape-free cover still haven’t been tested together, especially for lion’s mane.', ['bucket-plan']],
  ['2026-12-05', 'Mark what you already have and what you aren’t buying on the shopping list, brighten what you still need, and open Your list on the 15 psi canner version.', 'You have a pressure canner, quart jars, ready-poured plates and much of the bench, and you’re making the lids, broth and grain jars yourself, so the totals count only what is left to buy.', ['purchase']],
  ['2026-12-04', `Start pearl oyster and lion’s mane in reusable ${R.bucketPlan.gallons}-gallon buckets, with plain hardwood pellets and a loose, washable clear bag. Leave the side holes untaped.`, 'Use one wood-and-water recipe and the same reusable equipment for both. Give lion’s mane its own hole pattern and more spawn. Its bucket is a first-run trial, with a sterile supplemented bag available as a fallback.', ['bucket-plan', 'plan', 'recipes']],
  ['2026-12-04', 'Buy from Amazon unless something else costs less once shipping and fees are counted, and show Amazon’s best value and cheapest listing for every item.', 'One preferred shop keeps orders simple. A nearby store still wins at its shelf price, and a few other shops win when one parcel of their picks comes out ahead.', ['purchase']],
  ['2026-12-04', 'Home grain jars start with whole organic rye from Azure Standard; switch to dehulled millet if control jars keep failing.', 'The rye costs much less per pound, even with Azure’s fee and pickup shipping, but it isn’t sold as low in endospores, so the control jar decides.', ['purchase']],
  ['2026-12-04', 'Build the still-air box from a rigid clear tote with an elastic cuff and a weighted outer flap on each arm hole. Buy a box only if it must fold flat, and add the same flaps to it.', 'The one controlled test of still-air box designs (Kosel and Ropret, 2021) found that cuffs plus weighted flaps, with the inside sprayed with 70% ethanol, held airborne microbes as low as a sealed glovebox, while cuffs alone measured no better than open holes. No bought box or tent has been tested.', ['still-air-box', 'starter-lab', 'purchase', 'cards']],
  ['2026-12-02', `Start from a ${'Back to the Roots'} oyster kit: fruit it, clone a young pearl oyster onto agar, and bank the clone. Do the same with ${'lion’s mane'} from a kit bought on sale.`, 'Fruiting a kit teaches the fruiting half first, and a clone of a healthy mushroom gives a culture for the price of the kit. Pearl oyster is the same species as blue oyster, so the vault, the working line and the bucket stay as they were. The Harbor Blue syringe stays the fallback if a clone fails or a named strain is wanted.', ['plan', 'today', 'kits', 'cards']],
  ['2026-12-02', 'Start lion’s mane on a sterile, supplemented bag.', 'Suppliers use sterilized, supplemented sawdust. A bought sterile bag remains the fallback for dense supplemented blocks.', ['plan', 'mushroom-tiers'], '2026-12-04'],
  ['2026-12-01', `Add ${R.second.name.toLowerCase()} as a second culture, bought as a Myco Labs syringe beside the first order. Blue oyster stays ‘${R.strain.short}’ from ${R.strain.seller}.`, 'Lion’s mane is a different family with a different texture, banks in the fridge, and fruits in the same cool room. Myco Labs had it in stock at $12.50 with about $6 shipping, while North Spore’s named lion’s mane strain was out of stock. Harbor Blue stays the parent: it is a named strain you can buy again, and North Spore replaces a bad culture within 30 days, long enough to read the first plates.', ['purchase', 'mushroom-tiers'], '2026-12-02'],
  ['2026-12-01', 'Every new Jar A starts from a vault vial: vial, then a plate, then Jar A.', 'Keeps every working culture the same distance from the original culture. Slants are a second kind of backup, refreshed yearly, not the restart route.', ['plan', 'bank-log', 'culture-bank']],
  ['2026-12-01', `Bank ${R.bank.vials} water vials and ${R.bank.slants} slants, ${R.bank.reserve} vials held back for re-banking.`, `About ${R.bank.vialsPerYear} vials a year (four restarts and a spot check) lasts past the ${R.bank.renewYears}-year re-bank, and the cryovial pack holds 100.`, ['plan', 'bank-log', 'starter-lab']],
  ['2026-12-01', 'The 150-minute Instant Pot cycle is the routine, with a control plate, jar and vial in every run.', 'It killed spore indicators in two other Instant Pot models. No study has tested the Pro, so each run checks itself.', ['plan', 'starter-lab', 'cards']],
  ['2026-12-01', 'Broth is 3% light malt: 6 g in 200 mL for Jar A, 7 g in 225 mL for Jar B, each jar under half full.', 'One recipe everywhere. North Spore’s 2% malt with yeast also works; no study ranks the two.', ['plan', 'starter-lab', 'learn'], '2027-01-01'],
  ['2026-12-01', `Syringe day splits the syringe: a drop on ${R.syringeDay.plates} bought plates, ${R.syringeDay.jarAMl} mL into Jar A, ${R.syringeDay.grainMl} mL into the grain bag, the rest kept cold.`, 'Plates check purity, the grain bag starts the first harvest, and the reserve covers a failed vault proof.', ['plan', 'cards'], '2026-12-02'],
  ['2026-12-01', 'Names: the vault is the water vials, backup slants are the slants, Jar A is the parent jar and Jar B the working jar.', '“Master” had meant three different things on different pages.', ['plan', 'culture-bank', 'starter-lab', 'learn']],
  ['2026-12-01', `Fruit at room temperature (${R.fruitF.room} °F); cooler is better for this strain.`, `The seller says Harbor Blue fruits best cool. Field & Forest lists its blue oyster at ${R.fruitF.seller} °F; a 2019 review puts the species optimum at ${R.fruitF.review} °F.`, ['plan', 'grow-methods']],
  ['2026-12-01', 'Fruit in a drilled 5-gallon bucket under a loose clear bag.', 'Buckets matched bags for yield with less contamination in one trial, and there are no bags to throw away.', ['plan', 'grow-methods'], '2026-12-04'],
  ['2026-12-01', 'Buy North Spore ‘Harbor Blue’ (NSPO1) as a liquid culture syringe.', 'A named strain sold as a syringe and a plate, so it can be bought again, and it banks in the fridge.', ['plan', 'grow-methods'], '2026-12-02']
];
