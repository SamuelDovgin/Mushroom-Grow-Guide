import { usd } from './journal.js';
import { purchaseCatalog, priceCheckedOn, longDate } from './purchase-catalog.js';
import { R } from './route.js';
import { sourcesLine, sectionHeading } from './ui.js';

// The guide's two headline decisions, shared by the home page and the grow methods page:
// where the parent culture comes from (a clone of the kit, with named strains as the fallback), and how to fruit it.

const catalog = new Map(purchaseCatalog.flatMap(([, items]) => items).map(item => [item[0], item]));
const price = id => catalog.has(id) ? usd(catalog.get(id)[3] / 100) : '';
const listing = id => catalog.get(id)?.[5] ?? '#purchase';

// Seller listings; each item's checked date is in purchase-catalog.js. Ranges are the sellers' own figures.
const sellers = [
  { id: 'bttr-kit', pick: true, seller: 'Back to the Roots', strain: 'Pearl oyster kit; strain not named', format: 'Ready-to-fruit kit: fruit it, then clone a young mushroom onto agar',
    range: 'Not listed; the kit asks for indirect light and misting twice a day', verdict: 'Your pick: already bought' },
  { id: 'harbor-lc', seller: 'North Spore', strain: '‘Harbor Blue’ (NSPO1)', format: '10 mL liquid culture syringe, with needle and alcohol wipe',
    range: 'Fruits best cool; also performs in warmer months', verdict: 'Named fallback if a clone fails' },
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
  ['Martha tent or shelf chamber', 'A zip-up greenhouse rack, or a whole wire rack covered in clear plastic, with a humidifier on a humidity controller and a timed exhaust fan.',
    'The controller holds the humidity; the fan clears the CO₂ in bursts', 'Refill and check the humidifier', 'Four or more buckets or blocks at once',
    'Grower and seller guides; no trial compares settings. <a href="#fruiting-chamber/enclosure">Which enclosure, and how to build it</a>.', 'Your next step']
];

// [mushroom, where it fruits, how to open the block, fruiting range, humidity] from Field & Forest's block instructions.
const cuts = [
  ['Oysters', 'Sides', 'Cut 1-inch X’s in all four sides and two in the bottom, fold the top under and stand the block upside down', 'Grey and Italian blocks 55–70 °F (strain listings: Grey Dove 55–68 °F, Italian 50–70 °F); blue 55–65 °F; pink 68–85 °F', 'Above 90%'],
  ['Lion’s mane', 'Sides', 'The same X pattern as oysters; spines hang from each cut', '55–65 °F', '70–80%'],
  ['Chestnut', 'Front', 'One large diagonal slash across the front', '55–65 °F', '70–85%'],
  ['Pioppino', 'Top', 'Keep the bag closed until pins are 2 inches tall, then cut the top of the bag off', '60–72 °F', '60% or more'],
  ['Black Pearl oyster', 'Top', 'Cut the bag off above the filter patch, leaving a 6-inch collar', '50–62 °F', '85–95%'],
  ['King oyster', 'Top', 'Keep the bag closed until pins are ½–1 inch tall, then cut the top off, leaving 6 inches of sides; it only pins below 62 °F and usually fruits once', '50–62 °F', '65% or less'],
  ['Shiitake', 'Whole block', 'Chill the block 24 hours, then take it out of the bag', '60–68 °F', '80–90%']
];

const fit = verdict => `<span class="fit ${/pick/i.test(verdict) ? 'fit-best' : /^skip\b|no gain/i.test(verdict) ? 'fit-skip' : 'fit-ok'}">${verdict}</span>`;

export function strainSection(number) {
  return `<section class="lab-section">
    ${sectionHeading('grow-strain', number + ' / WHERE IT COMES FROM', 'Your parent culture: a clone of your kit', `Your ${R.parent.name.toLowerCase()} kit first, then every blue oyster option worth having as a fallback, with each seller’s own fruiting range.`)}
    <div class="callout pick-callout"><p><strong>Why a clone of the kit.</strong> A young, healthy mushroom cloned onto agar gives a culture for the price of the kit, and fruiting the kit first teaches the half of the route a syringe never shows you. Pearl and blue oyster are both <i>Pleurotus ostreatus</i>, so the vault, the jars and the bucket work the same. The catch: the kit doesn’t name its strain, so if the clone line ever fails you can’t buy the same one again. That is what the named strains below are for. <a href="#plan/clone">Clone day</a></p></div>
    <p class="help">Listings checked ${longDate(sellers.map(row => catalog.get(row.id) ? priceCheckedOn(catalog.get(row.id)) : '').filter(Boolean).sort().at(-1))}.</p>
    <div class="table-wrap" tabindex="0" role="region" aria-label="Oyster strains and sellers">
      <table class="oyster-table oyster-table-wide stack-table strain-table"><caption>Where the parent culture comes from</caption>
        <thead><tr><th scope="col">Seller and strain</th><th scope="col">What you get</th><th scope="col">Price</th><th scope="col">Listed fruiting range</th><th scope="col">Verdict</th></tr></thead>
        <tbody>${sellers.map(row => `<tr${row.pick ? ' class="is-pick"' : ''}><th scope="row"><a href="${listing(row.id)}">${row.seller}</a><small>${row.strain}</small></th><td data-label="What you get">${row.format}</td><td data-label="Price">${price(row.id)}</td><td data-label="Fruiting range">${row.range}</td><td data-label="Verdict">${fit(row.verdict)}</td></tr>`).join('')}</tbody>
      </table></div>
    <div class="lab-card-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">THE FALLBACK: HARBOR BLUE</p><h3>A named strain that suits your room</h3><ul>
        <li><strong>Traceable.</strong> NSPO1 is one of eleven blue oyster strains North Spore lists by code, and the syringe and the plate carry the same one. If your clone line ever fails, you can buy it again.</li>
        <li><strong>Room fit.</strong> North Spore calls it a very productive commercial strain from Pennsylvania that fruits best cool but performs in warmer months. Its figure: 1–2 lb from the first flush of a 5 lb supplemented block.</li>
        <li><strong>Bankable.</strong> Blue oyster cultures keep in the fridge, which the water-vial bank relies on.</li></ul></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">WHY THE STRAIN MATTERS</p><h3>Strains differ more than colors do</h3><ul>
        <li>Three commercial oyster strains differed by a few degrees in the temperature they needed before fruiting, worth up to 10–15% of yield.</li>
        <li>Across 19 strains of pink, pearl and phoenix oyster and their crosses on the same straw, biological efficiency ran from about 17% to 76%. That range compares species as well as strains.</li>
        <li>The sellers’ ranges above are their own figures, not trials. A named strain with a stated range is still the cheapest way to cut the gamble.</li></ul></div>
    </div>
    <div class="callout"><p><strong>Your second culture is ${R.second.name.toLowerCase()},</strong> from a kit bought on sale (${price(R.second.kitId)} listed) and cloned the same way. A ${price(R.second.catalogId)} ${catalog.get(R.second.catalogId)[4]} syringe is its fallback, and the shopping list ranks every seller of both cultures with shipping and guarantees. For a second oyster, the one to add is Field & Forest’s PoHu grain spawn (${price('pohu-grain')} for 4 lb): it lists fruiting at 55–85 °F, so it keeps producing when summer pushes your room past 70 °F. Spawn a bucket from the bag and plate two or three kernels in the still-air box to bank it.</p></div>
    <p class="chips"><a class="chip" href="#plan/clone">Clone day</a><a class="chip" href="#culture-bank/build">Bank it young</a><a class="chip" href="#purchase/cultures">Where to buy the cultures</a><a class="chip" href="#purchase">Shopping list</a></p>
    ${sourcesLine('roots', 'harborBlue', 'harborPlate', 'mgkBlueLc', 'mgkBluePlate', 'ffBlueGrain', 'ffPohuGrain', 'oysterStorage', 'strainYield1997', 'preFruitTemp')}
  </section>`;
}

export function fruitingSection(number) {
  return `<section class="lab-section">
    ${sectionHeading('grow-fruiting', number + ' / FRUITING SETUP', 'Box, bag, bucket or hanging? A bucket with holes', 'Where the colonized substrate sits while it fruits. Oysters need moist air, plenty of fresh air and some light, and they fruit from the sides.')}
    <div class="callout pick-callout"><p><strong>Current setup:</strong> see the <a href="#bucket-plan/holes">${R.bucketPlan.gallons}-gallon bucket designs for pearl oyster and lion’s mane</a>. The steps below describe the ${R.bucket.gallons}-gallon oyster reference setup with a loose clear bag.</p></div>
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
      <li><h3>Drill it once</h3><p>UW–Madison’s pattern: ${R.bucket.holeIn}-inch holes about ${R.bucket.holeSpacingIn} inches apart all around the side, starting about 3 inches from the top and bottom, for ${R.bucket.holes} holes. Add ${R.bucket.drains} ${R.bucket.drainIn}-inch drainage holes in the bottom. Wash the bucket and lid with soap and water. Your ${R.bucketPlan.gallons}-gallon handbook pails use fewer, larger holes: <a href="#bucket-plan/holes">Drilling the holes</a>.</p></li>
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
