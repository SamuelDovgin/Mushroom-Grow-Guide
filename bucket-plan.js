// The bucket handbook (#bucket-plan): the living copy of the grower's Reusable Mushroom Bucket Handbook
// (December 5, 2026), for pearl oyster and lion's mane in four 2-gallon buckets. Every number comes from
// R.bucketPlan in route.js or is worked out from it, so a change there reaches every section. Your buckets'
// progress is read from the grow planner, and the equipment table from your statuses in my-gear.js. The hole data the species
// page shares (other bucket sizes, every species' verdict, the trial numbers) lives in bucket-holes.js.
import { R } from './route.js';
import { bagOpening, holeGroups, holeSizes, holeTrial, holeVerdicts, inchText, inches, openArea } from './bucket-holes.js';
import { holeLayout } from './plan-art.js';
import { slug as profileSlug } from './mushroom-tiers.js';
import { displayDate, escape, grams, gramsPerPound, methods, yieldOf } from './journal.js';
import { bucketBatch, bucketKind, flushesOf, stageLabel } from './planner-model.js';
import { dryGrainFor, quartJarsFor, recommendedGrainFor, substrateMix } from './calc.js';
import { catalog, money, price } from './cart.js';
import { amazonSixPack, lowesSmallEach, pailCount } from './best-buys.js';
import { azureCents, azureElsewhere, withDropShipping } from './local-pickup.js';
import { gearStatus, gearWords } from './my-gear.js';
import { link } from './tools.js';
import { docLayout, sectionHeading, sourcesLine, table, toc } from './ui.js';

const plan = R.bucketPlan;
const { pelletsG, waterG, oyster, lion, straw, holeTest } = plan;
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
  ['setup', 'Your setup'], ['species', 'Species and bucket size'], ['equipment', 'Equipment'], ['holes', 'Drilling the holes'],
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
  ['2026-12-20', 'A shelf fruiting chamber added as the next fruiting setup: a wire shelf wrapped in clear plastic, with a humidifier on a controller and a timed fan, for all four pails at once. The loose bag and misting stay until it runs.'],
  ['2026-12-10','Polyfill plugs and a spare-pail sleeve added as untried cover options; the loose bag stays the setup. The misting line now says how often.'],
  ['2026-12-08', `Holes settled for both species: ${oyster.holes} of ${oyster.holeIn} inch for ${R.parent.name.toLowerCase()}, in ${inWords(oyster.rows)} staggered rows, and ${lion.holes} of ${lion.holeIn} inch for ${R.second.name.toLowerCase()}, on opposite sides. A new section, Drilling the holes, gives the layout to scale, counts for other bucket sizes, a verdict for every species on the site and the evidence, and the trials gain a hole test for the spare pails.`],
  ['2026-12-07', `Six ${plan.gallons}-gallon pails now, ${inWords(plan.buckets.length)} in use and ${inWords(plan.spares)} spares. The pellets can take their boiling water in the undrilled ${plan.prepGallons}-gallon bucket instead of the pot, probed and logged the same way.`],
  ['2026-12-05', `Handbook adopted. Four buckets (${plan.buckets.join(', ')}), the undrilled ${plan.prepGallons}-gallon bucket, the measured heat hold, cover options, fruiting settings, flush and soak steps, planning targets, cleaning and bleach, troubleshooting and records all come from your handbook. First harvest data is pending.`],
  ['2026-12-04', `First plan recorded. The ${plan.gallons}-gallon buckets and the washable, untaped cover became the setup for both species, with starting fill weights, holes, spawn rates and temperatures.`]
];

// Your four buckets, matched to the grow planner's batches whose name starts with the bucket's ID (the rule is in planner-model.js):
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
  return stackTable('Your four buckets, from the grow planner', ['Bucket', 'Species', 'Now', 'Packed', 'Harvested', 'Target if it succeeds'], bucketEntries(state).map(({ id, name, species, grow }) => {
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
    <p class="help">The <a href="#grows">grow planner</a> shows the next bucket as a dashed row: add its grain there the day the prep begins, and the bucket itself the day you heat its pellets. It comes back for each new round once the last is finished or lost. A batch counts here if its label begins with the bucket’s ID (${plan.buckets.join(', ')}) and its method is ${oysterMethod} or ${lionMethod}. This table fills in from those batches.</p>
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
    <p>Pearl and blue oyster are both <i>${R.parent.latin}</i>, but strains differ, so check your strain’s temperatures. Blue oyster study numbers are useful, not pearl-specific. A third culture is optional, not a purchase. <a href="#mushroom-tiers">Compare more species</a> · <a href="#bucket-plan/hole-species">Holes for every species</a></p>
  </section>`;
}

function equipmentSection(state) {
  const liters = (plan.gallons * 3.785411784).toFixed(2);
  return `<section class="lab-section">
    ${heading('equipment', 'What the four buckets need, and what your shopping list says you have.')}
    ${stackTable('Equipment', ['Item', 'What you need', 'On your list'], [
      ['Food-grade buckets with lids', `${pailCount} × ${plan.gallons} US gallons (${liters} L each), HDPE, new or with a food-only history: ${inWords(plan.buckets.length)} in use and ${inWords(plan.spares)} spares`, `${onList(state, ['bucket-2'])}<br>${capital(inWords(pailCount))} from Walmart with Lowe’s lids: ${money(pailCount * price('bucket-2'))}. Lowe’s own food-grade pails with the same lids: ${money(pailCount * lowesSmallEach)}. Amazon’s six-pack delivered: ${money(amazonSixPack.cents)}. Azure’s four, with lids and shipping: ${money(withDropShipping(azureCents(azureElsewhere, ['pails', 'pail', 'pail-lids'])))}, so they’re <a href="#purchase/azure">left out of your Azure order</a>.`],
      ['Undrilled bucket', `1 × ${plan.prepGallons} US gallons with a lid, food-grade if it touches substrate. For mixing, soaks and the bath between flushes, and for the pellets’ boiling water if you skip the pot: plastic pails are rated well below boiling, so stand it where it will stay before you pour and leave it until it cools.`, `${onList(state, ['bucket', 'bucket-lid'])}<br>Azure’s 90 mil pail and lid come to ${money(withDropShipping(azureCents(azureElsewhere, ['pail-5', 'pail-5-lid'])))} with shipping, so they’re <a href="#purchase/azure">left out of your Azure order</a> too.`],
      ['Heat-rated pot with a lid', `For the heat hold: a stock pot big enough for a batch (it fills most of a ${plan.gallons}-gallon bucket), or your canner’s pot used as a plain pot. Or skip it and <a href="#bucket-plan/prep">pour into the undrilled bucket</a>.`, 'Your own'],
      ['Drill and bits', `A step bit with a ${oyster.holeIn}-inch step for ${oysterName} and a ${lion.holeIn}-inch step for ${lionName}, or a ${oyster.holeIn}-inch bit and a ${lion.holeIn}-inch hole saw, and an optional ${plan.drainIn}-inch bit for drains`, `${onList(state, ['step-bit'])}<br>The drill and the ${plan.drainIn}-inch bit are your own.`],
      ['Reusable clear covers', '4 thick, washable clear bags, or clear vented totes', onList(state, ['clear-bag'])],
      ['Plain hardwood pellets', 'Untreated, with nothing added', onList(state, ['hardwood'])],
      ['Gram scale', 'Digital, in 1 g steps', onList(state, ['scale'])],
      ['Probe thermometer', 'Measures the heat hold and checks the mix has cooled', onList(state, ['probe'], 'The measured hold needs one. <a href="#bucket-plan/prep">The fallback without one</a>')],
      ['Hygrometer', `Reads the humidity at the buckets (aim for ${plan.humidity})`, onList(state, ['hygrometer'], '<a href="#bucket-plan/fruit">How to judge by the mushrooms instead</a>')],
      ['Sprayer', 'Mists the bag walls and the air', onList(state, ['mister'])],
      ['Trays, mesh bag, labels', '4 washable drip trays, a mesh draining bag for straw, and labels', 'Your own'],
      ['Spawn equipment', 'Reusable jars, filtered lids, culture tools and pressure sterilization', onList(state, ['mason-jars', 'lid-filters', 'canner', 'rye-azure'])],
      ['Optional', 'Micropore tape, for a comparison; polyfill or removable filter plugs', 'Not on the list']
    ])}
    <p>Never pressure-cook an ordinary HDPE bucket. Boiling water goes only into the undrilled bucket, for the pellets, <a href="#bucket-plan/prep">stood where it will stay and left until it cools</a>. Keep each species to its own hole pattern; lids and covers can swap after cleaning. Skip any bucket that once held paint, chemicals or anything unknown. Where to drill each species is in <a href="#bucket-plan/holes">Drilling the holes</a>.</p>
    ${sourcesLine('bucket', 'reusableBucketTrial', 'caryPail', 'caryPail2')}
  </section>`;
}

// A small bar chart in HTML, so its text stays true size on a phone: one series in one color, every value printed at
// the end of its bar, and ± one standard deviation as a thin whisker where the study gives it. rows: [name, note,
// value, sd, label]. max is the scale, so two charts can share one.
function barChart({ id, title, subtitle, rows, max, note }) {
  const at = value => (value / max).toFixed(4);
  return `<figure class="en-chart en-tokens hb-chart" id="${id}">
    <figcaption class="en-chart-head"><strong>${title}</strong><span>${subtitle}</span></figcaption>
    <ul class="hb-rows">${rows.map(([name, extra, value, sd, label]) => `<li class="hb-row">
      <span class="hb-name">${name}${extra ? ` <small>${extra}</small>` : ''}</span>
      <span class="hb-track"><i class="hb-bar" style="--v:${at(value)}" aria-hidden="true"></i>${sd ? `<i class="hb-sd" style="--lo:${at(value - sd)};--hi:${at(value + sd)}" aria-hidden="true"></i>` : ''}<b class="hb-val" style="--at:${at(value + sd)}">${label}</b></span>
    </li>`).join('')}</ul>
    <p class="hb-note">${note}</p>
  </figure>`;
}

function holesSection() {
  const { wall } = plan;
  const [low, high] = oyster.rowsIn;
  // The room left under the rim at the depth the batch should pack to, deepest pack first: '3 to 4'.
  const rim = [wall.fillHighIn, wall.fillLowIn].map(fill => inchText(inches(wall.tallIn) - inches(fill))).join(' to ');
  const area = number(openArea(oyster.holes, oyster.holeIn));
  const twoDecimals = value => value.toFixed(2);
  // The bucket trial's two charts share one scale: the next 20 g above the highest mean plus its deviation.
  const trialRows = [...holeTrial.size, ...holeTrial.count];
  const trialMax = Math.ceil(Math.max(...trialRows.map(([, g, sd]) => g + sd)) / 20) * 20;
  const trialBars = (rows, name) => rows.map(([holes, g, sd, bodies]) => [name(holes), `${bodies.toFixed(1)} fruit bodies`, g, sd, `${twoDecimals(g)} g <small>± ${twoDecimals(sd)}</small>`]);
  const [bestSize] = [...holeTrial.size].sort((a, b) => b[1] - a[1]);
  const otherSizes = holeTrial.size.filter(row => row !== bestSize).map(([, g]) => g);
  const [kept, , , removed] = bagOpening;
  const [, , most, too] = holeTrial.count;
  const groupRows = ([id, title, note]) => `<tbody><tr><th class="hole-group" colspan="2" scope="rowgroup">${title} <small>${note}</small></th></tr>${Object.entries(holeVerdicts)
    .filter(([, [group]]) => group === id)
    .map(([name, [, verdict]]) => `<tr><th scope="row"><a href="#mushroom-tiers/${profileSlug(name)}">${name}</a></th><td>${verdict}</td></tr>`).join('')}</tbody>`;
  return `<section class="lab-section">
    ${heading('holes', 'Where to drill each species and why, other bucket sizes, every species on the site, and the evidence.')}
    ${steps([
      [`${R.parent.name}: ${oysterIds.join(', ')}`, `Drill <strong>${oyster.holes} holes of ${oyster.holeIn} inch (${oyster.holeMm} mm)</strong> in ${inWords(oyster.rows)} staggered rows of ${inWords(oyster.perRow)}. Center the lower row about ${low} inches above the base and the upper row about ${high} inches up, which keeps at least ${wall.coverIn} inches of packed mix above it even if your batch packs only ${wall.fillLowIn} inches deep. Holes in a row sit about ${oyster.apartIn} inches apart; shift the upper row half a space, so each hole is about ${oyster.nearIn} inches from its nearest neighbors. Nothing goes in the bottom ${wall.keepClearIn} inches or above the fill line. The workable range is ${oyster.holeRange} holes, and ${oyster.altIn} inch also has support; don’t go larger than ${oyster.holeIn} inch.`],
      [`${R.second.name}: ${lionIds.join(', ')}`, `Drill <strong>${lion.holes} holes of ${lion.holeIn} inch (${lion.holeMm} mm)</strong> on opposite sides, about ${lion.atIn} inches above the base: level with the oyster top row, a little above the middle of the mix, with at least ${wall.coverIn} inches of packed mix above. Pack the mix firm behind each hole, with no gap. Folk Fungi’s guide for this size of bucket cuts two holes of 1–2 inches on opposite sides, and block sellers cut 1-inch openings, so start at ${lion.holeIn} inch, where they agree: a bigger opening dries faster. A third hole, or a ${holeTest.lion.holeIn}-inch hole, is the first change worth testing.`],
      ['Mark it with a strip of paper', `Wrap a strip of paper around the pail, cut it to the circumference, fold it in ${inWords(oyster.perRow)} and mark the folds for the lower row. Slide the strip half a fold along for the upper row. For ${lionName}, fold it in half. For the other bucket sizes below, fold it in three, five or six.`],
      ['Mark the fill line', `Your batch is about three fifths of what fills this size of pail to the rim: Folk Fungi packs one to the top with 1,440 g of pellets, 2.2 L of water and 750–1,500 g of spawn. So expect your mix to sit ${wall.fillLowIn} to ${wall.fillHighIn} inches deep, ${rim} inches below the rim. That is an estimate from weights, not a measurement, so your first pack shows where it really sits: mark that line on the pail. If the mix ends less than ${wall.coverIn} inches above the top holes, make the next batch a little bigger rather than drilling again: every extra 100 g of pellets with its ${number(100 * waterG / pelletsG)} g of water adds roughly half an inch.`],
      ['Drill and finish', 'Mark the pattern and hold the empty bucket firmly. Drill away from your hands. With a <a href="#purchase/best-step-bit">step bit</a>, mark the step you want on the bit first, press lightly, and stop once that step is through the wall: the next one makes the hole ⅛ inch wider. Deburr every hole, clear out the shavings and check for cracks.'],
      ['Drains, if you want them', `A few ${plan.drainIn}-inch holes in the base and a washable drip tray help if you plan to soak. If you leave the base whole, tip the bucket and drain it through the side holes after a soak.`],
      ['Wash, sanitize and label', 'Wash and sanitize the bucket and lid, then drain and dry them as the product label says. Label each bucket with its species and ID.']
    ])}
    <div class="sg-figures sg-tokens">${holeLayout}</div>
    <p><strong>Why this pattern.</strong> The one controlled bucket trial of hole size and number found that a middle size and a middle count beat both ends. Published guides center on ½-inch holes 4–6 inches apart, and warn that bigger holes dry the substrate. The Almanac’s small bucket also takes two rows, one near the top and one two-thirds of the way down, in a bucket packed to the lid; yours sit lower because your batch stops ${rim} inches below the rim. On bags of straw, keeping the bag on with a few holes beat opening it up, and fewer, longer openings made bigger clusters, not a bigger harvest. For lion’s mane, Folk Fungi’s guide for a 2-gallon bucket of pellets cuts two holes of 1–2 inches on opposite sides, North Spore and Field &amp; Forest cut 1-inch openings in their blocks, and nobody has compared hole patterns. Both of your patterns open the same area, about ${area} square inches: ${inWords(oyster.holes)} ${oyster.holeIn}-inch holes or ${inWords(lion.holes)} ${lion.holeIn}-inch holes (arithmetic, not a test).</p>

    ${sub('hole-sizes', 'Other bucket sizes')}
    ${stackTable('Scaled from your pattern, untested', ['Bucket', `${R.parent.name}, ${oyster.holeIn}-inch holes`, 'Layout', `${R.second.name}, ${lion.holeIn}-inch holes`],
      holeSizes.map(row => [`${row.gallons} gal${row.yours ? ' (yours)' : ''}`, row.oyster, row.layout, row.lion]))}
    <p>The other rows are scaled from your pattern by spacing: neighboring oyster holes sit about 4–5 inches apart (yours are a little closer, about ${oyster.nearIn}, because your mix is shallow), and rows on taller buckets sit about 3–4 inches apart. Keep the lowest row 2–3 inches above the base and the highest 1½–3 inches below the fill line, and keep lion’s mane holes at least 5–6 inches apart. Only your ${plan.gallons}-gallon row has a published guide behind its lion’s mane count (Folk Fungi: two holes on opposite sides); the rest of that column is inference. GroCycle warns that sawdust or pellets can pack airless in the middle of a 5-gallon bucket, and prefers straw at that size.</p>
    ${sourcesLine('folkFungiBucket', 'grocycleBuckets')}

    ${sub('hole-species', 'Every species on the site')}
    <p>In drilled buckets, only the oysters have harvest weights of their own from a trial or a farm. Lion’s mane has one guide and one photo. No source gives any oyster species its own hole size. Each name opens its profile.</p>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Holes for every species on the site">
      <table class="oyster-table hole-species"><caption>Holes for every species on the site</caption>
        <thead><tr><th scope="col">Species</th><th scope="col">In a drilled bucket</th></tr></thead>
        ${holeGroups.map(groupRows).join('')}
      </table></div>
    ${sourcesLine('grocycleBuckets', 'nsBlockBooklet', 'stages', 'folkFungiBucket')}

    ${sub('hole-evidence', 'The evidence')}
    <div class="hole-charts">
      ${barChart({ id: 'bucket-plan-chart-size', title: 'Fresh weight a bucket, by hole size', subtitle: 'Okwulehie &amp; Okwujiako 2008 · mean ± one standard deviation of 5 buckets', rows: trialBars(holeTrial.size, mm => `${mm} mm`), max: trialMax,
        note: `${bestSize[0]} mm was significantly best. The paper prints the sizes as cm; they are read here as mm, so ${bestSize[0]} mm is about ⅜ inch. Small 2-liter pails of straw; same scale as the next chart.` })}
      ${barChart({ id: 'bucket-plan-chart-count', title: 'Fresh weight a bucket, by number of holes', subtitle: 'Okwulehie &amp; Okwujiako 2008 · mean ± one standard deviation of 5 buckets', rows: trialBars(holeTrial.count, holes => `${holes} holes`), max: trialMax,
        note: `${holeTrial.count[1][0]} and ${most[0]} holes beat ${holeTrial.count[0][0]} and ${too[0]}. Counts for a 2-liter pail don’t transfer to yours; that the middle beat both ends does.` })}
    </div>
    ${barChart({ id: 'bucket-plan-chart-bag', title: 'Harvest a bag, by how it was opened', subtitle: 'Upamanya et al. 2021 · fresh grams over three flushes from 2 kg of dry rice straw, mean of 10 bags, with biological efficiency', max: Math.ceil(kept[1] / 500) * 500,
      rows: bagOpening.map(([name, g, efficiency]) => [name, '', g, 0, `${grams(g)} <small>· ${efficiency}%</small>`]),
      note: 'The bare block pinned first, at 17.6 days against about 21.5, then gave about a third less; the authors put that down to pins drying on the exposed surface. Bags of straw, not buckets, and the hole count wasn’t varied on its own.' })}
    ${stackTable('Measured results', ['Study', 'What it tested', 'What it found', 'Limits'], [
      ['Okwulehie &amp; Okwujiako 2008', '2-liter plastic buckets (16 × 17 cm) in Nigeria, 5 to a treatment, each 500 g of steeped <i>Andropogon</i> straw and 30 g of grain spawn. Holes cut with cork borers.', `${bestSize[0]} mm holes gave ${twoDecimals(bestSize[1])} g a bucket, against ${twoDecimals(Math.min(...otherSizes))}–${twoDecimals(Math.max(...otherSizes))} g for the other sizes. ${holeTrial.count[1][0]} and ${most[0]} holes beat ${holeTrial.count[0][0]} and ${too[0]}.`, 'A two-page short note whose units and counts disagree: its methods list 45–72 holes, its tables 54–81. Tiny pails with dozens of small holes, humid tropics, small harvests.'],
      ['Upamanya et al. 2021', 'Four ways of opening bags of 2 kg dry rice straw, 10 bags each, run twice, three flushes.', `Bag kept on: ${grams(kept[1])} (${kept[2]}%). Bag removed: ${grams(removed[1])} (${removed[2]}%).`, 'Bags of straw, not buckets. The hole count wasn’t varied on its own.'],
      ['Bandura et al. 2021', 'One total cut length, 600 mm (about 0.2% of the surface), as 12 slits of 50 mm, 6 of 100 mm or 4 of 150 mm, in 12.4 kg blocks, 10 bags each.', 'Clusters of 404–455 g with 25–26 mushrooms at 50 mm, against 585–703 g with 39–43 at 150 mm. First-flush efficiency 71–92%, with no significant difference between slit lengths: bigger clusters, not a bigger harvest.', 'Bags of straw and sunflower husk, slits on one face, first flush only.'],
      ['Panjikkaran &amp; Mathew 2013', 'Reusable buckets with 1.5 × 1.0 cm holes across the side walls, against plastic bags.', '436 g in buckets against 459 g in bags; 47 days against 38; contamination 9.3% against 12.6%.', 'Abstract only: the bucket size, hole count and substrate weight aren’t given. One hole design, never varied.'],
      ['SARE FNC22-1335', '1-gallon buckets with tack-size holes in three rings, about 1 cm apart.', 'About 50% biological efficiency: about 1 lb a bucket from 2 lb of dry pellets. The tiny holes clogged with hardened mycelium and were hard to clean.', 'No separate lion’s mane result.'],
      ['Zumwalt Acres 2022', 'Its protocol drills 6-gallon buckets with ¼-inch holes 4–6 inches apart; its fall 2022 log gives harvest totals for 56 straw buckets.', 'About 1.5 lb a bucket over all flushes, from nothing to about 4 lb.', 'The log doesn’t record holes. If every bucket followed the farm’s one drilling protocol, harvests still ran from nothing to about 4 lb, so strain, straw treatment and contamination likely matter more than the drill bit.']
    ])}
    ${sourcesLine('holeTrial', 'bagOpening', 'bagPosition', 'bucketBags', 'reusableBucketTrial', 'zumwaltProtocol', 'zumwaltLog')}
    ${stackTable('What published guides drill', ['Guide', 'Bucket', 'Holes', 'Spacing, margins and drains', 'Also says'], [
      ['UW–Madison', `${R.bucket.gallons} gal`, `${R.bucket.holeIn} in, about ${R.bucket.holes}`, `About ${R.bucket.holeSpacingIn} in apart and about 3 in from the top and bottom; ${R.bucket.drains} ${R.bucket.drainIn}-in drains`, '—'],
      ['GroCycle', '5 gal', '10–15 mm (0.4–0.6 in)', '4–6 in apart, with “no set rules”; a few smaller drains in the base', 'Too few or too small starve the middle of air; too big dries it. Side-fruiting oysters fit best, lion’s mane is named, and king oyster isn’t the best fit. Sawdust or pellets suit 1 gallon and can go airless in the middle of 5.'],
      ['Cornell Small Farms', '5 gal', '⅝ in', 'A diamond every 6–8 in', '—'],
      ['Old Farmer’s Almanac', '1 gal; 5 gal', '10–12 mm, or ½ in', '1 gallon: one row near the top and one about two-thirds of the way down. 5 gallons: up to 20, about 6 in apart each way, in four staggered rows. Smaller drains in the base', 'Tape over the holes while it colonizes.'],
      ['Epic Gardening', '5 gal', '½-in bit', 'A diamond pattern', 'A larger bit dries the substrate.'],
      ['Johnny’s Selected Seeds', '—', '½ in', '—', '½-inch holes let it fruit while limiting moisture loss.'],
      ['Mother Love’s Garden (SARE)', '5 gal', '⅜ in', 'About 10, about 6 in apart, staggered, starting about 3 in below the top', '—'],
      ['Zumwalt Acres (SARE)', '6 gal', '¼ in', '4–6 in apart', '—'],
      ['SARE FNC22-1335', '1 gal', 'Tack-size', 'Three rings, holes about 1 cm apart', 'They clogged.'],
      ['Folk Fungi, for lion’s mane', '2 gal', 'Two of 1–2 in with a hole saw, or a series of ¼ in', 'Opposite sides, near the top, in a bucket packed to the top', 'Larger holes give larger fruit bodies. Micropore tape over the big holes while it colonizes. Pellets, not pasteurized, at 20–40% spawn. No harvest weights.']
    ])}
    <p>Where they agree: ½ inch is the size most cited, 4–6 inches the usual spacing, and holes stay off the rim and the base. None recommends much above ½–⅝ inch for oysters.</p>
    ${sourcesLine('bucket', 'grocycleBuckets', 'cornellMethods', 'almanacBuckets', 'epicBuckets', 'johnnysOyster', 'motherLoves', 'zumwaltProtocol', 'reusableBucketTrial', 'folkFungiBucket')}
    <h4>What growers report</h4>
    <ul class="handbook-list">
      <li>One grower on Permies fills 5-gallon buckets with oat straw, drills ¼-inch holes about 4 inches apart, none in the top or bottom 2 inches, and adds several drains in the base: eight buckets gave over 15 lb, then over 20 lb, about 2½ lb a bucket. The same grower, fruiting lion’s mane in bags, finds it discolors if sprayed directly and grows branched without fresh air.</li>
      <li>Another drills 5/16-inch holes, 12–16 on a 3-gallon bucket in a diamond, and plugs them with polyfill against gnats until fruiting. The thread asked whether anyone had tested hole sizes; nobody had data.</li>
      <li>Milkwood’s photo shows oysters growing inside the lid, starved of oxygen.</li>
      <li>Several growers whose pins dried blamed dry room air, not the hole size.</li>
      <li>None of these growers reported a side-by-side hole comparison, a ${plan.gallons}-gallon oyster bucket, or a lion’s mane bucket harvest. These are leads, not tests.</li>
    </ul>
    ${sourcesLine('permiesBuckets', 'permiesHoles', 'milkwoodBucket')}
    <h4>Lion’s mane: one bucket guide, one bucket photo, and how sellers open blocks</h4>
    <ul class="handbook-list">
      <li>Folk Fungi, the one guide for a 2-gallon bucket: two holes of 1–2 inches cut with a hole saw on opposite sides, or a series of ¼-inch holes, near the top of a bucket packed to the top so the fruit has room to grow. Larger holes give larger fruit bodies. It tapes the big holes with micropore while the bucket colonizes, which <a href="#bucket-plan/trial">your cover test</a> can compare with the bag alone. Pellets, not pasteurized, at 20–40% spawn. No harvest weights. Your pail isn’t packed to the top, so your holes sit a little above the middle of the mix instead. The site has changed hands, so the link opens an archived copy from June 2024.</li>
      <li>SARE’s reusable-bucket farm (FNC22-1335), in a photo: a large lion’s mane sits on the side of a lidded 1-gallon bucket, just under the lid. The report describes no openings but three rings of tack-size holes about 1 cm apart, the highest about 1½ inches below the top, so by its account the fruit formed without a large hole. The photo can’t show whether it came through those holes or out under the lid. It is one photo with no weight, and those holes clogged with hardened mycelium, so it isn’t a reason to change your holes.</li>
      <li>North Spore’s block sheet: three 1 × 1-inch X cuts, the air squeezed out of the bag, and a humidity tent with plenty of ½-inch holes. Stringy growth means it needs more air.</li>
      <li>North Spore’s booklet: 3–4 small X’s on one face. Lion’s mane is prone to fruiting inside the bag, and wants CO₂ at 500–700 ppm when it pins.</li>
      <li>Field &amp; Forest: 1-inch X’s on four sides, plus two on the base. Long slits give larger clusters with more risk of drying; both ways yield the same.</li>
      <li>Cornell: about three small V or X cuts, spaced apart, since the fruit reaches fist size. Side-fruit lion’s mane, with CO₂ under 1,000 ppm (800 for oysters).</li>
      <li>Toyama, Japan: an 850 mL bottle with its 58 mm mouth fully open gave 130–178 g a bottle at 12 °C and at least 95% humidity. Sterile sawdust in a cold, wet room, not a bucket.</li>
    </ul>
    ${sourcesLine('folkFungiBucket', 'reusableBucketTrial', 'nsLionSheet', 'nsBlockBooklet', 'ffLionBlocks', 'stages', 'toyamaLion')}
    ${stackTable('Best and worst choices', ['What you drill', 'What happens', 'Who found it'], [
      ['<strong>Best:</strong> a middle size and a middle count', `The most weight: ${bestSize[0]} mm beat smaller and larger holes, and ${holeTrial.count[1][0]}–${most[0]} holes beat fewer and more.`, 'Okwulehie &amp; Okwujiako 2008'],
      ['<strong>Best:</strong> the cover kept on, with a few holes', `The most weight: ${kept[2]}% efficiency, against ${removed[2]}% with the bag off.`, 'Upamanya et al. 2021'],
      [`<strong>Best for ${lionName}:</strong> a few 1-inch openings, packed tight behind`, 'Clusters form at the openings, not inside.', 'North Spore; Field &amp; Forest; Folk Fungi'],
      ['A fully open surface, or oversized holes', 'Pins dry out. The bare block gave about a third less.', 'Upamanya et al. 2021; GroCycle; Epic Gardening'],
      ['Too few or too small holes', 'Poor air exchange. Milkwood’s oxygen-starved oysters grew inside the lid.', 'GroCycle; Milkwood'],
      ['Many tiny holes', 'They clog with hardened mycelium and are hard to clean.', 'SARE FNC22-1335'],
      ['Far too many holes', `At ${too[0]} holes the trial lost about half the weight it got at ${most[0]}.`, 'Okwulehie &amp; Okwujiako 2008'],
      ['Holes above the fill line, or a gap behind a hole', 'Mushrooms form inside, where the air is. North Spore squeezes the air out of the bag and warns that lion’s mane is prone to fruiting inside the bag. No source tests holes above the fill line; that part is reasoning.', 'North Spore; reasoning']
    ])}
    <p class="callout"><strong>What nobody has tested.</strong> No study has tested holes in a ${plan.gallons}- or 5-gallon bucket, where on the wall they go, or any hole pattern for lion’s mane. The one guide for lion’s mane in a 2-gallon bucket, Folk Fungi’s, gives no harvest weights. Reddit couldn’t be opened for this research, so the forum evidence is Permies and blogs only. The other bucket sizes are scaled, not tested, and their lion’s mane counts are inference. Your spare pails can test it: <a href="#bucket-plan/hole-test">the hole test</a>.</p>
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
      <li><h3 id="bucket-plan-spawn">Make grain in jars</h3><p>Hydrate rye or millet in quart jars with filtered lids, then run them in your 15 psi canner for ${R.grainJar.cannerMinutes} minutes, up to ${R.grainJar.cannerQuarts} quarts a load. Your 6-quart Instant Pot Pro reaches ${R.pot.psi}, not 15 psi, so don’t assume a short cycle there does the same job. Bought, clean spawn makes a useful control for the first run. Recommended dry rye: ${grams(recommendedGrainFor(spawnFor(oyster)))} for a ${oysterName} bucket and ${grams(recommendedGrainFor(spawnFor(lion)))} for a ${lionName} bucket. The calculated minimums are ${grams(dryGrainFor(spawnFor(oyster)))} and ${grams(dryGrainFor(spawnFor(lion)))} at the calculator’s rye target. A quart jar takes about ${R.grainJar.quartRyeMinG}–${R.grainJar.quartRyeMaxG} g of dry rye, so plan ${jarsInWords(quartJarsFor(recommendedGrainFor(spawnFor(oyster))))} for a ${oysterName} bucket and ${jarsInWords(quartJarsFor(recommendedGrainFor(spawnFor(lion))))} for a ${lionName} bucket, plus the control jar. <a href="#calculators/grain">Grain jar hydration</a></p></li>
      <li><h3>Inoculate and let it colonize</h3><p>Inoculate the cooled grain in the still-air box and let it colonize all the way through. Lion’s mane growth can be fine and faint. Reject any jar with mold, wet or slimy patches, or growth that looks wrong; a suspect jar stays shut. <a href="#fix/grain">Grain problems</a></p></li>
      <li><h3>Clean up and weigh</h3><p>Clean your hands, the worktop, the tools and the bucket. Have the substrate cooled and drained. Weigh substrate and spawn separately: <strong>${grams(spawnFor(oyster))} of spawn for a ${oysterName} bucket, ${grams(spawnFor(lion))} for ${lionName}</strong>.</p></li>
      <li><h3 id="bucket-plan-mix">Mix, pack and close</h3><p>Mix the spawn evenly through the substrate, or layer it, with spawn near the holes. Pack gently to close big air pockets without crushing it. The mix must come above the top row of holes and sit firm behind every hole, with no gap, or mushrooms form inside. Snap on the lid, label the bucket, set it on its tray and drape its cover. <a href="#bucket-plan/holes">Where the holes go</a></p></li>
      <li><h3>Record it</h3><p>Write down the date, strain and culture code, wet and dry substrate weights, spawn lot and rate, the heat step’s temperature and time, and the cover. <a href="#bucket-plan/records">Where each goes in the grow planner</a></p></li>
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
      ['Watch through the holes', `Look through the side holes rather than opening the lid, taking out a plug or lifting the sleeve for a moment if you use one. Lion’s mane growth is finer and harder to see than oyster’s. Allow about ${plan.colonizeWeeks} weeks, longer if the strain or temperature needs it. If you see spreading green mold or smell something sour, keep it closed and take it out of the grow area. <a href="#fix/colonizing">Colonization problems</a>`],
      ['Switch to fruiting', 'When it’s well colonized or healthy pins appear, open the cover for more air and move to fruiting conditions. Pull any plugs from the holes, or lift the bucket out of its sleeve. The lid stays on.']
    ])}
    ${sub('covers', 'Cover options')}
    ${table('Covers compared', ['Cover', 'Use and trade-offs'], [
      ['Loose bag only · <strong>chosen</strong>', 'Reusable and holds moisture, but it isn’t a filter. UW drapes a loose bag over oyster buckets of wood chips. For lion’s mane it’s still a trial.'],
      ['Micropore tape only', 'A common oyster-guide method: breathable tape over the holes, not a sterile barrier. It comes off at fruiting.'],
      ['Tape and a loose bag', 'Some growers use both. Watch the air and condensation; it means more waste and handling.'],
      ['Polyfill or other plugs', 'A small wad in each side hole while the bucket colonizes, still under the bag, if fungus gnats are about. Pull the wads when you switch to fruiting. One forum grower plugs 5/16-inch holes with polyfill until fruiting; nobody there had data, and your holes are bigger. Cleaning and reusing plugs is untested.'],
      ['A spare pail as a sleeve', 'Milkwood stands the drilled bucket inside a second, identical one while it colonizes, then lifts it out and stands it on the upturned sleeve to fruit. Your spare pails can do this until you drill them. Less air gets in, you have to lift the pail out to check growth, and it was built for outdoor growing, so try it against a bag-only bucket first. Check that two empty pails pull apart easily.'],
      ['Bare holes', 'Simplest, but they can dry out. SARE used many tack-size holes, not large open ones.'],
      ['A shelf fruiting chamber · <strong>next</strong>', 'For fruiting, not colonizing: the pails stand uncovered in a wire rack of their own, covered top to bottom in clear plastic, where a humidifier on a controller holds the humidity and a timed fan changes the air. It replaces the bags and the misting for all four pails at once. <a href="#fruiting-chamber">Build the shelf chamber</a>']
    ])}
    <div id="bucket-plan-conditions">${table('Fruiting conditions to start from', ['Factor', 'Starting setting'], [
      ['Temperature', `${plan.fruitF} °F (${plan.fruitC} °C) for both; follow your strain’s guidance. Oyster may tolerate ${oyster.toleratesF} °F and lion’s mane ${lion.toleratesF} °F.`],
      ['Humidity', `About ${plan.humidity} RH, and ${plan.humidityNear} near the holes at first, without keeping the mushrooms wet.`],
      ['Air and light', 'Plenty of fresh air and diffuse light. No direct sun, and never an airtight bag.'],
      ['Misting', `Mist the bag walls or the air around the bucket with drinking water, ${R.bucket.mist} from the first pins until you pick. Keep the bag off the clusters and don’t let water pool. In the <a href="#fruiting-chamber">shelf chamber</a> the humidifier does this instead, and the bags come off.`]
    ])}</div>
    <p>Field &amp; Forest lists ${R.second.fruitF} °F and ${R.second.humidity} humidity for its lion’s mane blocks; your strain’s guidance wins. A tote without enough fresh air grows misshapen mushrooms even at the right humidity, so open up if oysters grow long stems with tiny caps or lion’s mane branches without teeth. Check morning and evening. Keep the buckets out of the bedroom: oyster spores are a known allergen.</p>
    ${noHygrometer ? '<p class="help">Your list has the hygrometer as not buying, so read the mushrooms instead: dry, cracked caps or a dry, yellowing mane mean too dry; surfaces that stay wet or water that pools mean too wet.</p>' : ''}
    ${sourcesLine('bucket', 'permiesHoles', 'milkwoodBucket', 'reusableBucketTrial', 'ffLionBlocks', 'co2Shape', 'sporeAllergy')}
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
      ['Pins drying at the holes', 'Growers blame dry air first, not the hole size. Mist the bag walls and close the bag a little. If it keeps happening, tape over some holes instead of drilling more.'],
      ['Pins under the lid, or behind a hole inside the bucket', `Holes above the fill line, or a gap between the mix and a hole: mushrooms form where air meets the mix. Pick them. Next time, pack firm to above the top row and mark the real fill line. <a href="#bucket-plan/holes">Where the holes go</a>`],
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
    <p>Start one of each species together, then the second pair about ${plan.staggerWeeks} weeks later, to spread the harvests for meals. To compare treatments instead, start matched buckets the same day. Straw against wood and each cover against the bag are separate tests: change one thing at a time. One bucket per treatment is exploratory, so repeat it before drawing conclusions.</p>
    <ul class="handbook-list">
      <li><strong>Substrate test:</strong> two ${oysterName} buckets on hardwood against two on straw. Match the spawn lot, dry substrate weight, room and heat step as closely as you can, and record the real hydration.</li>
      <li><strong>Cover test:</strong> bag only against one other cover at a time (micropore tape, polyfill plugs or a spare-pail sleeve), within each species, with the same holes and substrate. Use duplicate buckets or repeat across cycles, and compare contamination, weight loss, days to the first harvest and total yield.</li>
      <li id="bucket-plan-hole-test"><strong>Hole test:</strong> once the first four buckets have each fruited once, drill the ${inWords(plan.spares)} spare pails and change one thing at a time. ${R.parent.name}: ${holeTest.oyster.holes} holes of ${oyster.holeIn} inch in ${inWords(holeTest.oyster.rows)} rows of ${inWords(holeTest.oyster.perRow)}, against your ${oyster.holes}. ${R.second.name}: ${holeTest.lion.holes} holes of ${lion.holeIn} inch against ${lion.holes}; a ${holeTest.lion.holeIn}-inch hole is the test after that. Use the same batch, spawn and room as the bucket it’s compared with. Record fresh grams per flush, days to pins, clusters per bucket, dried or aborted pins, and the bucket’s weight before and after each flush. <a href="#trials/holes">Set it up on Trials</a></li>
    </ul>
    <p>The <a href="#trials">Trials</a> page pairs two batches and compares them for you.</p>
    ${sub('records', 'What to record, and where it goes')}
    ${table('One record per bucket, in the grow planner', ['Record', 'Where it goes in the grow planner'], [
      ['Bucket ID, species, strain, culture lot', 'Label (the ID), Strain and Spawn from, when you add it. The culture and transfer count come down from its grain'],
      ['Substrate: dry, water and hydrated grams', 'What you weighed, in the bucket’s recipe: dry pellets and boiling water, which it adds up'],
      ['Spawn and packed grams', 'What you weighed: grain spawn and packed weight'],
      ['Heat step: core temperature and time', 'Notes'],
      ['Inoculation date, cover, hole design', '“Spawn mixed in” with its date, and Notes'],
      ['Colonizing and fruiting temperatures, humidity', 'Notes'],
      ['Colonized, pinning and harvest dates', '“I see pins” and each pick’s date; Notes for the day it turned white'],
      ['Fresh grams per flush and in total', 'Each pick’s grams and flush number; the planner adds them up by flush and in total'],
      ['Weights before and after a soak, soak time', 'Notes'],
      ['Contamination, retirement date', '“Went bad” and its cause beside the label, or “Finished”, and Notes']
    ])}
    ${pelletBagKg ? `<p>Track the cost per batch: pellets, grain, power, water, cleaning and a share of the equipment. Your pellet pick is ${money(price('hardwood'))} for ${pelletBagLb} lb (${pelletBagKg.toFixed(2)} kg): about ${money(price('hardwood') / pelletBagKg)} a kilogram, or ${Math.floor(pelletBagKg * 1000 / pelletsG)} buckets at ${grams(pelletsG)} each before waste. Enter each bucket’s Total batch cost in the grow planner, under Edit, for a cost per pound.</p>` : ''}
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
    ['cdcBleach', 'a fresh dilution, cleaning first, and safe handling.'],
    ['holeTrial', 'the only controlled trial of hole size and number in buckets: a middle size and a middle count beat both ends, in 2-liter pails.'],
    ['bagOpening', 'a bag kept on with a few holes against opening it up; the bare block lost about a third.'],
    ['bagPosition', 'one total cut length as short or long slits: fewer, longer openings made bigger clusters, not a bigger harvest.'],
    ['bucketBags', 'perforated buckets against bags, with one hole design.'],
    [['grocycleBuckets', 'almanacBuckets', 'epicBuckets', 'johnnysOyster', 'motherLoves', 'zumwaltProtocol'], 'what published guides drill, side by side in Drilling the holes.'],
    ['zumwaltLog', 'one farm’s harvest log, the widest spread of bucket yields found, from one drilling protocol.'],
    [['permiesBuckets', 'permiesHoles', 'milkwoodBucket'], 'grower reports: leads, not tests.'],
    ['folkFungiBucket', 'the one published guide for lion’s mane in a 2-gallon bucket of pellets: two holes of 1–2 inches on opposite sides. No harvest weights.'],
    [['nsLionSheet', 'nsBlockBooklet', 'toyamaLion'], 'how lion’s mane blocks and bottles are opened. None varies the holes.']
  ];
  return `<section class="lab-section">
    ${heading('evidence', 'The sources behind the handbook, what each is good for, and the limits.')}
    <ul class="handbook-list">${notes.map(([keys, note]) => `<li>${[keys].flat().map(link).join(', ')}: ${note}</li>`).join('')}</ul>
    <p>Left out: a hobby forum post about a lion’s mane bucket on plain pellets, a supplier’s micropore tape page, and other hobby yields (340 g of lion’s mane per bucket, 900 g from a 2.5-gallon oyster bucket, about 2,071 g from a 5-gallon one). None was checked again, and none is used as a target.</p>
    <p class="callout warn"><strong>Key limit.</strong> No controlled side-by-side study was found for these exact ${plan.gallons}-gallon designs. Nothing has tested holes in a ${plan.gallons}- or 5-gallon bucket, where on the wall they go, or any hole pattern for lion’s mane, and nothing has compared tape against a bag alone. The one bucket hole trial used 2-liter pails in the tropics. SARE used vinegar and tiny holes, so this heat step, these holes and this cover are an adaptation. If lion’s mane proves unreliable, keep oysters in buckets and grow lion’s mane on sterilized hardwood blocks.</p>
  </section>`;
}

function logSection() {
  return `<section class="lab-section">
    ${heading('log', 'How this page changes, and every revision so far.')}
    <p>This is the living copy of your handbook. After each batch, compare the results in the <a href="#grows">grow planner</a> with the targets above, then change the amounts or steps here and log the reason in the <a href="#decision-log">Decision log</a>. Keep old batch entries, so the next round has something to beat.</p>
    ${handbookRevisions.map(([iso, text]) => `<p><strong>${displayDate(iso)}.</strong> ${text}</p>`).join('')}
  </section>`;
}

export function bucketPlanPage(state) {
  return docLayout(toc('bucket-plan', 'Bucket handbook sections', sections), [
    setupSection(state), speciesSection(), equipmentSection(state), holesSection(), recipeSection(), packSection(), fruitSection(state),
    harvestSection(), yieldSection(), cleanSection(), fixSection(), trialSection(), evidenceSection(), logSection()
  ].join(''));
}
