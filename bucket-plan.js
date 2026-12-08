// The bucket handbook (#bucket-plan): the living copy of the grower's Reusable Mushroom Bucket Handbook
// (December 5, 2026), for pearl oyster and lion's mane in four 2-gallon buckets. Every number comes from
// R.bucketPlan in route.js or is worked out from it, so a change there reaches every section. Your buckets'
// progress is read from My grows, and the equipment table from your statuses in my-gear.js.
import { R } from './route.js';
import { displayDate, escape, grams, gramsPerPound, methods, yieldOf } from './journal.js';
import { bucketBatch, bucketKind, flushesOf, stageLabel } from './planner-model.js';
import { dryGrainFor, quartJarsFor, substrateMix } from './calc.js';
import { catalog, money, price } from './cart.js';
import { amazonSixPack, lowesSmallEach, pailCount } from './best-buys.js';
import { azureCents, azureElsewhere, withDropShipping } from './local-pickup.js';
import { gearStatus, gearWords } from './my-gear.js';
import { link } from './tools.js';
import { docLayout, sectionHeading, sourcesLine, table, toc } from './ui.js';

const plan = R.bucketPlan;
const { pelletsG, waterG, oyster, lion, straw } = plan;
const hydratedG = pelletsG + waterG;
const addedWaterPercent = 100 * waterG / hydratedG;
const spawnFor = (species, hydrated = hydratedG) => substrateMix({ weight: hydrated, basis: 'hydrated', spawnPercent: species.spawnPercent }).spawn;
const factor = value => Number(value.toFixed(3));
const number = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);
const range = ([low, high]) => `${number(low)}–${grams(high)}`;
const ml = value => `${new Intl.NumberFormat('en-US', { maximumSignificantDigits: 3 }).format(value)} mL`;
// Small counts in words, for sentences: inWords(4) is 'four'.
export const inWords = count => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][count] ?? String(count);
// Jars in words, agreeing with the count: jarsInWords(1) is 'one jar', jarsInWords(2) is 'two jars'.
export const jarsInWords = count => `${inWords(count)} ${count === 1 ? 'jar' : 'jars'}`;
const capital = text => text[0].toUpperCase() + text.slice(1);
const oysterIds = plan.buckets.filter(id => id.startsWith('O'));
const lionIds = plan.buckets.filter(id => id.startsWith('L'));
const oysterName = R.parent.name.toLowerCase(), lionName = R.second.name.toLowerCase();
const [oysterMethod, lionMethod] = methods;

// A successful four-bucket cycle, from the per-bucket targets.
const cycleG = [0, 1].map(i => oysterIds.length * oyster.totalG[i] + lionIds.length * lion.totalG[i]);
const kg = value => (value / 1000).toFixed(1);
const lb = value => (value / gramsPerPound).toFixed(1);

// The hardwood pick, priced per kilogram and per bucket.
const pelletBagLb = parseFloat(catalog.get('hardwood')?.[2] ?? '') || 0;
const pelletBagKg = pelletBagLb * gramsPerPound / 1000;

const sections = [
  ['setup', 'Your setup'], ['species', 'Species and bucket size'], ['equipment', 'Equipment and drilling'],
  ['recipe', 'Substrate and batch math'], ['pack', 'From culture to bucket'], ['fruit', 'Colonize and fruit'],
  ['harvest', 'Harvest, flushes and soaks'], ['yield', 'What to expect'], ['clean', 'Cleaning and bleach'],
  ['fix', 'Troubleshooting'], ['trial', 'First four buckets and records'], ['evidence', 'Evidence and limits'],
  ['log', 'Revisions']
];
const heading = (id, description) => {
  const i = sections.findIndex(([key]) => key === id);
  return sectionHeading('bucket-plan-' + id, `SECTION ${String(i + 1).padStart(2, '0')}`, sections[i][1], description);
};
const sub = (id, title) => `<h3 class="handbook-sub" id="bucket-plan-${id}">${title}</h3>`;
const steps = items => `<ol class="steps">${items.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>`;

// Newest first: [date, what changed]. Home shows the first date as the handbook's last revision.
export const handbookRevisions = [
  ['2026-12-07', `Six ${plan.gallons}-gallon pails now, ${inWords(plan.buckets.length)} in use and ${inWords(plan.spares)} spares. The pellets can take their boiling water in the undrilled ${plan.prepGallons}-gallon bucket instead of the pot, probed and logged the same way.`],
  ['2026-12-05', `Handbook adopted. Four buckets (${plan.buckets.join(', ')}), the undrilled ${plan.prepGallons}-gallon bucket, the measured heat hold, cover options, fruiting settings, flush and soak steps, planning targets, cleaning and bleach, troubleshooting and records all come from your handbook. First harvest data is pending.`],
  ['2026-12-04', `First plan recorded. The ${plan.gallons}-gallon buckets and the washable, untaped cover became the setup for both species, with starting fill weights, holes, spawn rates and temperatures.`]
];

// Your four buckets, matched to My grows entries whose name starts with the bucket's ID (the rule is in planner-model.js):
// the round running now, otherwise the newest.
export function bucketEntries(state) {
  return plan.buckets.map(id => {
    const isLion = bucketKind(id) === 'lion';
    return { id, name: isLion ? R.second.name : R.parent.name, species: isLion ? lion : oyster, grow: bucketBatch(state.grows, id) };
  });
}

// Like ui.js table(), but every cell carries its column's name, so on a phone each row stacks into a card.
// The stacked cell is a two-column grid (name, then content), so the content sits in one wrapper.
function stackTable(caption, columns, rows) {
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="${caption}">
    <table class="oyster-table stack-table"><caption>${caption}</caption>
      <thead><tr>${columns.map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((cell, i) => `<td data-label="${columns[i + 1]}"><div>${cell}</div></td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
}

function bucketsTable(state) {
  return stackTable('Your four buckets, from My grows', ['Bucket', 'Species', 'Now', 'Packed', 'Harvested', 'Target if it succeeds'], bucketEntries(state).map(({ id, name, species, grow }) => {
    const flushes = grow ? flushesOf(grow).length : 0;
    return [
      `<code>${id}</code>`, name, grow ? escape(stageLabel(grow)) : 'Not started', grow?.packed ? displayDate(grow.packed) : '—',
      flushes ? `${grams(yieldOf(grow))} in ${flushes} flush${flushes === 1 ? '' : 'es'}` : '—', `${range(species.totalG)} over ${species.flushes} flushes`
    ];
  }));
}

// What your shopping list says about an item: its status and a link to its row.
function onList(state, ids, skipNote = '') {
  const lines = ids.map(id => {
    const status = gearStatus(state, id);
    const name = catalog.get(id)?.[1] ?? id;
    return `${status ? `<span class="gear-tag gear-tag-${status}">${gearWords[status]}</span> ` : ''}<a href="#purchase/best-${id}">${escape(name)}</a>`;
  });
  const skipped = ids.some(id => gearStatus(state, id) === 'skip');
  return lines.join('<br>') + (skipped && skipNote ? `<br>${skipNote}` : '');
}

function setupSection(state) {
  const system = [
    ['Species', `${R.parent.name} (<i>${R.parent.latin}</i>), your kit clone ${R.parent.code}, and ${lionName} (<i>${R.second.latin}</i>), ${R.second.code}.`],
    ['Containers', `${capital(inWords(plan.buckets.length + plan.spares))} identical ${plan.gallons}-gallon food-grade HDPE buckets with lids: ${inWords(plan.buckets.length)} in use, two per species (${plan.buckets.join(', ')}), and ${inWords(plan.spares)} spares. One undrilled ${plan.prepGallons}-gallon bucket for mixing and soaks, and for the pellets’ boiling water if you skip the pot.`],
    ['Substrate', 'Plain, untreated hardwood pellets for both. Chopped wheat straw is an optional oyster trial.'],
    ['Cover', 'A reusable, clear, loosely vented cover over each closed bucket. No tape.'],
    ['Inoculum', 'Clean, fully colonized rye or millet grain spawn, from your own culture bank in time. Bought spawn works too.'],
    ['Sanitation', `Soap and a rinse first. Then a ${plan.sanitizerPpm} ppm no-rinse chlorine sanitizer, only where the product label allows it, and stronger disinfection as the label directs after contamination.`]
  ];
  return `<section class="lab-section">
    ${heading('setup', 'The system you chose, the numbers you work to, and where your four buckets stand.')}
    <p class="callout warn"><strong>Status:</strong> a proposed home plan, not a tested sterile process. Large side holes, heat-treated pellets and a tape-free cover haven’t been tested together, especially for lion’s mane. Your own batches are the test.</p>
    ${table('The system you chose', ['Decision', 'Working plan'], system)}
    <dl class="metrics handbook-glance">
      <div><dt>Per bucket</dt><dd>${grams(pelletsG)} pellets + ${grams(waterG)} water</dd></div>
      <div><dt>Spawn</dt><dd>${grams(spawnFor(oyster))} oyster · ${grams(spawnFor(lion))} lion’s mane</dd></div>
      <div><dt>Heat hold</dt><dd>${plan.holdF} °F, about ${plan.holdHours} hours</dd></div>
      <div><dt>Colonize</dt><dd>${plan.colonizeF} °F, ${plan.colonizeWeeks} weeks</dd></div>
      <div><dt>Fruit</dt><dd>${plan.fruitF} °F, ${plan.humidity} RH</dd></div>
      <div><dt>Planning target</dt><dd>${kg(cycleG[0])}–${kg(cycleG[1])} kg a cycle</dd></div>
    </dl>
    ${bucketsTable(state)}
    <p class="help">Start each bucket from its card in <a href="#grows">My grows</a> the day you inject its grain, and again for each new round once the last is finished or lost. A batch you add there yourself counts too, if its name begins with the bucket’s ID (${plan.buckets.join(', ')}) and its method is ${oysterMethod} or ${lionMethod}. This table fills in from those batches.</p>
  </section>`;
}

function speciesSection() {
  return `<section class="lab-section">
    ${heading('species', 'Why these two, why small buckets, and what else could go in them.')}
    <p>The aim is cheap, repeatable mushrooms for the kitchen, without buying new grow bags for every crop. Wood-decay fungi fruit naturally from the side of a log, so side holes suit them. Pearl oyster is the easier baseline, and lion’s mane gives you a quite different ingredient.</p>
    ${stackTable(`${plan.gallons} gallons or ${plan.prepGallons}`, ['Factor', `${plan.gallons}-gallon bucket`, `${plan.prepGallons}-gallon bucket`], [
      ['Yield per bucket', 'Lower; easier to stagger', 'Higher, if it succeeds'],
      ['Yield per kilogram of dry substrate', 'Not inherently lower', 'Not inherently higher'],
      ['Handling', 'Easy to lift, weigh and drain', 'Heavier; takes more storage'],
      ['Water and heat', 'Can dry faster; less heat builds up', 'Holds more moisture; watch the core temperature'],
      ['If it’s contaminated', 'A smaller batch is lost', 'More substrate is lost'],
      ['Your decision', 'Chosen for both species', 'Kept undrilled for mixing and soaks']
    ])}
    ${stackTable('Other species you considered', ['Species', 'Fit for a side-hole bucket', 'In the kitchen'], [
      ['Pearl oyster', 'Excellent; first choice', 'An everyday, versatile mushroom'],
      ['Lion’s mane', 'Promising on hardwood, with fewer openings', 'Fibrous, seafood-like texture'],
      ['Black pearl king oyster', 'Promising but strain-dependent; a seller may call for sterile sawdust', 'Thick, meaty stems; a possible third culture'],
      ['Pink oyster', 'Excellent on straw; fruits warmer', 'A different flavor and color; short shelf life'],
      ['Elm oyster (<i>Hypsizygus ulmarius</i>)', 'Promising on straw; less bucket evidence', 'Fleshier; a different genus'],
      ['Chestnut (<i>Pholiota adiposa</i>)', 'Moderate; sterile wood is better', 'Nutty, with crunchy stems'],
      ['Pioppino, king trumpet', 'Usually better fruited from the top', 'Firm, distinctive texture'],
      ['Shiitake, maitake, wine cap', 'Less suited to an indoor side-hole bucket', 'Distinct; wine cap does better outdoors']
    ])}
    <p>Pearl and blue oyster are both <i>${R.parent.latin}</i>, but strains differ, so check your strain’s temperatures. Blue oyster study numbers are useful, not pearl-specific. A third culture is optional, not a purchase. <a href="#mushroom-tiers">Compare more species</a></p>
  </section>`;
}

function equipmentSection(state) {
  const liters = (plan.gallons * 3.785411784).toFixed(2);
  return `<section class="lab-section">
    ${heading('equipment', 'What the four buckets need, what your shopping list says you have, and how to drill each species.')}
    ${stackTable('Equipment', ['Item', 'What you need', 'On your list'], [
      ['Food-grade buckets with lids', `${pailCount} × ${plan.gallons} US gallons (${liters} L each), HDPE, new or with a food-only history: ${inWords(plan.buckets.length)} in use and ${inWords(plan.spares)} spares`, `${onList(state, ['bucket-2'])}<br>${capital(inWords(pailCount))} from Walmart with Lowe’s lids: ${money(pailCount * price('bucket-2'))}. Lowe’s own food-grade pails with the same lids: ${money(pailCount * lowesSmallEach)}. Amazon’s six-pack delivered: ${money(amazonSixPack.cents)}. Azure’s four, with lids and shipping: ${money(withDropShipping(azureCents(azureElsewhere, ['pails', 'pail', 'pail-lids'])))}, so they’re <a href="#purchase/azure">left out of your Azure order</a>.`],
      ['Undrilled bucket', `1 × ${plan.prepGallons} US gallons with a lid, food-grade if it touches substrate. For mixing, soaks and the bath between flushes, and for the pellets’ boiling water if you skip the pot: plastic pails are rated well below boiling, so stand it where it will stay before you pour and leave it until it cools.`, `${onList(state, ['bucket', 'bucket-lid'])}<br>Azure’s 90 mil pail and lid come to ${money(withDropShipping(azureCents(azureElsewhere, ['pail-5', 'pail-5-lid'])))} with shipping, so they’re <a href="#purchase/azure">left out of your Azure order</a> too.`],
      ['Heat-rated pot with a lid', `For the heat hold: a stock pot big enough for a batch (it fills most of a ${plan.gallons}-gallon bucket), or your canner’s pot used as a plain pot. Or skip it and <a href="#bucket-plan/prep">pour into the undrilled bucket</a>.`, 'Your own'],
      ['Drill and bits', `A ${oyster.holeIn}-inch bit, a ${lion.holeIn}-inch hole saw, and an optional ${plan.drainIn}-inch bit for drains`, 'Your own'],
      ['Reusable clear covers', '4 thick, washable clear bags, or clear vented totes', onList(state, ['clear-bag'])],
      ['Plain hardwood pellets', 'Untreated, with nothing added', onList(state, ['hardwood'])],
      ['Gram scale', 'Digital, in 1 g steps', onList(state, ['scale'])],
      ['Probe thermometer', 'Measures the heat hold and checks the mix has cooled', onList(state, ['probe'], 'The measured hold needs one. <a href="#bucket-plan/prep">The fallback without one</a>')],
      ['Hygrometer', `Reads the humidity at the buckets (aim for ${plan.humidity})`, onList(state, ['hygrometer'], '<a href="#bucket-plan/fruit">How to judge by the mushrooms instead</a>')],
      ['Sprayer', 'Mists the bag walls and the air', onList(state, ['mister'])],
      ['Trays, mesh bag, labels', '4 washable drip trays, a mesh draining bag for straw, and labels', 'Your own'],
      ['Spawn equipment', 'Reusable jars, filtered lids, culture tools and pressure sterilization', onList(state, ['mason-jars', 'lid-filters', 'canner', 'rye-azure'])],
      ['Optional', 'Micropore tape, for a comparison; removable, washable filter plugs', 'Not on the list']
    ])}
    ${sub('holes', 'Drill each species its own way')}
    ${steps([
      [`${R.parent.name}: ${oysterIds.join(', ')}`, `Drill <strong>${oyster.holes} side holes, ${oyster.holeIn} inch (${oyster.holeMm} mm)</strong>, in two staggered rows around the wall. Keep them well clear of the base and rim, with room between for clusters to spread. This is a scaled-down pattern, not UW’s, which uses many smaller holes.`],
      [`${R.second.name}: ${lionIds.join(', ')}`, `Drill <strong>${lion.holes} side holes, ${lion.holeIn} inches (${lion.holeMm} mm)</strong>, opposite each other, about halfway up. Fewer openings are meant to concentrate the clusters and lose less water. If the open holes dry out, try smaller holes or washable filter plugs.`],
      ['Drill and finish', 'Mark the pattern and hold the empty bucket firmly. Drill away from your hands. Deburr every hole, clear out the shavings and check for cracks.'],
      ['Drains, if you want them', `A few ${plan.drainIn}-inch holes in the base and a washable drip tray help if you plan to soak. If you leave the base whole, tip the bucket and drain it through the side holes after a soak.`],
      ['Wash, sanitize and label', 'Wash and sanitize the bucket and lid, then drain and dry them as the product label says. Label each bucket with its species and ID.']
    ])}
    <p>Never pressure-cook an ordinary HDPE bucket. Boiling water goes only into the undrilled bucket, for the pellets, <a href="#bucket-plan/prep">stood where it will stay and left until it cools</a>. Keep each species to its own hole pattern; lids and covers can swap after cleaning. Skip any bucket that once held paint, chemicals or anything unknown.</p>
    ${sourcesLine('bucket', 'reusableBucketTrial', 'caryPail', 'caryPail2')}
  </section>`;
}

function recipeSection() {
  const scale = [pelletsG, 800, 600].map(pellets => {
    const hydrated = pellets * hydratedG / pelletsG;
    return [grams(pellets), grams(hydrated - pellets), grams(spawnFor(oyster, hydrated)), grams(spawnFor(lion, hydrated))];
  });
  return `<section class="lab-section">
    ${heading('recipe', 'What to grow on, the recipe by weight, how to scale it, and the heat step.')}
    ${stackTable('Substrates compared', ['Substrate', R.parent.name, R.second.name], [
      ['Plain hardwood pellets', 'Good shared default · <strong>chosen</strong>', 'Preferred low-tech trial · <strong>chosen</strong>'],
      ['Chopped wheat straw (not hay)', 'Established and often cheap · optional trial', 'Not preferred here'],
      ['Sterilized, supplemented hardwood', 'Good; more input and work', 'The more established, reliable route'],
      ['Master’s mix (hardwood and soy hulls)', 'Potential high yield; must be sterilized', 'Potential high yield; must be sterilized'],
      ['Coco coir', 'Not the main substrate', 'Not recommended as the main substrate']
    ])}
    ${table('Per bucket, by weight', ['Weigh out', R.parent.name, R.second.name], [
      ['Plain hardwood pellets, as bought', grams(pelletsG), grams(pelletsG)],
      ['Water', `${grams(waterG)} (≈${waterG / 1000} L)`, `${grams(waterG)} (≈${waterG / 1000} L)`],
      ['Hydrated wood before spawn', grams(hydratedG), grams(hydratedG)],
      ['Fully colonized grain spawn', `${grams(spawnFor(oyster))} · ${oyster.spawnPercent}%`, `${grams(spawnFor(lion))} · ${lion.spawnPercent}%`],
      ['Total as packed', grams(hydratedG + spawnFor(oyster)), grams(hydratedG + spawnFor(lion))]
    ])}
    <p>Spawn rates are spawn wet weight ÷ hydrated wood before spawn, not a share of the final mix. Added water is ${number(addedWaterPercent)}% of the hydrated weight. If the pellets already hold 8% moisture, the mix lands near ${number(addedWaterPercent + 100 * 0.08 * pelletsG / hydratedG)}% before any drainage.</p>
    <p><strong>For any amount of dry pellets P:</strong> water = ${factor(waterG / pelletsG)} × P; ${oysterName} spawn = ${factor(spawnFor(oyster) / pelletsG)} × P; ${lionName} spawn = ${factor(spawnFor(lion) / pelletsG)} × P. One bucket of each species takes ${grams(2 * pelletsG)} of pellets and ${grams(2 * waterG)} of water, with each species’ spawn weighed separately. ${grams(waterG)} of water is about ${(waterG / 236.6).toFixed(1)} US cups; weigh it for repeat batches.</p>
    ${table('If the mix won’t fit, scale down', ['Dry pellets', 'Water', `${R.parent.name} spawn`, `${R.second.name} spawn`], scale, true)}
    <p>Don’t ram dense sawdust into a bucket. Dry-fit the cooled mix before spawning, and if it crowds the lid, weigh what fits and use the matching row.</p>
    ${sub('prep', 'Heat-treat the pellets: a measured trial')}
    ${steps([
      ['Weigh and set up', 'Use plain hardwood pellets with nothing added or treated. Weigh them into a heat-rated pot with a lid, or into the undrilled bucket for the pour below, and weigh out the drinking water.'],
      ['Hydrate and hold', `Pour the water in just off the boil, stir, cover, and push the probe into the middle. Hold the core at <strong>${plan.holdF} °F (${plan.holdC} °C) for about ${plan.holdHours} hours</strong>. Wrap the pot in towels to slow the cooling, and warm it gently, stirring, if it drops out of range early. Note the core temperature at the start, every half hour and at the end. Cornell’s most efficient straw method works the same way: bring the bath to 180 °F, turn off the heat and cover it, and it stays in range for about two hours.`],
      ['Or pour it in the bucket', `Stand the undrilled ${plan.prepGallons}-gallon bucket, pellets in, where it will stay, on the floor or in the tub. Pour the water in just off the boil, stir, push the probe into the middle, and rest the lid on top without snapping it down: a sealed lid sucks down hard as it cools. Wrap the bucket in towels or stand it in a cooler, and log the core as above. Plastic pails are rated well below boiling, so don’t lift or carry the bucket until it’s cool. It can’t be rewarmed, so if the core drops below ${plan.holdF.split('–')[0]} °F early, log the shorter hold. Once it’s cool, mix in the spawn in the same bucket.`],
      ['No probe yet?', 'The first plan’s way still treats the pellets: boiling water, covered, cooled overnight. Log it as unmeasured, since you won’t know the temperature or time it reached.'],
      ['Cool, then check', 'Let it cool to room temperature with the lid on, typically overnight. Spawn only once it’s cool and no water is standing; drain and record anything that pools. It should feel evenly damp and hold together lightly when squeezed.'],
      ['Keep it plain', 'No bran, soy hulls or coffee grounds in this low-tech trial: richer mixes contaminate more easily and normally go in sterilizable, filtered containers. If the heat step fails again and again, switch to a documented sterilized-hardwood method. Field &amp; Forest recommends sterilized sawdust or pellets for lion’s mane.']
    ])}
    <p>This hold adapts a straw pasteurization benchmark; it is not a tested pellet protocol. Field &amp; Forest’s low-tech oyster blocks use boiling water on fuel pellets the same way.</p>
    ${sourcesLine('cornellMethods', 'ffOysterDiy', 'ffLionGrain', 'caryPail', 'caryPail2')}
  </section>`;
}

function packSection() {
  return `<section class="lab-section">
    ${heading('pack', 'Six steps from a clean culture to a closed, labeled bucket. They work with bought grain spawn too.')}
    <ol class="steps">
      <li><h3>Start from a culture you can name</h3><p>Your ${R.parent.code} clone of the ${oysterName} kit, ${R.second.code} once you have it, a bought culture, or bought grain spawn. Check purity on agar where you can: liquid culture can hide contamination. <a href="#plan/clone">Clone day</a> · <a href="#plan/bank">Bank the clone</a> · <a href="#plan/working">Working culture</a></p></li>
      <li><h3 id="bucket-plan-spawn">Make grain in jars</h3><p>Hydrate rye or millet in quart jars with filtered lids, then run them in your 15 psi canner for ${R.grainJar.cannerMinutes} minutes, up to ${R.grainJar.cannerQuarts} quarts a load. Your 6-quart Instant Pot Pro reaches ${R.pot.psi}, not 15 psi, so don’t assume a short cycle there does the same job. Bought, clean spawn makes a useful control for the first run. For rye, about ${grams(dryGrainFor(spawnFor(oyster)))} dry hydrates to a ${oysterName} bucket’s ${grams(spawnFor(oyster))} of spawn and about ${grams(dryGrainFor(spawnFor(lion)))} to a ${lionName} bucket’s ${grams(spawnFor(lion))} at the calculator’s rye target, with nothing to spare, so cook a little more. A quart jar takes about ${R.grainJar.quartRyeMinG}–${R.grainJar.quartRyeMaxG} g of dry rye, so plan ${jarsInWords(quartJarsFor(dryGrainFor(spawnFor(oyster))))} for a ${oysterName} bucket and ${jarsInWords(quartJarsFor(dryGrainFor(spawnFor(lion))))} for a ${lionName} bucket, plus the control jar. <a href="#calculators/grain">Grain jar hydration</a></p></li>
      <li><h3>Inoculate and let it colonize</h3><p>Inoculate the cooled grain in the still-air box and let it colonize all the way through. Lion’s mane growth can be fine and faint. Reject any jar with mold, wet or slimy patches, or growth that looks wrong; a suspect jar stays shut. <a href="#fix/grain">Grain problems</a></p></li>
      <li><h3>Clean up and weigh</h3><p>Clean your hands, the worktop, the tools and the bucket. Have the substrate cooled and drained. Weigh substrate and spawn separately: <strong>${grams(spawnFor(oyster))} of spawn for a ${oysterName} bucket, ${grams(spawnFor(lion))} for ${lionName}</strong>.</p></li>
      <li><h3>Mix, pack and close</h3><p>Mix the spawn evenly through the substrate, or layer it, with spawn near the holes. Pack gently to close big air pockets without crushing it. Snap on the lid, label the bucket, set it on its tray and drape its cover.</p></li>
      <li><h3>Record it</h3><p>Write down the date, strain and culture code, wet and dry substrate weights, spawn lot and rate, the heat step’s temperature and time, and the cover. <a href="#bucket-plan/records">Where each goes in My grows</a></p></li>
    </ol>
    <p class="callout"><strong>The culture bank behind it.</strong> Early, checked copies of each culture stay in the vault. Working cultures (Jar A and Jar B) make the grain, and nothing from a grain jar or bucket goes back into the vault. Restart the working line from the vault rather than passing liquid culture on forever. The buckets don’t have to wait for the bank: bought spawn works too. <a href="#culture-bank">How the bank works</a></p>
    <p class="callout warn">Clean handling and a heat step are not sterile culture work. Never add hot substrate to live spawn. Never pressure-sterilize a sealed, unvented jar or an ordinary plastic bucket.</p>
    ${sub('vinegar', 'A published alternative: vinegar-treated pellets')}
    <p>A SARE farm project used 100 mL of vinegar per 10 lb (4.54 kg) of dry pellets, plus water equal in weight to the pellets. Per gallon bucket that is about ${grams(907)} of pellets, ${grams(907)} of water, 20 mL of vinegar and ${number(227)}–${grams(454)} of rye spawn, placed at three rings of tack-size holes about 1 cm apart. The report doesn’t give the vinegar’s strength, so this describes the trial rather than a tested recipe. Your hot-water step avoids handling acid and doesn’t copy it.</p>
    ${sub('straw', 'Optional: straw for pearl oyster')}
    <p>Use clean, dry wheat straw, not hay, chopped to roughly ${straw.chopIn} inches. Submerge it in a heat-rated vessel and hold ${plan.holdF} °F for at least ${plan.holdHours} hours, checking the temperature in the straw itself (Cornell’s hot-water method). Lift it out in a clean mesh bag and drain it until damp but not dripping. Cool it, weigh the drained straw, and add ${straw.spawnPercent}% wet grain spawn as your starting rate. Straw doesn’t take up water the way pellets do, so weigh rather than assume.</p>
    ${sourcesLine('reusableBucketTrial', 'cornellMethods', 'outGrowGrainJars')}
  </section>`;
}

function fruitSection(state) {
  const noHygrometer = gearStatus(state, 'hygrometer') === 'skip';
  return `<section class="lab-section">
    ${heading('fruit', 'Tape-free colonization under a loose cover, then fruiting conditions both species share.')}
    ${steps([
      ['Cover it loosely', 'Drape a clean, thick clear bag loosely over each closed bucket. Leave the bottom open or cut a few slits; never seal or tie it. A clean, vented tote works too.'],
      ['Keep it warm and still', `Incubate near <strong>${plan.colonizeF} °F (${plan.colonizeC} °C)</strong>, away from sun, heaters and drafts. Don’t mist the substrate while it colonizes, and don’t let condensation pool.`],
      ['Watch through the holes', `Look through the side holes rather than opening the lid. Lion’s mane growth is finer and harder to see than oyster’s. Allow about ${plan.colonizeWeeks} weeks, longer if the strain or temperature needs it. If you see spreading green mold or smell something sour, keep it closed and take it out of the grow area. <a href="#fix/colonizing">Colonization problems</a>`],
      ['Switch to fruiting', 'When it’s well colonized or healthy pins appear, open the cover for more air and move to fruiting conditions. The lid stays on.']
    ])}
    ${sub('covers', 'Cover options')}
    ${table('Covers compared', ['Cover', 'Use and trade-offs'], [
      ['Loose bag only · <strong>chosen</strong>', 'Reusable and holds moisture, but it isn’t a filter. UW drapes a loose bag over oyster buckets of wood chips. For lion’s mane it’s still a trial.'],
      ['Micropore tape only', 'A common oyster-guide method: breathable tape over the holes, not a sterile barrier. It comes off at fruiting.'],
      ['Tape and a loose bag', 'Some growers use both. Watch the air and condensation; it means more waste and handling.'],
      ['Removable plugs', 'A possible washable option; how well they clean and perform is untested.'],
      ['Bare holes', 'Simplest, but they can dry out. SARE used many tack-size holes, not large open ones.']
    ])}
    ${table('Fruiting conditions to start from', ['Factor', 'Starting setting'], [
      ['Temperature', `${plan.fruitF} °F (${plan.fruitC} °C) for both; follow your strain’s guidance. Oyster may tolerate ${oyster.toleratesF} °F and lion’s mane ${lion.toleratesF} °F.`],
      ['Humidity', `About ${plan.humidity} RH, and ${plan.humidityNear} near the holes at first, without keeping the mushrooms wet.`],
      ['Air and light', 'Plenty of fresh air and diffuse light. No direct sun, and never an airtight bag.'],
      ['Misting', 'Mist the bag walls or the air around the bucket with drinking water. Keep the bag off the clusters and don’t let water pool.']
    ])}
    <p>Field &amp; Forest lists ${R.second.fruitF} °F and ${R.second.humidity} humidity for its lion’s mane blocks; your strain’s guidance wins. A tote without enough fresh air grows misshapen mushrooms even at the right humidity, so open up if oysters grow long stems with tiny caps or lion’s mane branches without teeth. Check morning and evening. Keep the buckets out of the bedroom: oyster spores are a known allergen.</p>
    ${noHygrometer ? '<p class="help">Your list has the hygrometer as not buying, so read the mushrooms instead: dry, cracked caps or a dry, yellowing mane mean too dry; surfaces that stay wet or water that pools mean too wet.</p>' : ''}
    ${sourcesLine('bucket', 'reusableBucketTrial', 'ffLionBlocks', 'co2Shape', 'sporeAllergy')}
  </section>`;
}

function harvestSection() {
  return `<section class="lab-section">
    ${heading('harvest', 'When to pick, how many flushes to expect, and when a soak helps.')}
    ${steps([
      [R.parent.name, 'Pick the cluster when the caps have opened but before the edges turn up hard, and before heavy spore drop.'],
      [R.second.name, 'Pick once the teeth are well formed and the head is still fresh, before it yellows or dries.'],
      ['Cut, weigh and store', 'Twist or cut off the whole cluster cleanly, and pick off loose bits without gouging the substrate. Weigh each flush fresh, refrigerate it promptly and cook it before eating. Throw out anything that looks contaminated or spoiled. <a href="#after-harvest">Store the harvest</a>']
    ])}
    ${stackTable('A rough timeline from inoculation', ['Stage', 'Weeks', 'What to do'], [
      ['Colonization', plan.colonizeWeeks, 'Check growth and watch for contamination'],
      ...[['First flush', 'Usually the largest; record its fresh weight'], ['Second flush', 'Expect less; check the moisture'], ['Third flush', 'Optional, if it’s healthy and worth it']]
        .map(([stage, what], i) => [stage, plan.flushWeeks[i].join('–'), what]),
      ['Fourth or later', '9+', 'Possible; not counted on']
    ])}
    <p>The estimate is ${oyster.flushes} flushes for ${oysterName} and ${lion.flushes} for ${lionName}, with more possible. The SARE bucket project found repeat harvests often too small to be worth the contamination risk, so don’t count on a set number or timing.</p>
    ${sub('reuse', 'Soak between flushes, only if needed')}
    ${steps([
      ['Decide', `Skip the soak if the substrate is still moist and pins are forming. Soak only if it’s visibly dry or much lighter, in fresh, cool drinking water in the clean ${plan.prepGallons}-gallon bucket.`],
      ['Submerge', 'Sink the bucket with its holes under water, with a clean weight only if you need one. Never soak a moldy or suspect bucket, and never share soak water between buckets.'],
      ['Time it', `Try <strong>${oyster.soakMin} minutes for ${oysterName}</strong> and check; longer soaks are reported for straw but aren’t needed. Start <strong>${lionName} at ${lion.soakMin} minutes</strong>: North Spore warns its blocks can break apart if soaked too long.`],
      ['Drain it', 'Lift it out carefully, tip it and drain it until it stops dripping, so no water sits in the base. Then put it back in fresh air and humidity.'],
      ['Retire it', 'If a bucket stops producing, gets contaminated or stays idle in good conditions, empty it, clean it and start again.']
    ])}
    <p>Weigh before and after each harvest and soak. Weight lost includes the mushrooms, evaporation and what the fungus uses up, so it isn’t a direct measure of missing water. Don’t replace every lost gram.</p>
    ${sourcesLine('second', 'kitRehydration', 'reusableBucketTrial')}
  </section>`;
}

function yieldSection() {
  const ratio = species => `${number(100 * species.totalG[0] / pelletsG)}–${number(100 * species.totalG[1] / pelletsG)}%`;
  return `<section class="lab-section">
    ${heading('yield', 'What the farm studies measured, your planning targets, and what a harvest makes in the kitchen.')}
    ${stackTable('Measured results', ['Evidence', 'Result', 'How to read it'], [
      ['SARE reusable buckets', `About 50% biological efficiency on average, from ${grams(907)} of dry pellets per 1-gallon bucket`, `Roughly ${grams(454)} a bucket, pooled across species. Vinegar-treated pellets; small second flushes.`],
      ['SARE bag trial, oak pellets', `Blue oyster ${grams(358)}; lion’s mane ${grams(271)}; first flush`, `Lion’s mane at about ${Math.round(100 * 271 / 358)}% of oyster by fresh weight. Bags, not buckets.`],
      ['SARE bag trial, hemp', `Blue oyster ${grams(520.2)}; lion’s mane ${grams(315.2)}`, 'Hemp looks promising but isn’t in this first trial.']
    ])}
    ${table(`Planning targets per successful ${plan.gallons}-gallon bucket`, ['Per bucket', R.parent.name, R.second.name], [
      ['First flush', range(oyster.firstG), range(lion.firstG)],
      ['Second flush', range(oyster.secondG), range(lion.secondG)],
      ['Total', range(oyster.totalG), range(lion.totalG)],
      ['Productive flushes', oyster.flushes, lion.flushes],
      ['Harvest ÷ dry pellets', ratio(oyster), ratio(lion)]
    ])}
    <p>With ${inWords(oysterIds.length)} buckets of each species, plan on <strong>${kg(cycleG[0])}–${kg(cycleG[1])} kg (${lb(cycleG[0])}–${lb(cycleG[1])} lb) per successful ${inWords(plan.buckets.length)}-bucket cycle</strong>. A failed bucket can give nothing. Earlier rough estimates ran up to 800 g of lion’s mane a bucket; use these more conservative targets until you have your own weights. Formal biological efficiency also counts the spawn’s dry weight; this ratio uses the dry pellets alone so batches compare.</p>
    ${table('Lion’s mane in the kitchen', ['Dish', 'Fresh lion’s mane'], [
      ['Soup for four', '250–450 g'], ['Garlic-butter mushrooms for two', '150–200 g'], ['Pasta for four', '250–350 g'],
      ['Crab-style cakes', '300–450 g'], ['Two mushroom steaks', '300–400 g'], ['Stir-fry', '200–300 g']
    ])}
    <p>So one lion’s mane harvest is worth a meal. For a bigger one, combine it with oyster or keep it in the fridge briefly. <a href="#after-harvest">After the harvest</a> · <a href="#recipes">Recipes</a></p>
    ${sourcesLine('reusableBucketTrial', 'pelletTrial')}
  </section>`;
}

function cleanSection() {
  const fromStock = [[100, 'Routine sanitizer, if labeled'], [200, 'Preferred no-rinse trial, if labeled'], [500, 'As the label directs'], [1000, 'Disinfection, as labeled'], [2000, 'Stronger disinfection, as labeled']]
    .map(([ppm, use]) => [`${number(ppm)} ppm`, ml(ppm / 2000 * 1000), ml(1000 - ppm / 2000 * 1000), use]);
  const fromBottle = [5, 6, 7.5, 8.25].map(percent => [`${percent}%`, `${number(percent * 10000)} ppm`, ml(200 / (percent * 10000) * 1000), ml(2000 / (percent * 10000) * 1000)]);
  return `<section class="lab-section">
    ${heading('clean', 'What each surface needs, the routine after every bucket, and bleach by the milliliter.')}
    <p>The outer bag doesn’t need to be sterile. A clean bag slows drying and keeps dust off, but it isn’t a filter. Wash a dirty cover with dish soap and drinking water, then rinse it and air-dry it. Sanitize between batches if you like, and disinfect after contamination. Never spray bleach on growing mushrooms, live mycelium or substrate.</p>
    ${table('What each thing needs', ['Task', 'Approach'], [
      ['Routine hard surfaces, buckets and lids', `${plan.sanitizerPpm} ppm available chlorine, only if the product label allows no-rinse use on food-contact surfaces; otherwise follow the label.`],
      ['Reusable bag', 'Soap, rinse and dry; a compatible, label-approved sanitizer if you want one.'],
      ['Equipment that grew mold', 'Clear off the organic matter, then use an EPA-registered product whose label claims, strength and contact time fit; rinse if the label says to.'],
      ['Grain jars and culture media', 'Their own tested sterilization. Dilute bleach doesn’t replace it.']
    ])}
    ${sub('routine', 'After every bucket')}
    ${steps([
      ['Empty it', 'Empty the spent substrate and keep it apart. Take a contaminated bucket outside if you can, without stirring up spores indoors. Bag and bin contaminated material; compost only healthy spent substrate.'],
      ['Scrub and rinse', 'Scrub off all substrate and mycelium with detergent, including the hole edges and lid grooves. Rinse off all the soap.'],
      ['Sanitize', 'Mix a fresh, label-approved solution and keep every compatible surface wet for the label’s contact time. Don’t let it dry before then.'],
      ['Rinse or air-dry', 'If the label allows no-rinse food-contact use at that strength, drain and air-dry. Otherwise rinse with drinking water as directed, and dry. To disinfect, follow the label’s strength, organisms, contact time and food-contact rinse.'],
      ['Handle it safely', 'Label mixed solutions and make them fresh each day. Ventilate, and wear gloves and eye protection. Never mix bleach with vinegar, ammonia, acids or other cleaners, and rinse well between different chemicals.']
    ])}
    ${sub('bleach', 'Bleach dilutions')}
    <p>If you keep a 2,000 ppm stock solution, make 1 liter of each strength like this (C1 × V1 = C2 × V2). Use drinking water, check the strength with chlorine test strips, and don’t trust an old solution of unknown strength.</p>
    ${table('1 liter from a 2,000 ppm stock', ['Target', 'Stock', 'Water', 'Use'], fromStock, true)}
    ${table('Straight from the bottle: bleach, then water to 1 liter', ['Bottle strength', 'About', 'For 200 ppm', 'For 2,000 ppm'], fromBottle, true)}
    <p>These are approximate. Real strength depends on the formula, its density, its age and the label, and the numbers don’t replace label directions. Use plain, unscented household bleach, which the CDC puts at 5–9% sodium hypochlorite, not a splashless or scented kind unless it’s labeled for the job. No-rinse depends on the product and the use; reaching 200 ppm doesn’t make it so.</p>
    ${sourcesLine('chlorineSanitation', 'cdcBleach')}
  </section>`;
}

function fixSection() {
  return `<section class="lab-section">
    ${heading('fix', 'What a symptom usually means, and what to do about it.')}
    ${table('Troubleshooting', ['What you see', 'Likely cause and what to do'], [
      ['Oyster: long stems, tiny caps', 'Too much CO₂. Give more fresh air and keep the humidity up.'],
      ['Lion’s mane: coral-like branches', 'Possibly CO₂ building up. Give more air.'],
      ['Dry, cracked oyster caps; a dry, yellow mane', 'Low humidity, harsh airflow or overripe. Raise the humidity and pick on time.'],
      ['Pooling water or slimy substrate', 'Too wet, or contamination. Drain it, stop soaking it, and isolate a suspect bucket.'],
      ['Green, black or pink mold, or a bad smell', 'Isolate and retire the bucket. Don’t eat suspect mushrooms, sniff closely or scrape off the mold to save a crop.'],
      ['Slow colonization', 'Check the strain’s temperature, the spawn, the moisture and the heat step. Don’t keep opening it.'],
      ['A small second flush', 'Normal as the nutrients run down. Weigh it, check the moisture, and retire it if it stops paying.']
    ])}
    <p>Keep chemicals off food and substrate. Cleaning removes dirt, sanitizing reduces microbes, and disinfecting kills what the label names; none of them is sterilization. <a href="#fix/colonizing">Fix: colonizing</a> · <a href="#fix/fruiting">Fix: fruiting</a></p>
    ${sourcesLine('co2Shape')}
  </section>`;
}

function trialSection() {
  const first = [oysterIds[0], lionIds[0]];
  return `<section class="lab-section">
    ${heading('trial', 'The first four buckets, the experiments that can follow, and what to record for each.')}
    ${stackTable('Your first four buckets', ['ID', 'Species', 'Substrate', 'Cover', 'Start'], plan.buckets.map(id => [
      `<code>${id}</code>`, id.startsWith('L') ? R.second.name : R.parent.name, 'Plain hardwood', 'Reusable loose bag',
      first.includes(id) ? 'First pair, together' : `${plan.staggerWeeks} weeks later`
    ]))}
    <p>Start one of each species together, then the second pair about ${plan.staggerWeeks} weeks later, to spread the harvests for meals. To compare treatments instead, start matched buckets the same day. Straw against wood is a separate test from tape against bag: change one thing at a time. One bucket per treatment is exploratory, so repeat it before drawing conclusions.</p>
    <ul class="handbook-list">
      <li><strong>Substrate test:</strong> two ${oysterName} buckets on hardwood against two on straw. Match the spawn lot, dry substrate weight, room and heat step as closely as you can, and record the real hydration.</li>
      <li><strong>Cover test:</strong> bag only against micropore tape, within each species, with the same holes and substrate. Use duplicate buckets or repeat across cycles, and compare contamination, weight loss, days to the first harvest and total yield.</li>
    </ul>
    <p>The <a href="#trials">Trials</a> page pairs two batches and compares them for you.</p>
    ${sub('records', 'What to record, and where it goes')}
    ${table('One record per bucket, in My grows', ['Record', 'Where it goes in My grows'], [
      ['Bucket ID, species, strain, culture lot', 'Batch name (start it with the ID), Strain, Method and Culture it came from'],
      ['Substrate: dry, water and hydrated grams', 'The weigh-out sheet on the bucket’s card: dry pellets and boiling water, which it adds up'],
      ['Spawn and packed grams', 'The weigh-out sheet: grain spawn and packed weight'],
      ['Heat step: core temperature and time', 'Notes'],
      ['Inoculation date, cover, hole design', 'Bucket packed, and Notes'],
      ['Colonizing and fruiting temperatures, humidity', 'Notes'],
      ['Colonized, pinning and harvest dates', 'Stage, First pins, and each harvest’s date'],
      ['Fresh grams per flush and in total', 'Each harvest’s fresh weight and flush number; My grows adds them up by flush and in total'],
      ['Weights before and after a soak, soak time', 'Notes'],
      ['Contamination, retirement date', 'Stage (Lost or Finished), If lost, the cause, and Notes']
    ])}
    ${pelletBagKg ? `<p>Track the cost per batch: pellets, grain, power, water, cleaning and a share of the equipment. Your pellet pick is ${money(price('hardwood'))} for ${pelletBagLb} lb (${pelletBagKg.toFixed(2)} kg): about ${money(price('hardwood') / pelletBagKg)} a kilogram, or ${Math.floor(pelletBagKg * 1000 / pelletsG)} buckets at ${grams(pelletsG)} each before waste. Enter each bucket’s Total batch cost in My grows for a cost per pound.</p>` : ''}
  </section>`;
}

function evidenceSection() {
  const notes = [
    ['bucket', 'a loose plastic cover with no tape, over oyster buckets of wood chips.'],
    ['reusableBucketTrial', 'gallon buckets, rye spawn and vinegar-treated pellets; about 50% efficiency pooled across species; labor and summer contamination were the limits.'],
    ['pelletTrial', 'first-flush bag trials, with 20 blue oyster bags and 32 lion’s mane bags on each unsupplemented substrate.'],
    ['ffLionGrain', 'the spawn seller’s case for sterilized sawdust or pellets for lion’s mane, and its spawn rate. It stands in for the North Spore spawn page the handbook cited.'],
    ['cornellMethods', 'the hot-water straw benchmark the heat hold adapts.'],
    ['second', 'a short lion’s mane soak, written for commercial blocks rather than buckets.'],
    ['chlorineSanitation', 'food-contact chlorine guidance, where the label and the strength matter.'],
    ['cdcBleach', 'a fresh dilution, cleaning first, and safe handling.']
  ];
  return `<section class="lab-section">
    ${heading('evidence', 'The sources behind the handbook, what each is good for, and the limits.')}
    <ul class="handbook-list">${notes.map(([key, note]) => `<li>${link(key)}: ${note}</li>`).join('')}</ul>
    <p>Left out: a hobby forum post about a lion’s mane bucket on plain pellets, a supplier’s micropore tape page, and other hobby yields (340 g of lion’s mane per bucket, 900 g from a 2.5-gallon oyster bucket, about 2,071 g from a 5-gallon one). None was checked again, and none is used as a target.</p>
    <p class="callout warn"><strong>Key limit.</strong> No controlled side-by-side study was found for these exact ${plan.gallons}-gallon designs, or for tape against a bag alone. SARE used vinegar and smaller holes; this heat step, these large holes and this cover are an adaptation. If lion’s mane proves unreliable, keep oysters in buckets and grow lion’s mane on sterilized hardwood blocks.</p>
  </section>`;
}

function logSection() {
  return `<section class="lab-section">
    ${heading('log', 'How this page changes, and every revision so far.')}
    <p>This is the living copy of your handbook. After each batch, compare the results in <a href="#grows">My grows</a> with the targets above, then change the amounts or steps here and log the reason in the <a href="#decision-log">Decision log</a>. Keep old batch entries, so the next round has something to beat.</p>
    ${handbookRevisions.map(([iso, text]) => `<p><strong>${displayDate(iso)}.</strong> ${text}</p>`).join('')}
  </section>`;
}

export function bucketPlanPage(state) {
  return docLayout(toc('bucket-plan', 'Bucket handbook sections', sections), [
    setupSection(state), speciesSection(), equipmentSection(state), recipeSection(), packSection(), fruitSection(state),
    harvestSection(), yieldSection(), cleanSection(), fixSection(), trialSection(), evidenceSection(), logSection()
  ].join(''));
}
