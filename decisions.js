import { usd } from './journal.js';
import { purchaseCatalog } from './purchase-catalog.js';
import { sourcesLine, sectionHeading } from './ui.js';

// The guide's two headline decisions, shared by the home page and the grow methods page:
// which strain to buy as the parent culture, and how to fruit it.

const catalog = new Map(purchaseCatalog.flatMap(([, items]) => items).map(item => [item[0], item]));
const price = id => catalog.has(id) ? usd(catalog.get(id)[3] / 100) : '';
const listing = id => catalog.get(id)?.[5] ?? '#purchase';

// Seller listings checked December 1, 2026. Ranges are the sellers' own figures.
const sellers = [
  { id: 'harbor-lc', pick: true, seller: 'North Spore', strain: '‘Harbor Blue’ (NSPO1)', format: '10 mL liquid culture syringe, with needle and alcohol wipe',
    range: 'Fruits best cool; also performs in warmer months', verdict: 'Your pick' },
  { id: 'harbor-plate', seller: 'North Spore', strain: '‘Harbor Blue’ (NSPO1)', format: 'Agar plate culture, made to order',
    range: 'Same strain', verdict: 'Skips the syringe-to-plate step' },
  { id: 'blue-lc', seller: 'Midwest Grow Kits', strain: 'Myco Labs blue oyster, first-generation isolate', format: '10 mL liquid culture syringe',
    range: '60–70 °F on the syringe page; 45–65 °F on the plate page', verdict: 'Cheapest; strain not named' },
  { id: 'blue-plate', seller: 'Midwest Grow Kits', strain: 'The same isolate', format: 'Colonized agar plate; ships in one business day',
    range: 'Same strain', verdict: 'Cheapest agar start' },
  { id: 'ff-blue-grain', seller: 'Field & Forest', strain: 'Blue Oyster', format: '4 lb grain spawn',
    range: '55–65 °F', verdict: 'Bluest and most productive when cool' },
  { id: 'pohu-grain', seller: 'Field & Forest', strain: 'PoHu', format: '4 lb grain spawn',
    range: '55–85 °F', verdict: 'Best second strain for summer' }
];

// [setup, how it works, humidity and air, daily work, best for, evidence, verdict, pick]
const setups = [
  ['Bucket with holes', 'Spawned pellets packed into a food-grade 5-gallon bucket drilled with ¼-inch holes; the mushrooms grow out of the holes.',
    'A loose clear bag over the bucket holds humidity; air comes in through the holes and the bag’s slits', 'Mist under the bag, 2× a day', 'Cheap, repeatable rounds in a dry winter home',
    'Same yield as plastic bags in a 2013 trial, about 9 days slower, with less contamination. UW–Madison Extension documents the method.', 'Your pick', true],
  ['Bag in a holed tote', 'A colonized bag stands upright with 1-inch X’s cut around it, inside a clear tote drilled on every side with wet perlite in the bottom.',
    'The tote and perlite hold humidity; crack the lid once pins form, because blue oyster wants lots of air', 'Mist the walls and fan, 2× a day', 'Small test blocks of a new strain or recipe',
    'Upright bags out-yielded bags lying flat by about 10%. The tote itself is grower guidance.', 'Small batches'],
  ['Bag on the counter', 'X’s cut in the bag and the block misted in open room air, the way most countertop kits run.',
    'Room air only, which heated winter air keeps dry; plenty of fresh air', 'Mist 2–3× a day', 'A ready-to-fruit kit in a humid room',
    'Supplier kit instructions.', 'Fine in humid air'],
  ['Hanging bag or column', 'Bags or straw tubes hung from hooks, fruiting from holes all the way around.',
    'Needs a humid room or tent; air reaches every side', 'Mist the room or tent', 'Many straw bags in a dedicated humid room',
    'In a trial of floor, hanging and shelf placement, bags on the floor did best. Hanging gave no gain.', 'No gain at home'],
  ['One-box tub (monotub)', 'Spawn and substrate in the bottom of a closed tub; mushrooms fruit from the flat top.',
    'Holds humidity well, but CO₂ builds up between airings', 'Mist and fan 1–2× a day', 'Top-fruiting species such as pioppino',
    'Oysters grown at 1% CO₂ or more formed deformed, cauliflower-like clumps.', 'Skip for oysters'],
  ['Martha tent', 'A zip-up greenhouse shelf, usually with a humidifier, holding several blocks.',
    'A humidifier or misting; vents and a fan', 'Refill and check the humidifier', 'Four or more blocks at once',
    'Grower practice.', 'For 4+ blocks']
];

// [mushroom, where it fruits, how to open the block, fruiting range, humidity] from Field & Forest's block instructions.
const cuts = [
  ['Oysters', 'Sides', 'Cut 1-inch X’s in all four sides and two in the bottom, fold the top under and stand the block upside down', 'Grey and Italian 55–70 °F; blue 55–65 °F; pink 68–85 °F', 'Above 90%'],
  ['Lion’s mane', 'Sides', 'The same X pattern as oysters; spines hang from each cut', '55–65 °F', '70–80%'],
  ['Chestnut', 'Front', 'One large diagonal slash across the front', '55–65 °F', '70–85%'],
  ['Pioppino', 'Top', 'Keep the bag closed until pins are 2 inches tall, then cut the top of the bag off', '60–72 °F', '60% or more'],
  ['Black Pearl oyster', 'Top', 'Cut the bag off above the filter patch, leaving a 6-inch collar', '50–62 °F', '85–95%'],
  ['King oyster', 'Top', 'Keep the bag closed until pins are ½–1 inch tall, then cut the top off, leaving 6 inches of sides; it only pins below 62 °F and usually fruits once', '50–62 °F', '65% or less'],
  ['Shiitake', 'Whole block', 'Chill the block 24 hours, then take it out of the bag', '60–68 °F', '80–90%']
];

const fit = verdict => `<span class="fit ${/pick/i.test(verdict) ? 'fit-best' : /^skip\b|no gain/i.test(verdict) ? 'fit-skip' : 'fit-ok'}">${verdict}</span>`;

export function homeDecisions() {
  const shortList = ['harbor-lc', 'harbor-plate', 'blue-lc', 'pohu-grain'].map(id => sellers.find(row => row.id === id));
  const setupList = [[0, 'Pick', 'Mist under a loose clear bag twice a day once pins show'], [1, 'Small batches', 'Handy for testing a new strain in small blocks'], [3, 'No gain', 'Bags on the floor beat hanging bags in a trial'], [4, 'Skip', 'Open tubs give oysters many small, leggy mushrooms']];
  return `<div class="section-head"><div><p class="eyebrow">YOUR TWO BIG DECISIONS</p><h2 id="decisions-title">What to grow, and how to fruit it</h2></div><a class="text-link" href="#grow-methods">See the whole plan</a></div>
    <div class="decision-cards">
      <article class="decision-card">
        <p class="eyebrow">01 · YOUR STRAIN</p>
        <h3>‘Harbor Blue’ blue oyster</h3>
        <p class="decision-lede">Buy North Spore’s Harbor Blue liquid culture syringe (${price('harbor-lc')}) and make it the parent culture for your bank.</p>
        <ul class="decision-why">
          <li><strong>Named and rebuyable.</strong> The same strain code, NSPO1, is sold as a syringe and an agar plate, so you can always buy the identical strain again.</li>
          <li><strong>Fits your 55–75 °F room.</strong> North Spore says it fruits best cool and still performs in warmer months.</li>
          <li><strong>Banks in the fridge.</strong> Blue oyster keeps in cold water vials and slants; pink oyster can’t be refrigerated.</li>
        </ul>
        <ul class="option-list" aria-label="Where to buy it">${shortList.map(row => `<li${row.pick ? ' class="is-pick"' : ''}><a href="${listing(row.id)}">${row.seller} · ${row.strain}</a><b>${price(row.id)}</b><span>${row.format}. ${row.verdict}.</span></li>`).join('')}</ul>
        <div class="form-actions"><button class="button" type="button" data-add-items="harbor-lc:1">Add the syringe to my shopping list</button><a class="button secondary" href="#grow-methods/strain">Compare all sellers</a></div>
        <p class="status" data-items-status role="status"></p>
      </article>
      <article class="decision-card">
        <p class="eyebrow">02 · HOW TO FRUIT IT</p>
        <h3>A 5-gallon bucket with holes</h3>
        <p class="decision-lede">Your one-box idea, done the oyster way: spawned pellets packed into a food-grade bucket drilled with ¼-inch holes. The mushrooms fruit out of the holes, and a loose clear bag over the bucket keeps the air moist.</p>
        <ul class="decision-why">
          <li><strong>Same harvest as bags.</strong> In a 2013 trial, buckets matched plastic bags for yield and had less contamination (9% against 13%).</li>
          <li><strong>Several harvests from one fill.</strong> UW–Madison Extension keeps misting and picking for about four weeks, then reuses the bucket.</li>
          <li><strong>The cheapest to repeat.</strong> A ${price('bucket')} bucket you keep. Each round costs about $2 of pellets plus the spawn, with no bags to throw away.</li>
        </ul>
        <ul class="option-list" aria-label="Fruiting setups compared">${setupList.map(([index, label, note]) => `<li${index === 0 ? ' class="is-pick"' : ''}><a href="#grow-methods/fruiting">${setups[index][0]}</a>${fit(label)}<span>${note}.</span></li>`).join('')}</ul>
        <div class="form-actions"><button class="button" type="button" data-add-items="bucket:2,bucket-lid:1,clear-bag:1">Add the bucket setup to my list</button><a class="button secondary" href="#grow-methods/plan">Bucket steps</a></div>
        <p class="status" data-items-status role="status"></p>
      </article>
    </div>
    <p class="decisions-foot">The full route: syringe → culture bank → grain bag → pellet bucket, about five to eight weeks to the first harvest, then about four weeks of picking. <a href="#grow-methods/fruiting">Compare fruiting setups</a> · <a href="#mushroom-tiers">How each species fruits</a> · <a href="#process">Full process map</a></p>`;
}

export function strainSection(number) {
  return `<section class="lab-section">
    ${sectionHeading('grow-strain', number + ' / WHERE TO BUY', 'Your parent culture: which strain, from whom', 'Every blue oyster option worth considering, checked December 1, 2026, with each seller’s own fruiting range.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Blue oyster strains and sellers">
      <table class="oyster-table oyster-table-wide stack-table strain-table"><caption>Parent culture options</caption>
        <thead><tr><th scope="col">Seller and strain</th><th scope="col">What you get</th><th scope="col">Price</th><th scope="col">Listed fruiting range</th><th scope="col">Verdict</th></tr></thead>
        <tbody>${sellers.map(row => `<tr${row.pick ? ' class="is-pick"' : ''}><th scope="row"><a href="${listing(row.id)}">${row.seller}</a><small>${row.strain}</small></th><td data-label="What you get">${row.format}</td><td data-label="Price">${price(row.id)}</td><td data-label="Fruiting range">${row.range}</td><td data-label="Verdict">${fit(row.verdict)}</td></tr>`).join('')}</tbody>
      </table></div>
    <div class="lab-card-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">WHY HARBOR BLUE</p><h3>A named strain that suits your room</h3><ul>
        <li><strong>Traceable.</strong> NSPO1 is one of eleven blue oyster strains North Spore lists by code, and the syringe and the plate carry the same one. If your bank ever fails, you can buy it again.</li>
        <li><strong>Room fit.</strong> North Spore calls it a very productive commercial strain from Pennsylvania that fruits best cool but performs in warmer months. Its figure: 1–2 lb from the first flush of a 5 lb supplemented block.</li>
        <li><strong>Bankable.</strong> Blue oyster cultures keep in the fridge, which the water-vial bank relies on.</li></ul></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">WHY THE STRAIN MATTERS</p><h3>Strains differ more than colors do</h3><ul>
        <li>Across 19 oyster strains on the same straw, biological efficiency ran from about 17% to 76%.</li>
        <li>Three oyster strains differed by a few degrees in the temperature they needed before fruiting, worth 10–15% of yield.</li>
        <li>The sellers’ ranges above are their own figures, not trials. A named strain with a stated range is still the cheapest way to cut the gamble.</li></ul></div>
    </div>
    <div class="callout"><p><strong>Buying two?</strong> Make the second a different strain: Field & Forest’s PoHu grain spawn (${price('pohu-grain')} for 4 lb) lists fruiting at 55–85 °F, so it keeps producing when summer pushes your room past 70 °F. Spawn a bucket from the bag right away and plate two or three kernels in the still-air box to bank it. Grow both side by side and keep the one your room favors.</p></div>
    <p class="chips"><a class="chip" href="#culture-bank/build">Bank it in week one</a><a class="chip" href="#purchase">Shopping list</a></p>
    ${sourcesLine('harborBlue', 'harborPlate', 'mgkBlueLc', 'mgkBluePlate', 'ffBlueGrain', 'ffPohuGrain', 'oysterStorage', 'strainYield1997', 'preFruitTemp')}
  </section>`;
}

export function fruitingSection(number) {
  return `<section class="lab-section">
    ${sectionHeading('grow-fruiting', number + ' / FRUITING SETUP', 'Box, bag, bucket or hanging? A bucket with holes', 'Where the colonized substrate sits while it fruits. Oysters need moist air, plenty of fresh air and some light, and they fruit from the sides.')}
    <div class="callout pick-callout"><p><strong>The answer for blue oyster:</strong> a food-grade 5-gallon bucket drilled with ¼-inch holes all around, packed with spawned pellets, with a large clear bag draped loosely over it. The mushrooms grow out of the holes; mist under the bag twice a day once pins show, and keep picking for about four weeks.</p></div>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Fruiting setups compared">
      <table class="oyster-table oyster-table-wide stack-table setup-table"><caption>Six ways to fruit oysters</caption>
        <thead><tr><th scope="col">Setup</th><th scope="col">How it works</th><th scope="col">Humidity and air</th><th scope="col">Daily work</th><th scope="col">Evidence</th><th scope="col">Verdict</th></tr></thead>
        <tbody>${setups.map(([name, how, climate, work, best, evidence, verdict, pick]) => `<tr${pick ? ' class="is-pick"' : ''}><th scope="row">${name}<small>Best for: ${best}</small></th><td data-label="How it works">${how}</td><td data-label="Humidity and air">${climate}</td><td data-label="Daily work">${work}</td><td data-label="Evidence">${evidence}</td><td data-label="Verdict">${fit(verdict)}</td></tr>`).join('')}</tbody>
      </table></div>
    <h3 class="steps-title">What the research and the extension found</h3>
    <ol class="steps">
      <li><h3>A bucket matches a bag</h3><p>Reusable buckets with holes in their walls matched plastic bags for yield, with no significant difference. They took about 9 days longer to crop and had less contamination: 9% against 13%.</p></li>
      <li><h3>One fill, several harvests</h3><p>UW–Madison Extension’s bucket method harvests several times from one fill: keep misting and picking for about four weeks, then compost the contents and reuse the bucket.</p></li>
      <li><h3>Keep the air moving</h3><p>At 1% CO₂ or more, oysters grew cauliflower-like clumps without proper caps. Small holes give each cluster fresh air; an open tub lets CO₂ build up and the whole surface pin at once.</p></li>
      <li><h3>For bags: stand them up</h3><p>Bags fruited lying flat yielded about 10% less than upright or angled bags, and bigger openings made bigger clusters. In a separate trial, bags on the floor beat hanging and shelf bags, so hanging gave no advantage.</p></li>
    </ol>
    <h3 class="steps-title">Set up the bucket</h3>
    <ol class="steps">
      <li><h3>Drill it once</h3><p>¼-inch holes about 3 inches apart all around the side, starting about 3 inches from the top and bottom, for 30–40 holes. Add about ten ⅛-inch drainage holes in the bottom. Wash the bucket and lid with soap and water.</p></li>
      <li><h3>Keep a second bucket whole</h3><p>Soak each round’s pellets in an undrilled bucket, then pack them into the drilled one. Both stay in use for years.</p></li>
      <li><h3>A loose clear bag on top</h3><p>Drape a large clear plastic bag over the bucket, with a few slits or the bottom left open, so it holds humidity while air still gets through. It is the cheap fix for dry winter air.</p></li>
      <li><h3>Tray, warmth, then light</h3><p>Stand it on a tray, because the bottom holes drip. Keep it at 65–75 °F out of direct sun while it colonizes, then in indirect light once pins show.</p></li>
      <li><h3>Mind the spores</h3><p>Oyster spores are a documented allergen for people who grow them. Keep the bag on, pick before the caps flatten, and don’t fruit it in a bedroom.</p></li>
    </ol>
    <h3 class="steps-title">How to open a block, by species</h3>
    <p>In a bucket, the drilled holes do this job for oysters. For bags, and for the other species, this is how the seller opens its ready-to-fruit blocks.</p>
    <div class="table-wrap" tabindex="0" role="region" aria-label="How each species fruits">
      <table class="oyster-table oyster-table-wide"><caption>Where each mushroom fruits, from Field & Forest’s block instructions</caption>
        <thead><tr><th scope="col">Mushroom</th><th scope="col">Fruits from</th><th scope="col">How to open the block</th><th scope="col">Fruiting range</th><th scope="col">Humidity</th></tr></thead>
        <tbody>${cuts.map(([name, where, how, range, rh], index) => `<tr${index === 0 ? ' class="is-pick"' : ''}><th scope="row">${name}</th><td>${where}</td><td>${how}</td><td>${range}</td><td>${rh}</td></tr>`).join('')}</tbody>
      </table></div>
    <p class="help">Side-fruiting species suit a bucket with holes or a bag with cuts. Top-fruiting ones, like pioppino, are the ones a one-box tub works for. These are the seller’s settings for its own ready-to-fruit blocks.</p>
    ${sourcesLine('bucket', 'bucketBags', 'co2Shape', 'bagPosition', 'bagPlacement', 'sporeAllergy', 'sgfc', 'north', 'ffOysterBlocks', 'ffLionBlocks', 'ffChestnutBlocks', 'ffPioppinoBlocks', 'ffPearlBlocks', 'ffKingBlocks', 'ffShiitakeBlocks')}
  </section>`;
}
