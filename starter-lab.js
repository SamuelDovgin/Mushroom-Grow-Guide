import { usd } from './journal.js';
import { purchaseCatalog } from './purchase-catalog.js';
import { card, sectionHeading, toc, docLayout, sourcesLine } from './ui.js';

// Beginner bench for agar work and a culture bank: still-air box, 70% alcohol,
// disposable tools, the Instant Pot Pro as the sterilizer, and no flow hood.

const sections = [
  ['buy', 'What to buy'], ['box', 'Still-air box'], ['alcohol', '70% alcohol'], ['tools', 'Scalpel and tools'],
  ['pot', 'Sterilizing in the Instant Pot'], ['agar', 'Make agar plates'], ['broth', 'Liquid culture broth'], ['vials', 'Water vials'], ['week', 'Your first lab week']
];

const catalog = new Map(purchaseCatalog.flatMap(([, items]) => items).map(item => [item[0], item]));

const tiers = {
  must: 'Buy',
  agar: 'Buy to make agar',
  optional: 'Optional',
  have: 'Probably have',
  skip: 'Skip for now'
};

// [catalog id or '', label, why, quantity, tier]
const kit = [
  ['Workspace', [
    ['clear-tote', 'Clear tote with a locking lid', 'Becomes your still-air box once you melt two arm holes in it.', 1, 'must'],
    ['alcohol', '70% isopropyl alcohol', 'For the box, gloves, jar and vial tops, and syringe ports. 70% works better than 91% or 99%.', 2, 'must'],
    ['gloves', 'Nitrile gloves', 'Easier to keep clean than skin. Spray them with alcohol before your hands go in the box.', 1, 'must'],
    ['', 'Spray bottle, paper towels and an empty metal can', 'A clean bottle for the alcohol, towels for wiping, and a can at least 4 inches across to melt the arm holes.', 1, 'have'],
    ['still-air', 'NocBox still-air box', 'Buy instead of building if you want a collapsible box with adjustable arm ports.', 1, 'optional']
  ]],
  ['Tools', [
    ['scalpels', 'Sterile disposable scalpels', 'Cut agar wedges and vial plugs. Use one per session straight from its wrapper, with no flame.', 1, 'must'],
    ['syringes', 'Sterile 10 mL syringes', 'Move liquid culture from the purchased syringe or Jar A.', 1, 'must'],
    ['needles', 'Sterile 16G needles', 'Fit the syringes. A needle tip also lifts plugs out of water vials.', 1, 'must'],
    ['sharps', 'Sharps container', 'Used blades and needles go straight in. Dispose of it by your local rules when it is three-quarters full.', 1, 'must'],
    ['scalpel-handle', 'Reusable scalpel handle and blades', 'Cheaper over time, but each blade needs a foil-wrapped pressure cycle.', 1, 'optional']
  ]],
  ['First plates and slants', [
    ['poured-mea', 'Pre-poured malt extract agar plates', 'Put the syringe on purchased plates so your master copies don’t depend on your first homemade batch.', 2, 'must'],
    ['slants', 'Pre-poured agar slants', 'Three for the master bank and two spares.', 1, 'must'],
    ['distilled-water', 'Distilled water', 'For water vials and agar. Never use bacteriostatic water.', 1, 'must']
  ]],
  ['Make your own agar', [
    ['dishes', 'Empty sterile Petri dishes', 'Polystyrene, used straight from the sleeve. Never pressure-cook them.', 1, 'agar'],
    ['agar-powder', 'Agar powder', '2 g per 100 mL of water, so a pound makes about 22 liters of agar.', 1, 'agar'],
    ['malt', 'Light dry malt extract', 'The food in malt extract agar, also 2 g per 100 mL.', 1, 'agar'],
    ['', 'Pint wide-mouth Mason jars', 'Cook agar and water vials in pint jars that fit on the Pro’s rack. Fill agar jars no more than half full.', 3, 'have'],
    ['', 'Kitchen scale', '1 g steps are accurate enough for 500 mL batches, which use 10 g of each powder.', 1, 'have'],
    ['agar-mix', 'Malt extract agar premix', 'One powder instead of agar plus malt. Follow the label’s grams per liter.', 1, 'optional']
  ]],
  ['Culture bank containers', [
    ['cryovials', '2 mL screw-cap cryovials', 'Water-storage vials for the bank, with plenty left for re-banking.', 1, 'must'],
    ['parafilm', 'Parafilm sealing film', 'Seals plate and slant seams. Pricey, but one roll lasts years. Screw-cap vials don’t need it.', 1, 'optional'],
    ['', 'Pencil, paper labels and clear tape', 'Labels that survive alcohol wipes. Permanent marker can rub off.', 1, 'have'],
    ['', 'Small lidded box', 'Keeps the bank together in the fridge, away from food.', 1, 'have']
  ]],
  ['Sterilizer and extras', [
    ['', '6-quart Instant Pot Pro', 'Your sterilizer for agar, water vials and steel tools, using the 150-minute cycle below.', 1, 'have'],
    ['', 'Aluminum foil and an oven mitt', 'Foil wraps tools and covers jar mouths. The mitt is for hot jars after the cycle.', 1, 'have'],
    ['hood', 'HEPA flow hood', 'A still-air box handles plates, vials and small jars.', 1, 'skip'],
    ['canner', '15 psi pressure canner', 'Only needed once you sterilize your own grain or supplemented blocks.', 1, 'skip'],
    ['', 'Stir plate, glass Petri dishes, alcohol lamp or torch', 'Not needed on a beginner bench. Disposable scalpels replace flame sterilizing.', 1, 'skip']
  ]]
];

const buyTiers = ['must', 'agar'];
const kitItems = kit.flatMap(([, items]) => items);

export function addStarterKit(quantities) {
  let added = 0;
  for (const [id, , , quantity, tier] of kitItems) {
    if (!id || !buyTiers.includes(tier) || !catalog.has(id)) continue;
    if ((quantities[id] || 0) < quantity) {
      quantities[id] = quantity;
      added += 1;
    }
  }
  return added;
}

function kitRow([id, label, why, quantity, tier]) {
  const item = catalog.get(id);
  const price = item ? `<span class="kit-price">${quantity > 1 ? quantity + ' × ' : ''}${usd(item[3] / 100)}</span><span class="kit-pack">${item[2]}</span>` : '';
  const shop = item ? `<a href="${item[5]}">${item[4]}</a>` : '';
  return `<li class="kit-item" data-tier="${tier}">
    <div class="kit-what"><strong>${label}</strong><span>${why}</span></div>
    <div class="kit-meta"><span class="kit-tag">${tiers[tier]}</span>${price}${shop}</div>
  </li>`;
}

function kitGroups(keep) {
  return '<div class="kit-groups">' + kit.map(([group, items]) => [group, items.filter(keep)]).filter(([, items]) => items.length)
    .map(([group, items]) => `<section class="kit-group"><h4>${group}</h4><ul class="kit-list">${items.map(kitRow).join('')}</ul></section>`).join('') + '</div>';
}

// The bench's "Buy" total, shared with the one-syringe walkthrough.
export function starterKitTotal() {
  const items = kitItems.filter(([id, , , , tier]) => buyTiers.includes(tier) && catalog.has(id));
  return { cents: items.reduce((sum, [id, , , quantity]) => sum + catalog.get(id)[3] * quantity, 0), count: items.length };
}

function kitCard() {
  const { cents, count } = starterKitTotal();
  return `<section class="panel kit" aria-labelledby="kit-title">
    <div class="kit-head">
      <div><h3 id="kit-title">Everything to buy for a beginner bench</h3>
        <p>Enough to build a still-air box, make your own agar, and bank a culture in water vials and slants. Your Instant Pot Pro is the sterilizer.</p></div>
      <div class="kit-total"><span>All “Buy” items</span><strong>${usd(cents / 100)}</strong><span>${count} products before shipping and tax</span></div>
    </div>
    ${kitGroups(item => buyTiers.includes(item[4]))}
    <details class="kit-more"><summary>Things you probably own, optional upgrades and what to skip (${kitItems.filter(item => !buyTiers.includes(item[4])).length})</summary>
      ${kitGroups(item => !buyTiers.includes(item[4]))}
    </details>
    <div class="kit-actions">
      <button class="button" type="button" data-add-kit>Add every “Buy” item to my shopping list</button>
      <a class="button secondary" href="#purchase">Open the shopping list</a>
      <p class="status" data-kit-status role="status"></p>
    </div>
    <p class="help">Prices come from the shopping list, checked November 30 and December 1, 2026. Choose one route for the still-air box: build it from the tote, or buy the NocBox instead.</p>
  </section>`;
}

const boxDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 520 290" role="img" aria-labelledby="box-svg-title">
    <title id="box-svg-title">A clear tote turned upside down on its own lid, with two round arm holes low on the front wall and plates in the middle of the floor</title>
    <rect x="34" y="246" width="452" height="18" rx="5" fill="var(--sage)" stroke="var(--green)" stroke-width="1.5"/>
    <path d="M58 246 L84 54 Q86 44 96 44 L424 44 Q434 44 436 54 L462 246 Z" fill="rgb(255 253 247 / .7)" stroke="var(--forest)" stroke-width="2"/>
    <path d="M98 62 L420 62" stroke="var(--line-strong)" stroke-width="1.5"/>
    <circle cx="178" cy="198" r="34" fill="var(--paper)" stroke="var(--forest)" stroke-width="2"/>
    <circle cx="342" cy="198" r="34" fill="var(--paper)" stroke="var(--forest)" stroke-width="2"/>
    <ellipse cx="236" cy="238" rx="30" ry="6" fill="#e9e1c8" stroke="var(--green)" stroke-width="1.2"/>
    <ellipse cx="286" cy="238" rx="30" ry="6" fill="#e9e1c8" stroke="var(--green)" stroke-width="1.2"/>
    <ellipse cx="261" cy="231" rx="30" ry="6" fill="#efe8d2" stroke="var(--green)" stroke-width="1.2"/>
    <g font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">
      <circle cx="260" cy="24" r="13" fill="var(--forest)"/><text x="260" y="29">1</text>
      <circle cx="497" cy="255" r="13" fill="var(--forest)"/><text x="497" y="260">2</text>
      <circle cx="178" cy="198" r="13" fill="var(--forest)"/><text x="178" y="203">3</text>
      <circle cx="261" cy="206" r="13" fill="var(--forest)"/><text x="261" y="211">4</text>
    </g>
    <path d="M260 37 L260 44" stroke="var(--forest)" stroke-width="2"/>
  </svg>
  <figcaption><ol class="box-key">
    <li><strong>Clear tub, upside down.</strong> The base of the tote becomes the roof, so you can see straight in.</li>
    <li><strong>Locking lid is the floor.</strong> Clip the tub onto it so the box sits snug.</li>
    <li><strong>Two arm holes about 4 inches across,</strong> set at your natural elbow width. Err on the wide side.</li>
    <li><strong>Work low and in the middle,</strong> with plates and vials laid out before you start.</li>
  </ol></figcaption>
</figure>`;

const potTable = `<div class="table-wrap" tabindex="0" role="region" aria-label="What goes in the Instant Pot and for how long">
  <table class="oyster-table oyster-table-wide stack-table"><caption>What goes in the Instant Pot, and for how long</caption>
    <thead><tr><th scope="col">Item</th><th scope="col">How to load it</th><th scope="col">Time on High</th><th scope="col">Why that long</th></tr></thead>
    <tbody>
      <tr><th scope="row">Agar</th><td data-label="How to load it">Up to 250 mL in a pint jar (half full at most), foil over the mouth or the lid loosened</td><td data-label="Time on High"><strong>150 min</strong></td><td data-label="Why that long">The only time that killed heat-resistant spore indicators in both Instant Pot studies. Agar made this way performed like autoclaved agar.</td></tr>
      <tr><th scope="row">Liquid culture broth</th><td data-label="How to load it">16 oz jar no more than half full, filtered injection-port lid on finger-tight with foil over it</td><td data-label="Time on High"><span><strong>150 min</strong>, same run</span></td><td data-label="Why that long">Plain broth is the easiest load: 15 minutes cleared ordinary microbes from 1.5 L of broth in 2018. The 150-minute cycle adds the spore-level margin.</td></tr>
      <tr><th scope="row">Water vials</th><td data-label="How to load it">Vials two-thirds full, caps loosened a quarter turn, standing in a pint jar with foil over it</td><td data-label="Time on High"><span><strong>150 min</strong>, same run</span></td><td data-label="Why that long">Same evidence. Plain water is the easiest load, but the vials are your long-term bank.</td></tr>
      <tr><th scope="row">Steel tools</th><td data-label="How to load it">Two layers of foil, standing upright in a jar</td><td data-label="Time on High">Ride along in the 150-min run; at least 30 min on their own</td><td data-label="Why that long">Foil-wrapped tools were clean after 15 min; hinged scissors needed 30. That test used soil microbes, not spores.</td></tr>
      <tr><th scope="row">Empty jars and lids for later</th><td data-label="How to load it">Foil over the mouth</td><td data-label="Time on High">Same run</td><td data-label="Why that long">Saves a separate cycle.</td></tr>
      <tr><th scope="row">Never in the pot</th><td colspan="3">Polystyrene Petri dishes, anything sold sterile (syringes, needles, scalpels), tightly sealed jars or vials, living cultures, and bags not rated for pressure cooking.</td></tr>
    </tbody>
  </table></div>`;

const toolTable = `<div class="table-wrap" tabindex="0" role="region" aria-label="How to keep each tool sterile">
  <table class="oyster-table oyster-table-wide stack-table"><caption>How to keep each tool sterile</caption>
    <thead><tr><th scope="col">Tool</th><th scope="col">Buy it sterile?</th><th scope="col">Reuse?</th><th scope="col">How</th></tr></thead>
    <tbody>
      <tr><th scope="row">Disposable scalpel</th><td data-label="Buy it sterile?">Yes, individually wrapped</td><td data-label="Reuse?">For one session</td><td data-label="How">Open the wrapper inside the box. Use a fresh one when you switch to a different culture. Discard it in the sharps container.</td></tr>
      <tr><th scope="row">Syringes and needles</th><td data-label="Buy it sterile?">Yes</td><td data-label="Reuse?">No</td><td data-label="How">A new one for each culture or jar. Straight into the sharps container.</td></tr>
      <tr><th scope="row">Reusable scalpel handle and blades</th><td data-label="Buy it sterile?">No</td><td data-label="Reuse?">Yes</td><td data-label="How">Wrap in two layers of foil and run them with your agar. Unwrap inside the box.</td></tr>
      <tr><th scope="row">Forceps or tweezers (optional)</th><td data-label="Buy it sterile?">No</td><td data-label="Reuse?">Yes</td><td data-label="How">Same as the handle. A needle tip or scalpel tip lifts plugs just as well.</td></tr>
      <tr><th scope="row">Petri dishes</th><td data-label="Buy it sterile?">Yes</td><td data-label="Reuse?">No</td><td data-label="How">Use straight from the sleeve. Polystyrene can’t go in the pot.</td></tr>
      <tr><th scope="row">Jars and media bottles</th><td data-label="Buy it sterile?">No</td><td data-label="Reuse?">Yes</td><td data-label="How">Wash, then sterilize with each load, lids loose or foil over the mouth.</td></tr>
    </tbody>
  </table></div>`;

export function starterLabPage() {
  return `<section class="panel guide-intro">
    <h2>A small lab on your kitchen table</h2>
    <p>Agar work and a culture bank need four things: a still box of air to work in, 70% alcohol to wipe things down, sterile disposable tools, and a way to sterilize agar and water. Your 6-quart Instant Pot Pro handles the last one with a long cycle. No flow hood, no autoclave.</p>
    <p class="chips"><a class="chip" href="#starter-lab/buy">What to buy</a><a class="chip" href="#starter-lab/pot">Instant Pot times</a><a class="chip" href="#starter-lab/agar">Agar recipe</a><a class="chip" href="#culture-bank">Culture bank</a><a class="chip" href="#process">Full process map</a></p>
  </section>
  ${docLayout(toc('starter-lab', 'Beginner lab setup sections', sections), `
  <section class="lab-section">
    ${sectionHeading('starter-buy', '01 / SHOPPING', 'What to buy', 'Everything for the bench, sorted into what to buy now, what you probably already own, and what to skip.')}
    ${kitCard()}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-box', '02 / WORKSPACE', 'Build a still-air box (or buy one)', 'A clear box that keeps air still while you open plates and vials. Build one from a tote in about ten minutes.')}
    <div class="compare-pair">
      <div class="good"><h3>Build it</h3><span class="big">$18</span><p>Clear tote with a locking lid plus an empty can. Rigid, easy to see through, and you choose the hole spacing. The recommended pick.</p></div>
      <div><h3>Buy a NocBox</h3><span class="big">$75</span><p>Collapsible, with adjustable arm ports, a side port for cords and zippered doors for loading and cleaning.</p></div>
    </div>
    ${boxDiagram}
    <h3 class="steps-title">Build it</h3>
    <ol class="steps">
      <li><h3>Pick the tote</h3><p>Clear, with a locking lid. Fungi Academy suggests 80–110 quarts for elbow room; a smaller tote such as the 17-gallon (68-quart) IKEA SAMLA in the shopping list is enough for plates, vials and pint jars.</p></li>
      <li><h3>Flip it and mark the holes</h3><p>Set the tub upside down on its lid. Sit as if you were working, slide your forearms under the front edge, and mark where they fall naturally. Draw two circles about 4 inches across at that width. Too wide is more comfortable than too narrow.</p></li>
      <li><h3>Melt the holes</h3><p>Heat the bottom of a metal can at least 4 inches across on the stove or with a torch, then press it through the plastic at each mark. Hold the can with pliers or a thick mitt and open a window; melting plastic smells and the can gets very hot.</p></li>
      <li><h3>Smooth the edges</h3><p>Once cool, sand or scrape the rims so nothing snags your sleeves or gloves.</p></li>
    </ol>
    <h3 class="steps-title">Use it</h3>
    <ol class="steps">
      <li><h3>Clean, then wait</h3><p>Wipe the inside with a damp cloth and mild cleanser, then spray with 70% isopropyl alcohol inside and out and wipe dry. Give it time to dry completely and let the vapor clear.</p></li>
      <li><h3>Load everything first</h3><p>Wipe each plate sleeve, jar, vial rack and scalpel wrapper with alcohol and set it inside before you start, so your arms go in once and stay in.</p></li>
      <li><h3>Gloves, alcohol, slow hands</h3><p>Put on gloves, spray them and your forearms, and slide your arms in slowly. Keep movements small, work low and in the middle, and open each plate only as far and as long as you need, holding the lid over it like a shield.</p></li>
      <li><h3>Light, not flame</h3><p>A phone flashlight on the roof lights the work. Never use a flame or a hot tool inside the box: alcohol vapor can ignite.</p></li>
    </ol>
    ${sourcesLine('sabBuild', 'sabUse')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-alcohol', '03 / CLEANING', '70% isopropyl alcohol: what it does and doesn’t do', 'Your disinfectant for surfaces, gloves and the outsides of containers. It is not a sterilizer.')}
    <div class="lab-card-grid">
      <div class="callout"><p><strong>Buy 70%, not 91% or 99%.</strong> The CDC puts alcohol’s best killing range at 60–90% in water. Pure alcohol works worse, because microbes’ proteins break down faster when water is present.</p></div>
      <div class="callout warn"><p><strong>It doesn’t kill bacterial spores.</strong> Alcohol kills fungi and active bacteria quickly but not spores, so it cleans surfaces while tools, agar and water still go through the pressure cycle.</p></div>
    </div>
    <div class="table-wrap"><table class="oyster-table"><caption>Where alcohol goes</caption>
      <thead><tr><th scope="col">Spray and wipe</th><th scope="col">Never</th></tr></thead>
      <tbody>
        <tr><td>Inside and outside of the still-air box, the table under it, gloves and forearms</td><td>Into an open plate, jar or vial</td></tr>
        <tr><td>Plate sleeves, jar lids, vial caps, syringe ports and scalpel wrappers before they go in the box</td><td>Near a flame, stove or hot tool. It is flammable, so let it dry and air out first</td></tr>
        <tr><td>The work surface between steps</td><td>As a replacement for the pressure cycle on tools you reuse</td></tr>
      </tbody></table></div>
    <p class="help">Alcohol evaporates fast, so wipe surfaces while they’re still wet rather than misting once and walking away. Store it somewhere cool and ventilated.</p>
    ${sourcesLine('cdcAlcohol', 'sabUse')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-tools', '04 / TOOLS', 'Do I need a scalpel?', 'Yes. Buy sterile disposable scalpels; they make every agar and vial step simpler and remove the need for a flame.')}
    <div class="lab-recipe-grid">
      <article class="lab-recipe-overview"><p class="lab-eyebrow">RECOMMENDED</p><h3>Sterile disposable scalpels</h3><p>Individually wrapped and ready to use, about $1.40 each in a five-pack. Either a curved #10 or a pointed #11 blade cuts agar wedges and 5–6 mm vial plugs. Use one per session; the same blade can cut many plugs from one clean plate, but take a fresh one when you switch cultures.</p></article>
      <article class="lab-recipe-overview"><p class="lab-eyebrow">LATER</p><h3>Reusable handle and blades</h3><p>Cheaper over time. Wrap the handle and blades in two layers of foil, run them with your agar, and unwrap them inside the still-air box. Many growers flame blades instead, but a flame doesn’t belong in or near a box you just wiped with alcohol.</p></article>
    </div>
    ${toolTable}
    <p class="help">Used needles and blades go straight into a sharps container. When it is about three-quarters full, follow your area’s rules: drop-off sites, household hazardous waste collection or mail-back programs.</p>
    ${sourcesLine('ipstudy', 'sabBuild', 'sabUse', 'sharps')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-pot', '05 / STERILIZING', 'Sterilize agar, water and tools in the Instant Pot Pro', 'One 150-minute cycle handles a batch of agar, a jar of water vials and your steel tools together.')}
    ${potTable}
    <ol class="steps">
      <li><span class="when">Before you start</span><h3>Rack in, 500 mL of water</h3><p>Both Instant Pot studies used 500 mL of water in the pot. That is more than the Pro’s 375 mL minimum, a sensible margin for a long cycle.</p></li>
      <li><span class="when">Loading</span><h3>Jars on the rack, lids loose</h3><p>Agar jars no more than half full, foil over each mouth or two-piece lids just loose enough to vent. Nothing should touch the lid or block the valves, and the lid must close normally.</p></li>
      <li><span class="when">As it heats</span><h3>Let it push the air out on its own</h3><p>Air left in the pot makes it cooler at the same pressure reading. That is why stovetop canners vent a steady stream of steam for 10 minutes before the weight goes on. The Instant Pot has no venting stage: as it heats, steam pushes some air out past the float valve until the valve rises and seals. Don’t hold the float valve down or switch the release to Venting to stretch this out; no tested procedure exists for the Pro. Both studies’ 150-minute results came from normal cycles like this.</p></li>
      <li><span class="when">Settings</span><h3>Pressure Cook, High, 150 minutes</h3><p>Use the custom Pressure Cook program with Keep Warm off. The Pro’s Sterilize preset stops at 30 minutes, too short for this. On High the Pro runs at 10.2–11.6 psi.</p></li>
      <li><span class="when">After the cycle</span><h3>Natural release only</h3><p>Let the pressure fall on its own until the float valve drops, usually 20–45 minutes or more. Venting quickly can make hot liquid boil over. Open the lid away from your face.</p></li>
      <li><span class="when">Every run</span><h3>Keep a control</h3><p>Set aside one poured plate and one water vial from every run and leave them closed at room temperature for three days. In the 2018 test, media that wasn’t sterile showed growth within one to three days at 30 °C; a cooler room can take a little longer. A clean control doesn’t prove sterility, but a contaminated one tells you the whole run failed.</p></li>
    </ol>
    ${card('THE EVIDENCE', 'Why 150 minutes?', 'The Pro runs cooler than a lab autoclave, and 150 minutes is the time that killed the toughest test spores in other Instant Pot models.',
      `<p>A lab autoclave reaches about 121 °C at 15 psi. On High, Instant Pots run at 10.2–11.6 psi, about 115–118 °C, so they need longer.</p>
      <ul><li><strong>2018, Instant Pot DUO80:</strong> 15 minutes sterilized 1.5 L of broth or agar of ordinary microbes. Foil-wrapped steel tools coated in soil microbes were clean after 15 minutes; hinged scissors needed 30. Heat-resistant spore indicators sitting at the bottom of a liter of water needed at least 150 minutes; half survived 120.</li>
      <li><strong>2025, Instant Pot Ultra 60:</strong> with 500 mL of water in the pot, 45, 90 and 120 minutes did not reliably kill the spore indicator; 150 minutes killed it in both runs. Agar made with that cycle grew test bacteria much like autoclaved agar. The authors kept each flask no more than half full to prevent boil-over.</li></ul>
      <p><strong>Trapped air.</strong> A pressure reading counts air and steam together, but only the steam sets the temperature. At the Pro’s 11.6 psi, pure steam is about 117 °C; the same reading with 2 psi of trapped air is closer to 115 °C. USDA has stovetop canners vent for 10 minutes for this reason, and the CDC notes that air left in a steam sterilizer slows heating, especially in dense or wrapped loads. Neither Instant Pot study describes a venting step before pressurizing, so their 150-minute results already include whatever air the cooker clears on its own. That is one more reason not to shorten the cycle.</p>
      <p>The 2018 study vented each cooker within five minutes of the end of a run. This guide uses natural release instead, because jars of hot liquid can boil over when pressure drops fast.</p>
      <p>Neither study tested the Pro, mushroom agar or your jars, which is why every run keeps a control. Some growers use 30–45 minutes for agar and report few problems; that is experience, not a tested cycle.</p>
      <p><strong>Canning food is different.</strong> The National Center for Home Food Preservation does not support USDA canning processes in electric multicookers: temperatures inside jars haven’t been studied in them, and small cookers heat up and cool down faster than the canners those times were built on.</p>`,
      ['ipstudy', 'ipagar', 'ipmanual', 'cdcSteam', 'nchfpVent', 'nchfpMulticooker', 'noPourReddit'])}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-agar', '06 / AGAR', 'Make malt extract agar plates', 'Two pint jars make about 20–24 plates. Pour while the agar is still liquid but comfortable to hold.')}
    <div class="lab-recipe-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">MALT EXTRACT AGAR · 500 ML</p><h3>Ingredients</h3>
        <table class="lab-table"><tr><td>Distilled water</td><td>500 mL (about 2 cups + 2 tbsp)</td></tr><tr><td>Light dry malt extract</td><td>10 g</td></tr><tr><td>Agar powder</td><td>10 g</td></tr><tr><td>Nutritional yeast (optional)</td><td>1 g, which makes it malt yeast agar</td></tr></table>
        <p>That is 2% malt and 2% agar, the same strength as the Lab’s 250 mL recipe. Split it between two pint jars, 250 mL each, so neither is more than half full.</p></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">YIELD AND STORAGE</p><h3>What you get</h3>
        <p>About 20 mL covers the bottom of a 90 mm plate, so each 250 mL jar pours 10–12 plates.</p>
        <p>North Spore stores sealed plates at room temperature or in the fridge and gives them about two months. Store them upside down so condensation doesn’t drip onto the agar.</p></div>
    </div>
    <ol class="steps">
      <li><span class="when">Mix</span><h3>Weigh into cold water</h3><p>Stir the malt and agar into the distilled water, then pour 250 mL into each pint jar. The agar won’t dissolve until it gets hot; it melts during the cycle.</p></li>
      <li><span class="when">Cover</span><h3>Foil or a loose lid</h3><p>Foil over the mouth, or the lid snug and then backed off slightly so pressure can escape.</p></li>
      <li><span class="when">Cook</span><h3>150 minutes with the rest of the load</h3><p>Add the jar of water vials and any foil-wrapped tools, then follow the Instant Pot steps above with natural release.</p></li>
      <li><span class="when">Cool</span><h3>Swirl, then wait until you can hold it</h3><p>With an oven mitt, swirl each jar gently to mix the melted agar. Move the jars into the still-air box and wait until they are comfortable to hold, but don’t let them set.</p></li>
      <li><span class="when">Pour</span><h3>Bottom of the stack up</h3><p>Stack the plates, lift the stack above the bottom plate, pour about 20 mL into it and close it; work up the stack. Open each plate only as far as the jar needs.</p></li>
      <li><span class="when">Set and check</span><h3>Lids on, then three days on the counter</h3><p>Leave the plates until firm, flip them upside down and keep them closed at room temperature for three days. Throw out any plate with growth; bag and store the clean ones upside down.</p></li>
    </ol>
    ${card('OPTIONAL', 'Make your own slants', 'After you have bought slants once, you can make more in screw-cap glass tubes.',
      `<ol><li>Heat the agar mix in short bursts, stirring, until the powder dissolves, then fill heat-safe screw-cap glass culture tubes about one-third full.</li><li>Stand them upright in a jar with the caps loose and run them with the agar load.</li><li>After natural release, lean the rack against something so the agar sets at a long angle. North Spore lets slants set for at least four hours.</li><li>Leave the caps loose while condensation clears, then tighten them once the agar is firm.</li></ol><p>For the first master bank, use purchased slants so your long-term copies don’t depend on an untested batch.</p>`,
      ['labskills'])}
    ${sourcesLine('labskills', 'ipagar', 'ipstudy')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-broth', '07 / LIQUID CULTURE', 'Make liquid culture broth', 'The two jars from the two-jar method, cooked in the same run as your agar and checked before anything living goes in.')}
    <div class="lab-recipe-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">PER 16 OZ JAR · 3% MALT</p><h3>Broth for the two jars</h3>
        <table class="lab-table"><tr><td>Jar A (master)</td><td>200 mL distilled water + 6 g light dry malt extract</td></tr><tr><td>Jar B (working)</td><td>225 mL distilled water + 7 g light dry malt extract</td></tr><tr><td>Agar</td><td><strong>None</strong> — it must stay liquid</td></tr></table>
        <p>North Spore’s broth uses 2% malt plus 0.2% yeast instead (4 g malt and 0.4 g yeast per 200 mL). Both are working recipes; no study ranks them. Pick one and keep it the same between batches.</p></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">WHAT YOU NEED</p><h3>Jars and lids</h3>
        <p>Two 16 oz wide-mouth jars, each with a <strong>filtered injection-port lid</strong>: a 0.22 µm gas-exchange filter plus a self-healing port, so you can inject and draw culture without opening the jar.</p>
        <p>Rather skip cooking broth? A sterile broth kit from the shopping list replaces steps 1–5.</p></div>
    </div>
    <ol class="steps">
      <li><span class="when">Mix</span><h3>Dissolve the malt</h3><p>Stir the malt extract into warm distilled water until no clumps remain, then pour each jar’s amount. Malt dissolves easily; nothing needs to cook first.</p></li>
      <li><span class="when">Fill</span><h3>Stay under half full</h3><p>A 16 oz jar holds about 470 mL, so keep each jar under about 235 mL. That leaves room to swirl and keeps hot broth from boiling over; the 2025 Instant Pot study kept its flasks no more than half full for exactly that reason.</p></li>
      <li><span class="when">Cap</span><h3>Lid finger-tight, foil on top</h3><p>Screw the filtered lid on finger-tight, or as its maker directs for pressure cooking; the filter lets the jar breathe, and a jar must never be sealed airtight. Cover the lid with a square of foil to keep the filter dry and the port clean.</p></li>
      <li><span class="when">Cook</span><h3>150 minutes with the agar</h3><p>Stand the jars on the rack with the rest of the load and follow the Instant Pot steps above: 500 mL of water in the pot, Pressure Cook on High for 150 minutes, natural release. If everything doesn’t sit flat on the rack, run the broth in a second cycle.</p></li>
      <li><span class="when">3 days</span><h3>Cool, then watch for clouding</h3><p>Leave the sealed jars at room temperature for three days before using them. Broth that stays clear passed; cloudy or filmy broth failed and goes in the trash unopened. In the 2018 study, media that wasn’t sterile turned cloudy within one to three days at 30 °C.</p></li>
      <li><span class="when">Inoculate</span><h3>Through the port, in the still-air box</h3><p>Wipe the port with 70% alcohol and let it dry. With a new sterile needle, inject a few milliliters from your syringe into Jar A. Jar B gets a few milliliters from Jar A once Jar A has grown. Label each jar with strain, passage, date and its role.</p></li>
      <li><span class="when">1–2 weeks</span><h3>Grow it out</h3><p>Keep the jars at 65–75 °F and swirl gently once a day without splashing the filter. North Spore’s kit develops visible mycelium in about 7–14 days.</p></li>
      <li><span class="when">Before a big batch</span><h3>Test it, then store it</h3><p>Broth can hide bacteria, so put a drop on a plate or inoculate one small grain jar first. Refrigerate an established master of a cold-tolerant strain. North Spore rates colonized broth from its kit for up to four months but gives the liquid cultures it sells two months, so plan on a fresh Jar A from the bank every two to four months. Never refrigerate pink oyster culture.</p></li>
    </ol>
    ${sourcesLine('ipstudy', 'ipagar', 'liquidKit', 'oysterStorage', 'labskills', 'cdcAlcohol', 'lcReddit')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-vials', '08 / BANK VIALS', 'Which vials to buy for water storage', '2 mL polypropylene cryovials with an external-thread screw cap and a silicone seal.')}
    <div class="lab-recipe-grid">
      <article class="lab-recipe-overview"><p class="lab-eyebrow">WHAT TO LOOK FOR</p><h3>2 mL cryovials</h3><ul>
        <li><strong>Polypropylene</strong>, the plastic used for lab vials that go through heat and cold.</li>
        <li><strong>External thread</strong>: the cap screws over the outside, so the threads sit outside the sealed space.</li>
        <li><strong>Silicone or elastomer seal</strong> in the cap for a tight, leak-free closure.</li>
        <li><strong>Self-standing</strong> base so they stand in a jar during the cycle.</li>
        <li><strong>Autoclavable</strong> or rated to 121 °C, if you plan to pressure-cook them.</li></ul></article>
      <article class="lab-recipe-overview"><p class="lab-eyebrow">WHERE TO GET THEM</p><h3>Two listings checked December 1, 2026</h3>
        <p><strong>Boekel Scientific, 100 for $30.</strong> Polypropylene, external thread, silicone washer, self-standing. The listing gives no autoclave rating, so run one test vial first: it should come out unwarped and seal when tightened.</p>
        <p><strong>NEST 607401, 500 for $154.19.</strong> Sold sterile and rated from −196 °C to 121 °C, but only by the case.</p></article>
    </div>
    <ol class="steps">
      <li><span class="when">Fill</span><h3>Two-thirds full of distilled water</h3><p>About 1.2–1.5 mL in a 2 mL vial, leaving room for 3–4 plugs. One grower’s method used about 3 mL in a 1-dram glass vial instead.</p></li>
      <li><span class="when">Cook</span><h3>Caps loose, standing in a jar</h3><p>Loosen each cap a quarter turn, stand the vials upright in a pint jar, cover the jar with foil and run it with the agar for 150 minutes.</p></li>
      <li><span class="when">Seal</span><h3>Tighten in the still-air box</h3><p>Once cool, tighten every cap inside the box and wipe the outsides with alcohol.</p></li>
      <li><span class="when">Check</span><h3>A week on the counter</h3><p>Leave the sealed vials at room temperature for a week and discard any that turn cloudy before you put culture in the rest.</p></li>
    </ol>
    <div class="lab-card-grid">
      <div class="callout warn"><p><strong>Plain distilled water only.</strong> Bacteriostatic water contains a benzyl alcohol preservative made to stop microbes from growing. Tap and mineral water add minerals and microbes.</p></div>
      <div class="callout"><p><strong>Other containers that work.</strong> The USDA collection used cryovials, the International Mycological Institute method uses small McCartney bottles, and one grower used 1-dram glass vials. Avoid snap-cap tubes, which can pop open and dry out.</p></div>
    </div>
    <p class="chips"><a class="chip" href="#culture-bank/build">Next: build the bank</a><a class="chip" href="#culture-bank/method-water">How water storage works</a></p>
    ${sourcesLine('cryovialBoekel', 'cryovialNest', 'burdsall', 'kishWater', 'bacteriostatic')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-week', '09 / PUTTING IT TOGETHER', 'Your first lab week', 'From an empty table to a syringe on agar in about five days.')}
    <ol class="steps">
      <li><span class="when">Day 1 · 30 minutes</span><h3>Build and clean the still-air box</h3><p>Melt the holes, smooth them, wash the box and let it air out.</p></li>
      <li><span class="when">Day 2 · about 4 hours, mostly waiting</span><h3>One Instant Pot run</h3><p>Agar, a pint jar of 15 water vials, the two broth jars and your foil-wrapped tools, as many as sit flat on the rack: 500 mL of water in the pot, 150 minutes on High, natural release. Run a second cycle for anything that doesn’t fit. Pour plates in the box once the agar is comfortable to hold, then tighten the vial caps.</p></li>
      <li><span class="when">Days 3–5</span><h3>Wait and check</h3><p>Plates upside down, vials and broth jars on the counter. Throw out anything with growth or cloudiness. Your control plate and vial tell you how the run went.</p></li>
      <li><span class="when">Day 5</span><h3>Syringe onto plates</h3><p>Put a drop from the purchased syringe on two or three of the <em>purchased</em> plates, and start Jar A. Keep your homemade plates for practice and later transfers until a few batches stay clean.</p></li>
      <li><span class="when">Days 10–21</span><h3>Clean up and bank</h3><p>Move the cleanest edge to a fresh plate, then cut that plate into your water vials and slants in one session.</p></li>
    </ol>
    <p class="chips"><a class="chip" href="#culture-bank/build">Culture bank: first month</a><a class="chip" href="#lab/liquid-only">Start Jar A</a><a class="chip" href="#purchase">Shopping list</a></p>
  </section>`)}`;
}
