// The plan: the whole route on one clock, counted from the day the kit arrives.
// Each step carries its numbers (from route.js), what done looks like, what to do if it isn't,
// the rules that apply, and an evidence label with its limits.
import { R, potWater, rules, schedule } from './route.js';
import { icons, plateToVault, ladder, year, heat, bucket, gantt } from './plan-art.js';
import { orderList, orderTotal, money, price, catalog } from './cart.js';
import { cultureSellers } from './purchase-catalog.js';
import { sourcesLine } from './ui.js';
import { link } from './tools.js';
import { testedCounts, templateById } from './trials.js';
import { fixRows } from './fix.js';
import { grams } from './journal.js';
import { dryGrainFor, quartJarsFor, recommendedGrainFor } from './calc.js';
import { jarsInWords } from './bucket-plan.js';
import { variantById, defaultVariant } from './shopping-lists.js';

// Which Fix stage each step's problems live in.
const fixStageOf = { kit: 'fruiting', clone: 'plate', lion: 'plate', bench: 'plate', syringe: 'plate', cleanup: 'plate', bank: 'vault', prove: 'vault', working: 'jars', restart: 'vault', grain: 'grain', food: 'colonizing', bucket: 'colonizing', harvest: 'fruiting', next: 'fruiting', year: 'vault' };

// Day of each run-sheet task, counting the arrival as day 1.
const day = {};
for (const task of schedule) day[task.id] = task.after ? day[task.after] + task.days : 1;

// The buckets, grain jars and spawn come from your bucket handbook (R.bucketPlan) and R.grainJar.
// Spawn is a share of the hydrated wood before spawn, as the handbook defines it.
const S = R.bucketPlan, G = R.grainJar;
const { oyster, lion } = S;
const spawnG = species => (S.pelletsG + S.waterG) * species.spawnPercent / 100;
// The quart jars a bucket's dry rye takes, not counting the control.
const ryeJars = species => quartJarsFor(recommendedGrainFor(spawnG(species)));
const oysterIds = S.buckets.filter(id => id.startsWith('O')), lionIds = S.buckets.filter(id => id.startsWith('L'));
const oysterName = R.parent.name.toLowerCase(), lionName = R.second.name.toLowerCase();
// What a bucket costs after the first order, from the shopping list's version you use.
const [bucketCents, bucketWords] = variantById.get(defaultVariant).perBucket;

// The second culture comes from a kit too; the syringe sellers are the fallback.
function secondCultureOrder() {
  const kit = catalog.get(R.second.kitId);
  return `Your second culture, ${R.second.name.toLowerCase()}, also comes from a kit: wait for a sale on a ${kit[4]} kit (${money(kit[3])} listed), fruit it, then clone it. A ${money(price(R.second.catalogId))} syringe is the fallback. <a href="#plan/lion">Lion’s mane in the plan</a> · <a href="#purchase/cultures">Where to buy the cultures</a>`;
}

const labels = {
  supported: ['Supported', 'Studies test this step’s method and key numbers directly.'],
  partly: ['Partly supported', 'Studies cover part of the step; a setting or step is still untested.'],
  guidance: ['Guidance', 'Supplier, extension or experienced-grower instructions, not a controlled test.'],
  product: ['Product record', 'Prices and specifications from listings.'],
  practical: ['Practical choice', 'A planning or record-keeping tool built from the steps.']
};
const pill = key => `<span class="ev ev-${key}">${labels[key][0]}</span>`;
const ruleById = Object.fromEntries(rules.map(rule => [rule[0], rule]));

const terms = [
  ['mushrooms', 'Tissue clone', `A piece of clean tissue from inside a young mushroom, grown out on agar. It is the same strain as the mushroom it came from: your ${R.parent.name.toLowerCase()} kit’s.`],
  ['syringe', 'Liquid culture syringe', `Living mycelium in sugary broth: how sellers ship a named strain, such as ${R.strain.name}. Your fallback if a clone fails.`],
  ['plate', 'Agar plate', 'A dish of jelly food. The culture grows out as a white circle; mold or bacteria show up as a different color or texture, so a plate is how you check it’s clean.'],
  ['vial', 'The vault', `${R.bank.vials} screw-cap tubes of sterile distilled water, each holding a few tiny squares of agar with mycelium on them. In the fridge they nearly stop growing and keep for years.`],
  ['slant', 'Backup slants', 'Small tubes of agar set at an angle with the culture growing on them. A second kind of backup that lasts about 6–12 months in the fridge.'],
  ['jar', 'Jar A and Jar B', 'Mycelium growing in malt broth, in jars with a needle port. Jar A, the parent jar, only starts Jar B. Jar B, the working jar, feeds the grain jars.'],
  ['grain', 'Grain spawn', 'Sterile grain the mycelium has grown all the way through: the starter you mix into the bulk food.'],
  ['bucket', 'Substrate', 'The bulk food the mushrooms fruit from: plain hardwood fuel pellets, packed into a bucket with holes.'],
  ['pot', 'Sterilize or pasteurize', 'Sterilizing kills everything and needs the pressure cooker. Pasteurizing only knocks the competition down, which is enough for fast-growing oysters.']
];

const pasteurizeOptions = [
  ['Pellets held hot', 'Your handbook', `Water just off the boil over plain pellets in a heat-rated pot, ${grams(S.waterG)} to ${grams(S.pelletsG)}, the core held at ${S.holdF} °F for about ${S.holdHours} hours, then cooled covered overnight.`, 'Nothing to drain, easy to weigh, and a measured hold you can repeat and compare.', 'Needs a probe thermometer. It adapts a straw benchmark; no controlled study has tested it on pellets.', ['cornellMethods', 'ffOysterDiy']],
  ['Straw in a hot-water bath', 'UF/IFAS', 'Soak chopped straw, drain, hold at 165 °F for 1–2 hours, drain again.', 'The classic, documented home method.', 'Needs a big pot and a thermometer. Hot-water soaking cut yield by at least 20% in one study.', ['strawhtml', 'hotWaterStraw']],
  ['Straw in a lime soak', 'Cornell, SARE', 'Soak straw overnight in hydrated-lime water at pH 10–11, then drain.', 'No heat, and the best yield of four straw treatments on one farm.', 'Lime is caustic: gloves, eye protection, pH strips.', ['limeStraw', 'substrate']],
  ['Wood chips, hot soak', 'UW–Madison', 'Hot tap water plus 2 gallons of boiling water over 5–6 lb of chips, 12–24 hours, then drained.', 'The extension’s own bucket recipe.', 'More to soak and drain than pellets.', ['bucket']]
];

// The steps. when: the day label on the one clock. A line of todo written [id, words] can be linked to by itself, as
// #plan/<step>-<id>; the grow planner does (planner-guides.js).
const steps = [
  { id: 'order', icon: 'box', when: 'Before day 1', title: 'Place the first order',
    what: `Your ${R.parent.name.toLowerCase()} kit is already bought. One more order covers the bench, the vault, the broth jars and the first bucket.`,
    todo: () => [
      `Your ${R.parent.kitName} (${money(price(R.parent.kitId))}) was bought December 1 and arrives December 9. It is the start of everything else.`,
      `Order everything on the list in one go: ${money(orderTotal(['now']).cents)} for ${orderTotal(['now']).count} products before shipping and tax. Have it before clone day, about day ${day.clone}. Agar powder and empty dishes (${money(orderTotal(['later']).cents)}) wait until you pour your own plates.`,
      secondCultureOrder(),
      `If a clone fails or you want a named strain, a ${money(price(R.strain.catalogId))} syringe of ${R.strain.name} starts the same plan. <a href="#plan/syringe">Starting from a syringe</a>`,
      `You’re making grain in quart jars in your canner, so leave out the sterile grain bag. <a href="#purchase">Your shopping list</a> counts only what you still need. After the first order, each bucket costs about ${money(bucketCents)} (${bucketWords}, with the pellets).`],
    extra: () => `<details class="plan-order"><summary>The whole first order, ${money(orderTotal(['now']).cents)}</summary>${orderList({ id: 'plan-order-list' })}</details>`,
    done: 'Everything on the list is in the house before clone day.', ifNot: ['#purchase', 'Shopping list'],
    ev: ['product', 'Prices come from the shopping list, each with the date it was checked.', 'Prices and stock change; check them again at checkout.', ['harborBlue', 'nsReplacement', 'mycoLabsFaq']] },
  { id: 'kit', icon: 'mushrooms', when: `Days 1–${day.kitpick}`, title: 'Fruit the kit',
    what: `The ${R.parent.kitName} teaches the fruiting half while the bench gets ready, and its first young mushroom becomes your culture.`,
    todo: () => [
      ['open', `Day 1: take off the box’s perforated panel, cut an X in the bag, lift the flaps and scratch the white surface lightly with a fork. Soak the bag face down for ${R.kit.soakHours} hours.`],
      ['mist', `Back in its box in indirect light, away from where you sleep. Mist under the flaps twice a day, ${R.kit.sprays} sprays each time.`],
      ['pins', `Pins appear ${R.kit.pinWeek} after the soak. Leave the firmest young cluster for clone day, about day ${day.clone}, before its caps flatten.`],
      ['pick', `Harvest the rest by twisting clusters off at the base when the caps are ${R.kit.capIn} inches across. Weigh them and log the pick in the grow planner.`],
      ['again', 'Then repeat the set-up on the other side of the bag for a bonus crop.'],
      'Cooler air gives darker, slower mushrooms and warmer air lighter, faster ones; a cabinet with no air gives long, thin stems.'],
    done: 'Pins in about a week and a first crop in about ten days.', ifNot: ['#fix/fruiting', 'No pins, dry caps, long stems'],
    ev: ['guidance', 'The kit’s booklet: soak, mist twice a day, pins in about a week, harvest at 1–2 inch caps. The effects of light, air and temperature match the oyster literature.', 'Kit timings vary with the room. Buyers report some kits arriving dry or already pinning inside the bag.', ['roots', 'pleurotusFactors', 'co2Shape', 'sporeAllergy']],
    rules: ['spores', 'suspect'], more: ['#kits', 'Kits'] },
  { id: 'bench', icon: 'box', when: `Days 1–${day.controls}`, title: 'Set up the bench',
    what: 'A still-air box is a clear tote with two covered arm holes: still air means fewer floating spores land on your plates. The Instant Pot is the sterilizer.',
    todo: () => [
      'Day 1: build the covered still-air box from your Homz tote (<a href="#still-air-box/build">step by step</a> or <a href="#cards/sab">the printable card</a>), then clean it and spray the inside with 70% alcohol.',
      `Day 2: one pot run. Rack in, then the water: ${potWater}. Load two pint jars of agar, the Jar A and Jar B broth, ${R.bank.vials} vials and foil-wrapped tools, with filtered or loose lids. ${R.pot.setting} for ${R.pot.minutes} minutes, Keep Warm ${R.pot.keepWarm}, then a ${R.pot.release}.`,
      `Pour the agar into plates inside the box. Then leave everything closed: plates and broth ${R.pot.controlDays} days, vials ${R.pot.vialControlDays}. Anything that grows or clouds goes in the bin and the run is repeated.`,
      'The bought plates are for clone day. Your own plates are for later transfers once a batch stays clean.',
      'In the grow planner, tap ＋ under Liquid culture and add Jar A, then Jar B, as “Broth made”: each waits there with its clear-broth check until you inoculate it.'],
    done: 'Plates bare, broth clear and vials clear after the wait.', ifNot: ['#fix/plate', 'Growth on a blank plate'],
    ev: ['partly', `Two studies found ${R.pot.minutes} minutes killed heat-resistant spore indicators in an Instant Pot DUO80 (2018) and an Ultra 60 (2025). The covered ports follow Kosel and Ropret’s laboratory design.`, 'The pot run carries its own control because the Pro and this load are untested. The SAB study measured airborne contamination in a laboratory. This home build and its retail parts have no direct comparison with a commercial box.', ['ipstudy', 'ipagar', 'nchfpVent', 'sabStudy', 'sabBuild', 'sabUse', 'cdcAlcohol']],
    rules: ['pot', 'burns'], card: 'pot', trial: 'pot', more: ['#starter-lab', 'Bench and methods'] },
  { id: 'clone', icon: 'plate', when: `About day ${day.clone}`, title: 'Clone day',
    what: 'A piece of clean tissue from inside a young mushroom grows on agar into the same strain. The plate shows whether it came across clean before you copy it.',
    todo: () => [
      'Pick a young, firm mushroom from the kit, before its cap flattens and drops spores, and clone it the same day.',
      'In the still-air box, wipe your gloves and the plate edges with alcohol. Wipe the mushroom’s outside too, then tear it open by hand so no blade touches the outside.',
      `With a fresh sterile scalpel or needle, lift a piece of inner tissue about ${R.clone.pieceMm} mm across from where the stem meets the cap. Put ${R.clone.pieces} pieces on each of ${R.clone.plates} bought plates.`,
      `Tape the plates, label them ${R.parent.code} · P1 and the date, and keep them upside down at ${R.grain.colonizeF} °F.`,
      'Some pieces will carry bacteria or mold from the kit. That is why there are several pieces on three plates: you need only one clean edge.',
      'In the grow planner, tap ＋ under Petri dishes and add them as “Clone”. Their tile counts the days and says when to expect the clean-up transfer.'],
    done: 'White, fuzzy growth leaving the tissue within a few days, with nothing shiny or colored around it.', ifNot: ['#fix/plate', 'Growth that isn’t white'],
    ev: ['guidance', 'Cloning a fresh fruit body onto agar is a standard way to start or restart a culture, and it keeps the strain of the mushroom it came from. Plating before copying is standard in North Spore’s lab guide.', 'A kit clone carries the kit’s unknown passage history, and the strain is unnamed, so your vault is the only copy you will have.', ['stametsP', 'sporesVsSpawn', 'labskills']],
    rules: ['plate', 'suspect'], card: 'clone' },
  { id: 'cleanup', icon: 'wedge', when: `About day ${day.cleanup}`, title: 'Clean-up transfer',
    what: 'Not every plate comes out perfect. You want even, white growth with nothing else on it.',
    todo: () => [
      'Choose the best plate.',
      `With a sterile scalpel, cut a small wedge from its outer edge, where growth is newest, and move one to each of ${R.bank.cleanupPlates} fresh plates.`,
      'Label them P2. This clean copy is the one you bank.',
      'Keep the best clone plate wrapped in the fridge until the vault is proven.',
      'In the grow planner, open the clone plates and tap “Transfer to clean-up dishes”.'],
    done: 'Even white growth on the new plates within a week.', ifNot: ['#fix/plate', 'Something else on the plate'],
    ev: ['guidance', 'Moving the growing edge away from a contaminant is standard plate technique in North Spore’s lab guide.', 'A clean-looking plate is a visual check; it cannot confirm identity.', ['labskills']],
    rules: ['plate'], card: 'cleanup' },
  { id: 'bank', icon: 'vial', when: `About day ${day.bank}`, title: 'Fill the vault', figure: plateToVault,
    what: 'The water vials are the long-term archive. The backup slants are a second kind of copy, so one failure cannot take the strain.',
    todo: () => [
      'When a clean-up plate is about two-thirds covered, cut everything in one sitting so every copy is identical.',
      `Make ${R.bank.vials} vials, each with ${R.bank.vialFillMl} mL of sterile distilled water and ${R.bank.plugs} squares of ${R.bank.plugMm} mm from the growing edge, and ${R.bank.slants} backup slants from the same plate.`,
      `Label every tube with strain, passage, container and date, for example ${R.bank.label}.`,
      `Refrigerate them, with a few vials kept somewhere else. Hold ${R.bank.reserve} back for re-banking; the other ${R.bank.vials - R.bank.reserve} supply restarts.`,
      'Log the vials and the slants in the grow planner: ＋ under Vault adds both to the bank log at once, each tube under its own number.',
      'In the same session, drop one more square into Jar A: your first working culture. Open Jar A in the grow planner and tap “Inoculated”.'],
    done: `${R.bank.vials} vials and ${R.bank.slants} slants labeled, cold and logged, and Jar A started.`, ifNot: ['#fix/vault', 'Vials and slants'],
    ev: ['supported', 'Cultures stored as agar plugs in sterile water at 5 °C: 57 of 69 revived after 20 years, and all three oyster isolates checked at 30 years were alive.', 'Those were lab collections at a steady 5 °C with three oyster isolates, and nobody tested fruiting afterward.', ['richter2008', 'richter2016', 'burdsall', 'kishWater']],
    rules: ['early', 'vault'], card: 'bank', trial: 'vault', more: ['#culture-bank', 'How a culture bank works'] },
  { id: 'prove', icon: 'plate', when: `About day ${day.prove}`, title: 'Prove the vault',
    what: 'A backup you have never tested is not a backup yet.',
    todo: () => [
      'Put one vial plug and one slant scraping on two fresh plates.',
      `Give them up to ${R.bank.reviveWeeks} weeks; plugs from storage can be slow to start.`,
      'When both grow normally, log “Check passed” in the bank log. The clone plates can go.',
      'If one fails, test a second vial. If both fail, re-bank from the clone plate kept in the fridge, or clone the kit again while it still fruits.'],
    done: 'Both plates growing normally and the check logged.', ifNot: ['#fix/vault', 'A vial that won’t revive'],
    ev: ['partly', 'The storage studies revive plugs on agar, the way these steps do.', 'Regrowth shows the culture is alive at that moment. Only a harvest shows it still fruits.', ['kishWater', 'richter2008']],
    rules: ['harvest'], trial: 'vault' },
  { id: 'working', icon: 'jar', when: `About day ${day.bank}, then every ${R.working.jarBMonths} months`, title: 'Jar A and Jar B',
    what: 'Liquid culture moves the strain into grain with a needle. Jar A only ever starts Jar B; Jar B feeds the grain jars.',
    todo: () => [
      `Jar A (${R.broth.jarA.waterMl} mL of broth) starts at the banking session from a square of the clean plate. It grows in ${R.broth.growDays} days, then lives in the fridge.`,
      `About day ${day.jarb}, move a few mL of Jar A into Jar B (${R.broth.jarB.waterMl} mL) with a sterile syringe. Jar B is what you inject into grain.`,
      ['renew', `Make a new Jar B from Jar A every ${R.working.jarBMonths} months. Grown broth keeps about ${R.broth.fridgeMonths} months cold.`],
      'Optional: before a new Jar B feeds grain jars, put one drop on a plate and wait a few days for clean, white growth. On the minimum-agar path the grain jars themselves are the test.',
      'Never refill Jar A from Jar B.',
      'Open Jar B in the grow planner and tap “Inoculated”, “Mark grown” once it has, and “Used up” when a new Jar B replaces it. Its tile says when that is due.'],
    done: 'Fluffy white clumps in clear broth.', ifNot: ['#fix/jars', 'Cloudy or sour broth'],
    ev: ['partly', `In 2018, 15 minutes sterilized 1.5 L of nutrient broth, so the ${R.pot.minutes}-minute cycle leaves a wide margin. The recipe and storage windows follow North Spore.`, 'Filtered-lid jars in the Pro are untested, and no study compares broth recipes.', ['ipstudy', 'labskills', 'liquidKit']],
    rules: ['vault', 'suspect'], trial: 'lcage', more: ['#starter-lab/broth', 'Broth recipe'] },
  { id: 'restart', icon: 'vault', when: `Every ${R.working.jarAMonths} months`, title: 'Restart Jar A from the vault', figure: ladder,
    what: 'Each copy of a copy is another chance for contamination, and oyster lines can lose vigor after many transfers. Restarting from the vault keeps every grow the same few steps from the mushroom you cloned.',
    todo: () => [
      `Every ${R.working.jarAMonths} months, take one vault vial, lowest number first, and put a plug from it on a fresh plate (P3). In the grow planner, open the vault, tap that vial and then “Plate it on a dish”: the dish goes on the board, and the bank log marks the vial used.`,
      `When the plate grows clean, usually within ${R.bank.reviveWeeks} weeks, drop a wedge from its edge into a new Jar A (P4).`,
      'Tap “Used up” on the old Jar A once the new one has grown, and start the next Jar B from the new one.',
      'Never put anything back into the vault.'],
    done: 'A new Jar A growing from a clean plate, and one fewer vial in the bank log.', ifNot: ['#fix/vault', 'A vial that won’t revive'],
    ev: ['partly', 'Repeated transfers lowered yield across flushes in a tested oyster line, and degeneration is documented in Pleurotus. The storage studies revive plugs on agar.', 'Dropping a plug straight into broth is an untested shortcut.', ['degeneration', 'degenerationReview', 'kishWater']],
    rules: ['vault', 'harvest'], trial: 'vault' },
  { id: 'grain', icon: 'grain', when: `About day ${day.grain1}, then about every ${R.timing.nextBucketWeeks} weeks`, title: 'Grain jars',
    what: 'You make the grain spawn yourself: rye in quart jars, sterilized in your 15 psi canner, because the Instant Pot Pro doesn’t reach 15 psi.',
    todo: () => [
      `Weigh out the recommended dry rye: ${grams(recommendedGrainFor(spawnG(oyster)))} for each ${oysterName} bucket and ${grams(recommendedGrainFor(spawnG(lion)))} for each ${lionName} bucket. The calculated minimums are ${grams(dryGrainFor(spawnG(oyster)))} and ${grams(dryGrainFor(spawnG(lion)))}; rounding up leaves a small allowance. Weigh out ${grams(spawnG(oyster))} and ${grams(spawnG(lion))} of clean colonized spawn for the respective buckets. <a href="#calculators/grain">Grain jar hydration</a>`,
      `A quart jar takes about ${G.quartRyeMinG}–${G.quartRyeMaxG} g of dry rye, so that is ${jarsInWords(ryeJars(oyster))} for a ${oysterName} bucket and ${jarsInWords(ryeJars(lion))} for a ${lionName} bucket. Add one more jar, with its own rye, for the control.`,
      ['soak', `Soak whole rye about ${G.soakHours} hours, simmer it ${G.simmerMin} minutes, then drain it and let the surface dry. Fill quart jars to ${G.headroomIn} inches below the rim and fit filtered lids with an injection port.`],
      ['cook', `Vent the canner as its manual says, then hold 15 psi for ${G.cannerMinutes} minutes, up to ${G.cannerQuarts} quarts a load. Let the pressure fall on its own before you open it.`],
      ['cool', 'Let the jars cool to room temperature. Leave one uninoculated as the control: if it grows anything, the whole load failed.'],
      ['inoculate', `In the still-air box, wipe each port with alcohol and inject ${R.syringeDay.grainMl} mL of Jar B.`],
      ['shake', `Keep the jars at ${R.grain.colonizeF} °F; heat stress makes green mold more likely. When they are ${R.grain.massage}, shake each jar to spread it. They are ready when fully white, about ${R.grain.weeks} weeks after inoculating.`],
      'In the grow planner, tap ＋ under Grain spawn the day you start the soak and add the jars as “Cooking or cooling”: opening their tile gives this prep as a checklist. Tap “Inoculated” once they have their Jar B, “Shook it” after the shake and “Fully white” when they are ready. The tile takes Jar B as their source and counts the transfer for you.'],
    done: 'Fully white grain with no green, and a control jar that stayed clean.', ifNot: ['#fix/grain', 'A jar that stalls or turns green'],
    ev: ['guidance', `The soak, simmer and headroom follow UF/IFAS and GroCycle, and GroCycle runs quart jars ${G.cannerMinutes} minutes at 15 psi. The rye a quart jar takes comes from two sellers’ guides, Out-Grow and Magic Mycology. A 2017 study found green mold infects heat-stressed oyster mycelium more easily, hence the cool range.`, 'Your canner and this rye haven’t been tested together, which is what the control jar checks. Colonization time varies with strain and temperature.', ['ufSpawn', 'grocycleGrain', 'outGrowGrainJars', 'magicMycologyGrain', 'nchfpVent', 'greenMoldHeat']],
    rules: ['burns', 'suspect'], card: 'grain', trial: 'lcage' },
  { id: 'food', icon: 'pot', when: 'The night before packing', title: 'Heat-treat the pellets', figure: heat, options: true,
    what: `Hydrate plain hardwood pellets in a heat-rated pot, hold them hot for about ${S.holdHours} hours, then let them cool completely.`,
    todo: () => [
      `For each ${S.gallons}-gallon bucket, weigh ${grams(S.pelletsG)} of plain hardwood pellets into a heat-rated pot with a lid, or into the undrilled bucket if you pour there, and weigh out ${grams(S.waterG)} of drinking water.`,
      `Pour the water in just off the boil, stir, cover, and push a probe thermometer into the middle. Hold the core at ${S.holdF} °F (${S.holdC} °C) for about ${S.holdHours} hours: wrap the pot in towels, and warm it gently, stirring, if it drops out of range early.`,
      'Write down the core temperature at the start, every half hour and at the end.',
      'Wear oven mitts, keep children and pets away, and never carry a pot of boiling water.',
      'Pouring in the bucket? Stand it where it will stay first, rest the lid on without snapping it down, and leave it until it’s cool. It can’t be rewarmed, so log a hold that drops early as short. <a href="#bucket-plan/prep">The bucket pour in your handbook</a>',
      'Let it cool with the lid on, usually overnight. It is ready when it is cool, evenly damp and holds together lightly when squeezed. Drain off any water that pools.',
      'No probe yet? Pour on water at a full boil, cover the pot and let it cool overnight, as the first plan did, and log the batch as unmeasured. <a href="#bucket-plan/prep">The heat step in your handbook</a>',
      'In the grow planner, tap ＋ under Buckets &amp; bags and add the bucket as “Pellets heated”: opening its tile gives the weights to weigh out and this step as a checklist.'],
    done: 'Cool, damp sawdust with no standing water, and the hold’s temperatures written down.', ifNot: ['#fix/colonizing', 'Too wet or too dry'],
    ev: ['partly', 'Plain oak pellets fruited blue oyster in a 20-bag farm trial. Cornell holds straw hot for about two hours the same way, Field & Forest’s low-tech oyster blocks pour boiling water on fuel pellets, and Wageningen compared pasteurization and sterilization methods for oyster substrate.', 'The hold adapts a straw benchmark; no controlled study has tested it on pellets.', ['pelletTrial', 'cornellMethods', 'ffOysterDiy', 'pasteurizationTrial']],
    rules: ['burns'], trial: 'coir' },
  { id: 'bucket', icon: 'bucket', when: `About day ${day.pack1}`, title: 'Pack the bucket', figure: bucket,
    what: `Mix the cooled hardwood and grain spawn into a drilled ${S.gallons}-gallon bucket, then put the lid on and drape a loose cover over it.`,
    todo: () => [
      `Drill each bucket once, each species its own way. ${R.parent.name} (${oysterIds.join(', ')}): ${oyster.holes} holes of ${oyster.holeIn} inch in two staggered rows, about ${oyster.rowsIn.join(' and ')} inches above the base. ${R.second.name} (${lionIds.join(', ')}): ${lion.holes} holes of ${lion.holeIn} inch on opposite sides, about ${lion.atIn} inches up. Deburr them, add a few ${S.drainIn}-inch drains if you like, then wash and sanitize the bucket and lid. <a href="#bucket-plan/holes">Drilling the holes</a>`,
      `Clean your hands, the worktop and the tools. Weigh the spawn: ${grams(spawnG(oyster))} for a ${oysterName} bucket (${oyster.spawnPercent}%), ${grams(spawnG(lion))} for ${lionName} (${lion.spawnPercent}%).`,
      'Mix it evenly through the cooled, drained substrate, or layer it with spawn near the holes. Pack it gently to close big air pockets without crushing it, but firm behind every hole, and fill it above the top row. Never add hot substrate to live spawn.',
      'Snap the lid on, label the bucket with its ID, set it on its tray and drape a clean clear bag loosely over it. No tape.',
      `Keep it near ${S.colonizeF} °F, out of the sun, away from heaters and out of the bedroom. Don’t mist it while it colonizes, and look through the holes rather than opening the lid.`,
      'Open the bucket in the grow planner and tap “Spawn mixed in”: the grain made for it becomes its source and is marked used up. Enter what you weighed under “Recipe and weights”, and how you did the heat step in Notes, under “Edit, notes or delete”. <a href="#bucket-plan/records">What to record</a>'],
    done: `White growth showing in the holes within about ${S.colonizeWeeks} weeks.`, ifNot: ['#fix/colonizing', 'Green at a hole, or no growth'],
    ev: ['partly', 'Perforated buckets matched plastic bags for yield with less contamination, 9% against 13%, and UW–Madison Extension documents the bucket method. The one bucket trial of hole size and number found a middle size and a middle count beat both ends. A SARE farm fruited both species in reusable buckets. More spawn shortens the time molds have.', `No study has tested these ${S.gallons}-gallon hole patterns, the heat hold and a tape-free cover together, especially for lion’s mane. Your log is the test.`, ['bucket', 'bucketBags', 'holeTrial', 'reusableBucketTrial', 'spawnRate']],
    rules: ['spores'], card: 'pack', trial: 'baseline', more: ['#bucket-plan/pack', 'Your bucket handbook'] },
  { id: 'harvest', icon: 'mushrooms', when: `About day ${day.pins1} on`, title: 'Fruit and pick',
    what: `Pins are the first tiny mushrooms. They form at the holes once the bucket has colonized, usually ${S.colonizeWeeks} weeks after packing.`,
    todo: () => [
      'When it is well colonized or healthy pins show, open the cover for more air and move it to fruiting conditions. The lid stays on.',
      `Fruit both species at ${S.fruitF} °F (${S.fruitC} °C) to start, and follow your strain’s guidance: ${oysterName} may tolerate ${oyster.toleratesF} °F and ${lionName} ${lion.toleratesF} °F. Field & Forest lists its blue oyster at ${R.fruitF.seller} °F, and a 2019 review puts the species’ optimum at ${R.fruitF.review} °F.`,
      `Aim for about ${S.humidity} humidity, and ${S.humidityNear} near the holes at first. Mist the bag walls or the air around the bucket with drinking water, in diffuse light, and keep the bag off the clusters.`,
      'Long stems and small caps, or lion’s mane branching without teeth, mean they want more air: open the cover more. Dry, cracked caps or a dry, yellowing mane mean they want more moisture.',
      `Pick ${oysterName} when the caps have opened but before the edges turn up hard. Pick ${lionName} once the teeth are well formed and the head is still fresh. Weigh each flush and log it.`,
      `Expect ${oyster.flushes} flushes of ${oysterName} and ${lion.flushes} of ${lionName}. Soak a bucket only if it is visibly dry or much lighter: ${oyster.soakMin} minutes for ${oysterName}, ${lion.soakMin} for ${lionName}, then drain it well. <a href="#bucket-plan/reuse">Soaks</a>`,
      'When a bucket stops producing, empty it, scrub and sanitize it, and start it again. <a href="#bucket-plan/routine">After every bucket</a>'],
    done: 'Firm clusters picked on time, and every flush weighed.', ifNot: ['#fix/fruiting', 'Long stems, dry caps, green spots'],
    ev: ['partly', 'Oyster fruiting temperatures, 85–97% humidity, light and low CO₂ are documented. Oysters grown at 1% CO₂ or more formed deformed clusters. Field & Forest lists cool, humid conditions for its lion’s mane blocks.', `No trial has tested these ${S.gallons}-gallon buckets as a whole. Your harvest log is the test.`, ['pleurotusFactors', 'co2Shape', 'ffBlueGrain', 'ffLionBlocks', 'sporeAllergy']],
    rules: ['spores', 'harvest'], trial: 'light', more: ['#after-harvest', 'After the harvest'] },
  { id: 'next', icon: 'grain', when: `About every ${R.timing.nextBucketWeeks} weeks`, title: 'Keep it rolling', figure: gantt,
    what: 'Staggering buckets gives you mushrooms most weeks instead of all at once.',
    todo: () => [
      `Start one bucket of each species together (${oysterIds[0]} and ${lionIds[0]}), then the second pair about ${S.staggerWeeks} weeks later.`,
      `Grain takes about ${R.grain.weeks} weeks, so start the next jars from Jar B early enough that they are fully white when a clean bucket is free.`,
      'The stagger calculator dates each round of grain, packing day and Jar B refresh.',
      'Log each bucket with its culture code and transfer count. A falling harvest line is the cue to restart from the vault.'],
    done: 'One bucket fruiting while the next colonizes.', ifNot: ['#calculators/stagger', 'Stagger calculator'],
    ev: ['practical', 'A schedule built from the steps above and your handbook’s stagger.', 'Your own dates set the real rhythm.', []],
    rules: ['harvest'], card: 'grain', trial: 'spent' },
  { id: 'year', icon: 'vault', when: `Each year, and every ${R.bank.renewYears} years`, title: 'The year and beyond', figure: year,
    what: `The vault gives up about ${R.bank.vialsPerYear} vials a year: ${R.working.restartsPerYear} restarts and one spot check.`,
    todo: () => [
      `${R.working.restartsPerYear} times a year, restart Jar A from a vault vial.`,
      `Once a year, open one extra vial to check it, and make ${R.bank.slants} fresh backup slants from a clean plate.`,
      `Every ${R.bank.renewYears} years, re-bank: revive a vial, clean it up on a plate, and cut a new vault from that plate. Each re-bank adds two transfers.`,
      'Once a year, fruit one bucket straight from a vault vial beside one from the working line: the vault trial.'],
    done: 'The bank log shows checks passing and vials to spare.', ifNot: ['#fix/vault', 'Every copy failed'],
    ev: ['partly', 'Water-vial storage is supported for decades in lab collections. Slants last about 6–12 months by vendor windows.', 'Home fridges swing more than lab ones; the yearly check covers that.', ['richter2016', 'agarstorage', 'mgkSlants']],
    rules: ['vault', 'early'], trial: 'vault', more: ['#bank-log/planner', 'How long the bank lasts'] },
  { id: 'lion', icon: 'mushrooms', when: 'When a lion’s mane kit goes on sale', title: 'Lion’s mane, the second culture',
    what: 'Fruit a kit, clone a young head and bank the clone. Start the first bulk grow with a reusable bucket trial.',
    todo: () => [
      `Buy a ${R.second.name.toLowerCase()} kit on sale (${money(price(R.second.kitId))} listed) and fruit it as its instructions say. It likes it cool and humid: ${R.second.fruitF} °F and ${R.second.humidity} humidity on its seller’s block sheet. <a href="#grows/add-kit">Add it to the grow planner</a> the day you open it, and its plates, jars and vault come up next there under their own code, ${R.second.code}.`,
      `Clone a young, firm head before its spines lengthen: tear it open in the still-air box and put small pieces of the inside on ${R.clone.plates} plates. Give it its own session, never the same one as oyster plates.`,
      `Clean it up, bank it under its own code (${R.second.code} · P2 · W01 and the date) and prove it, exactly as for the oyster.`,
      'Use its own Jar B to inoculate grain jars. Take the colonized spawn through the <a href="#bucket-plan">bucket handbook</a> and log the results.',
      'A commercially prepared sterile supplemented bag is the bulk-fruiting fallback. Follow the bag supplier’s directions.'],
    done: 'A proven lion’s mane vault and a labeled first bucket colonizing.', ifNot: ['#fix/plate', 'Plate problems'],
    ev: ['partly', 'Field & Forest grows lion’s mane on supplemented blocks. A SARE farm fruited it in reusable buckets using vinegar-treated pellets.', 'The current hot-water recipe, hole pattern and cover are home trial settings.', ['ffLionBlocks', 'ffLionGrain', 'reusableBucketTrial']],
    rules: ['plate', 'vault', 'suspect'], more: ['#bucket-plan/recipe', 'Current bucket recipe'] },
  { id: 'syringe', icon: 'syringe', when: 'Only if a clone fails, or for a named strain', title: 'Starting from a syringe instead',
    what: `A liquid culture syringe, such as ${R.strain.name} from ${R.strain.seller}, replaces the kit and clone day. Everything from the clean-up on is the same.`,
    todo: () => [
      `In the still-air box, put a drop from the syringe on each of ${R.syringeDay.plates} bought plates, and inject ${R.syringeDay.jarAMl} mL into Jar A.`,
      `If you want mushrooms sooner, also wipe the port of a cooled grain jar and inject ${R.syringeDay.grainMl} mL.`,
      `Keep the rest of the syringe cold until the vault is proven; sellers rate a syringe for about ${R.strain.syringeFridgeMonths} months in the fridge.`,
      'Label everything P1 and carry on from the clean-up transfer.'],
    done: 'White growth spreading from each drop within about a week, with nothing else on the plate.', ifNot: ['#fix/plate', 'Growth that isn’t white'],
    ev: ['guidance', 'Plating a culture before copying it is standard practice in North Spore’s lab guide. A plate shows contamination that broth hides.', 'Your first homemade plates are untested, so the syringe goes on bought ones.', ['labskills', 'harborBlue', 'oysterStorage']],
    rules: ['plate', 'suspect'], more: ['#purchase/cultures', 'Where to buy a culture'] }
];

function evidence(step, tested) {
  const [label, text, limits, keys] = step.ev;
  const trial = step.trial ? templateById[step.trial] : null;
  return `<details class="plan-ev" id="plan-${step.id}-why"><summary>${pill(label)}${tested ? `<span class="ev ev-tested">Tested here: ${tested}</span>` : ''}<span>Evidence and limits</span></summary>
    <dl class="stage-evidence"><div><dt>Evidence</dt><dd>${text}</dd></div><div><dt>Limits</dt><dd>${limits}${trial ? ` <a href="#trials/${step.trial}">The trial that would answer it: ${trial[1]}</a>` : ''}</dd></div></dl>
    ${sourcesLine(...keys)}</details>`;
}

function fixList(stepId) {
  const stage = fixStageOf[stepId];
  if (!stage) return '';
  const rows = fixRows.filter(([rowStage]) => rowStage === stage);
  return `<details class="plan-fix"><summary>If something looks wrong: ${rows.length} signs and what to do</summary><ul>${rows.map(([rowStage, id, see]) => `<li><a href="#fix/${rowStage}-${id}">${see}</a></li>`).join('')}</ul></details>`;
}

function stepHtml(step, n, tested) {
  const line = item => Array.isArray(item) ? `<li id="plan-${step.id}-${item[0]}">${item[1]}</li>` : `<li>${item}</li>`;
  const ruleChips = (step.rules ?? []).map(id => `<a class="rule-chip" href="#plan/rules">${ruleById[id][1]}</a>`).join('');
  return `<details class="lab-card plan-card" id="plan-${step.id}">
    <summary>
      <span class="plan-card-top"><span class="sg-num">${n}</span><span class="plan-when">${step.when}</span>${pill(step.ev[0])}</span>
      <span class="plan-card-title">${icons[step.icon]}<span><span class="lab-card-heading">${step.title}</span><span class="lab-answer">${step.what}</span></span></span>
      <span class="lab-open" aria-hidden="true">Show the steps</span>
    </summary>
    <div class="lab-detail plan-card-body">
      <ul class="sg-todo">${step.todo().map(line).join('')}</ul>
      ${ruleChips ? `<p class="plan-rules-inline" aria-label="Rules for this step">${ruleChips}</p>` : ''}
      <dl class="plan-check"><div><dt>Done looks like</dt><dd>${step.done}</dd></div><div><dt>If not</dt><dd><a href="${step.ifNot[0]}">${step.ifNot[1]}</a></dd></div></dl>
      ${fixList(step.id)}
      ${step.extra ? step.extra() : ''}
      ${step.figure ? `<div class="sg-figures">${step.figure}</div>` : ''}
      ${step.options ? `<div class="sg-options-wrap" tabindex="0" role="region" aria-label="Ways to pasteurize the food"><table class="sg-options"><caption>Four ways to pasteurize the mushrooms’ food</caption>
        <thead><tr><th scope="col">Method</th><th scope="col">How</th><th scope="col">Good</th><th scope="col">Watch out</th></tr></thead>
        <tbody>${pasteurizeOptions.map(([name, by, how, good, watch, keys], i) => `<tr${i === 0 ? ' class="sg-pick"' : ''}><th scope="row">${name}<small>${by}</small></th><td data-label="How">${how}</td><td data-label="Good">${good}</td><td data-label="Watch out">${watch} ${keys.map(link).join(' · ')}</td></tr>`).join('')}</tbody>
      </table></div>` : ''}
      <p class="plan-links">${step.card ? `<a class="chip" href="#cards/${step.card}">Bench card</a>` : ''}${step.more ? `<a class="chip" href="${step.more[0]}">${step.more[1]}</a>` : ''}<a class="chip" href="#today">Run sheet</a></p>
      ${evidence(step, tested[step.id])}
    </div>
  </details>`;
}

const parts = [
  ['start', 'Start with the kit', 'The kit fruits while the bench gets ready; one order covers the rest.', ['order', 'kit', 'bench']],
  ['bank-part', 'Build the vault', 'In the first month, while the clone is young: plate it, clean it up, bank it, prove it.', ['clone', 'cleanup', 'bank', 'prove']],
  ['line', 'Keep a working line', 'You never grow from the vault directly. Jar A and Jar B are refreshed from it.', ['working', 'restart']],
  ['grow', 'Grow mushrooms', 'Jar B goes into grain, grain into a bucket of heat-treated wood, and the bucket fruits from its holes.', ['grain', 'food', 'bucket', 'harvest', 'next']],
  ['long', 'For years', 'The vault, checked and renewed.', ['year']],
  ['second', 'The second culture', 'Lion’s mane, from a kit bought on sale, cloned and banked the same way.', ['lion']],
  ['other', 'Another way to start', 'If a clone fails, or you want a strain you can buy again by name.', ['syringe']]
];

export function planPage(state = { trials: [] }) {
  const tested = testedCounts(state);
  const byId = Object.fromEntries(steps.map(step => [step.id, step]));
  const total = orderTotal(['now']);
  let n = 0;
  const keys = [...new Set(steps.flatMap(step => step.ev[3]).concat(rules.flatMap(rule => rule[3])))];
  return `<div class="sg plan">
  <section class="sg-lead" aria-label="The plan in one paragraph">
    <figure class="sg-photo"><img src="./assets/oyster.jpg" alt="A fan-shaped cluster of oyster mushrooms"><figcaption>Oyster mushrooms. ${link('photo')}</figcaption></figure>
    <div class="sg-lead-copy">
      <p class="sg-lede">You start from one ${money(price(R.parent.kitId))} ${R.parent.name.toLowerCase()} kit. You fruit it, clone a young mushroom from it onto agar, and from the clone make a fridge vault of ${R.bank.vials} identical copies. A working culture comes from the vault, and buckets of mushrooms come from the working culture. The goal is years of harvests without buying the strain again.</p>
      <dl class="sg-facts">
        <div><dt>First mushrooms</dt><dd>From the kit, ${R.timing.kitHarvest} after it arrives</dd></div>
        <div><dt>First bucket</dt><dd>About ${R.timing.bucketHarvest} after the kit arrives</dd></div>
        <div><dt>Vault vials used</dt><dd>About ${R.bank.vialsPerYear} a year</dd></div>
        <div><dt>First order</dt><dd>${money(total.cents)}</dd></div>
        <div><dt>Bucket handbook</dt><dd><a href="#bucket-plan">Your setup, recipe and steps for both species</a></dd></div>
      </dl>
      <nav class="sg-jump" aria-label="Plan sections"><a href="#plan/rules">Rules</a><a href="#plan/picture">Big picture</a><a href="#plan/order">Order</a><a href="#plan/kit">Kit</a><a href="#plan/bench">Bench</a><a href="#plan/clone">Clone</a><a href="#plan/bank">Vault</a><a href="#plan/working">Working line</a><a href="#plan/grain">Grow</a><a href="#plan/year">Years</a><a href="#plan/lion">Lion’s mane</a></nav>
      <p class="plan-toggle">Each step is a card. Open the ones you want, or <button class="small-button" type="button" data-cards="open">open all</button> <button class="small-button" type="button" data-cards="close">close all</button></p>
    </div>
  </section>

  <section class="sg-section plan-rules" id="plan-rules">
    <p class="sg-eyebrow">Before you start</p>
    <h2>Eight rules</h2>
    <p class="sg-intro">They carry most of the risk and most of the payoff. Each one repeats at the step where it applies.</p>
    <ol class="rule-list">${rules.map(([id, rule, why]) => `<li id="plan-rule-${id}"><strong>${rule}</strong><span>${why}</span></li>`).join('')}</ol>
    ${sourcesLine(...new Set(rules.flatMap(rule => rule[3])))}
  </section>

  <section class="sg-section" id="plan-picture">
    <h2>The big picture</h2>
    <p class="sg-intro">Three loops, from slowest to fastest. The vault is made once, the working line is refreshed from it every few months, and buckets go every few weeks.</p>
    <div class="sg-flow">
      ${[['1', 'Build the vault', 'once', [['mushrooms', 'Kit', 'fruited, then cloned'], ['plate', 'Clone plates', 'a young mushroom on agar'], ['wedge', 'Clean plate', 'the copy you bank'], ['vault', 'Vault', `${R.bank.vials} vials + ${R.bank.slants} slants`]]],
        ['2', 'Working line', `every ${R.working.jarBMonths}–4 months`, [['vial', 'Vault vial', 'one per restart'], ['plate', 'Plate', 'proves it’s clean'], ['jar', 'Jar A', 'parent jar'], ['jar', 'Jar B', 'working jar']]],
        ['3', 'Grow', `about every ${R.timing.nextBucketWeeks} weeks`, [['grain', 'Grain jars', `${R.grain.weeks} weeks`], ['bucket', 'Bucket', `${S.colonizeWeeks} weeks`], ['mushrooms', 'Mushrooms', `${oyster.flushes} flushes of ${oysterName}`]]]]
        .map(([num, name, cadence, nodes]) => `<div class="sg-band"><p class="sg-band-title"><span>${num}</span>${name}<em>${cadence}</em></p><ol class="sg-chain">${nodes.map(([ic, label, note]) => `<li>${icons[ic]}<strong>${label}</strong><small>${note}</small></li>`).join('')}</ol></div>`).join('<p class="sg-link-note">feeds</p>')}
    </div>
  </section>

  <section class="sg-section" id="plan-terms">
    <h2>What each thing is</h2>
    <ul class="sg-terms">${terms.map(([ic, name, text]) => `<li>${icons[ic]}<div><strong>${name}</strong><p>${text}</p></div></li>`).join('')}</ul>
  </section>

  <section class="sg-section" id="plan-evidence">
    <h2>How to read the evidence labels</h2>
    <p class="sg-intro">Every step says how much research stands behind it. Open “Evidence and limits” on any step for the studies, what they did not test, and the home trial that would.</p>
    <dl class="ev-legend">${Object.keys(labels).map(key => `<div><dt>${pill(key)}</dt><dd>${labels[key][1]}</dd></div>`).join('')}<div><dt><span class="ev ev-tested">Tested here</span></dt><dd>Your own finished trials on that step, from the Trials page.</dd></div></dl>
  </section>

  ${parts.map(([id, title, intro, ids]) => `<section class="sg-section" id="plan-${id}">
    <h2>${title}</h2>
    <p class="sg-intro">${intro}</p>
    <div class="plan-card-grid">${ids.map(stepId => stepHtml(byId[stepId], ++n, tested)).join('')}</div>
  </section>`).join('')}

  <section class="sg-section" id="plan-records">
    <h2>Record and back up</h2>
    <p class="sg-intro">Your records are the only direct evidence this route will ever have.</p>
    <ul class="sg-todo"><li>Log every load of grain jars and every bucket in the <a href="#grows">grow planner</a>, which keeps its culture code and transfer count, and weigh every pick.</li><li>Keep the <a href="#bank-log">bank log</a> current: a vial you plate or use in the grow planner is marked used there too.</li><li>Export a <a href="#records/backup">backup file</a> when the grow planner says it’s time: ${R.backupDays} days after your last one, once anything has changed. The browser alone is not a safe place for years of records.</li><li>Run the <a href="#trials">trials</a> when a question matters to you.</li></ul>
  </section>

  <section class="sg-section sg-sources" id="plan-sources">
    <h2>Where the numbers come from</h2>
    <details class="plan-sources-list"><summary>All ${keys.length} sources behind this page</summary><p>${keys.map(link).join(' · ')}</p></details>
    <p class="help">Every number on this page is printed from one file, so it matches the run sheet, the bench cards and the bench pages. The reasons behind each value are in the <a href="#decision-log">decision log</a>.</p>
  </section>
</div>`;
}

export const planSteps = steps.map(step => [step.id, step.title]);
export const knownCatalog = id => catalog.has(id);

// Step data for the research coverage file: [id, title, evidence label, evidence, limits, source keys, trial].
export const planStepData = steps.map(step => [step.id, step.title, labels[step.ev[0]][0], step.ev[1], step.ev[2], step.ev[3], step.trial ?? '']);
