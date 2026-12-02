import { card, sectionHeading, toc, docLayout, sourcesLine } from './ui.js';
import { R, agarUse, schedule, rules } from './route.js';
import { catalog, price, money, orderList, orderTotal, orderSpec, addItems } from './cart.js';

// Bench and methods: the detail behind the bench steps in the plan. Still-air box, 70% alcohol,
// disposable tools, the Instant Pot Pro as the sterilizer, jars and lids, agar, broth and vials.
// Every route number comes from route.js; prices and the first order come from cart.js.

const sections = [
  ['buy', 'What to buy'], ['box', 'Still-air box'], ['alcohol', '70% alcohol'], ['tools', 'Scalpel and tools'],
  ['pot', 'The Instant Pot cycle'], ['lids', 'Jars and lids'], ['agar-plan', 'Where agar is needed'], ['agar', 'Pour your own plates'],
  ['broth', 'Liquid culture broth'], ['vials', 'Water vials'], ['week', 'Your first lab week']
];

// The first order is shared with the plan, the home page and the shopping list.
export const addStarterKit = quantities => addItems(orderSpec(['now']), quantities);
export const starterKitTotal = () => orderTotal(['now']);

// Day number of a run-sheet task, counting the day the order arrives as day 1.
function dayOf(id) {
  let day = 1;
  for (let task = schedule.find(item => item.id === id); task && task.after !== null; task = schedule.find(item => item.id === task.after)) day += task.days;
  return day;
}

const ruleNote = id => {
  const [, title, why] = rules.find(([key]) => key === id);
  return `<p class="rule-note"><span class="rule-tag">Rule</span> <strong>${title}.</strong> ${why}</p>`;
};

/* ---------- What to buy ---------- */
// [catalog id or '', label, why]
const extras = [
  ['Optional', 'optional', [
    ['still-air', 'NocBox still-air box', 'Buy instead of building if you want a collapsible box with adjustable arm ports.'],
    ['scalpel-handle', 'Reusable scalpel handle and blades', 'Cheaper over time, but each blade needs a foil-wrapped pressure cycle.'],
    ['parafilm', 'Parafilm sealing film', 'Seals plate and slant seams; one roll lasts years. Screw-cap vials don’t need it.'],
    ['agar-mix', 'Malt extract agar premix', 'One powder instead of agar plus malt, if you pour your own plates.'],
    ['broth-kit', 'Sterile liquid culture broth kit', 'If you would rather not cook your own broth.']
  ]],
  ['Skip for now', 'skip', [
    ['hood', 'HEPA flow hood', 'A still-air box handles plates, vials and small jars.'],
    ['canner', '15 psi pressure canner', 'Only for sterilizing your own grain or supplemented blocks. The route buys sterile grain instead.'],
    ['', 'Stir plate, glass Petri dishes, alcohol lamp or torch', 'Disposable scalpels replace flame sterilizing, and a flame never goes near alcohol.']
  ]]
];

function extraRow(tier, [id, label, why]) {
  const item = catalog.get(id);
  return `<li class="kit-item" data-tier="${tier}">
    <div class="kit-what"><strong>${label}</strong><span>${why}</span></div>
    <div class="kit-meta"><span class="kit-tag">${tier === 'skip' ? 'Skip for now' : 'Optional'}</span>${item ? `<span class="kit-price">${money(item[3])}</span><span class="kit-pack">${item[2]}</span><a href="${item[5]}">${item[4]}</a>` : ''}</div>
  </li>`;
}

const extrasPanel = () => `<section class="panel kit extras-panel" aria-labelledby="extras-title">
  <div class="kit-head"><div><h3 id="extras-title">Optional, or skip for now</h3><p>Nothing here is needed for the route. Prices are from the same shopping list.</p></div></div>
  <div class="kit-groups">${extras.map(([group, tier, items]) => `<section class="kit-group"><h4>${group}</h4><ul class="kit-list">${items.map(item => extraRow(tier, item)).join('')}</ul></section>`).join('')}</div>
</section>`;

/* ---------- Still-air box ---------- */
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

/* ---------- Instant Pot ---------- */
const potTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="What goes in the Instant Pot and for how long">
  <table class="oyster-table oyster-table-wide stack-table"><caption>What goes in the Instant Pot, and for how long</caption>
    <thead><tr><th scope="col">Item</th><th scope="col">How to load it</th><th scope="col">Time on High</th><th scope="col">Why that long</th></tr></thead>
    <tbody>
      <tr><th scope="row">Liquid culture broth</th><td data-label="How to load it">${R.broth.jarOz} oz jar holding less than ${R.broth.maxMl} mL, filtered injection-port lid on finger-tight with foil over it</td><td data-label="Time on High"><strong>${R.pot.minutes} min</strong></td><td data-label="Why that long">Plain broth is the easiest load: 15 minutes cleared ordinary microbes from 1.5 L of broth in 2018. The full cycle adds the spore-level margin.</td></tr>
      <tr><th scope="row">Vault vials</th><td data-label="How to load it">All ${R.bank.vials}, ${R.bank.vialFillMl} mL each, caps loosened a quarter turn, standing in a pint jar with foil over it</td><td data-label="Time on High"><span><strong>${R.pot.minutes} min</strong>, same run</span></td><td data-label="Why that long">Same evidence. Plain water is an easy load, but the vials are your long-term vault.</td></tr>
      <tr><th scope="row">Agar, if you pour your own</th><td data-label="How to load it">Up to ${R.agar.waterMl / R.agar.jars} mL in a pint jar (half full at most), foil over the mouth or the band backed off</td><td data-label="Time on High"><span><strong>${R.pot.minutes} min</strong>, same run or a second one</span></td><td data-label="Why that long">The only time that killed heat-resistant spore indicators in both Instant Pot studies. Agar made this way performed like autoclaved agar.</td></tr>
      <tr><th scope="row">Steel tools</th><td data-label="How to load it">Two layers of foil, standing upright in a jar</td><td data-label="Time on High">Ride along in the full run; at least 30 min on their own</td><td data-label="Why that long">Foil-wrapped tools were clean after 15 min; hinged scissors needed 30. That test used soil microbes, not spores.</td></tr>
      <tr><th scope="row">Empty jars and lids for later</th><td data-label="How to load it">Foil over the mouth</td><td data-label="Time on High">Same run</td><td data-label="Why that long">Saves a separate cycle.</td></tr>
      <tr><th scope="row">Never in the pot</th><td colspan="3">Polystyrene Petri dishes, anything sold sterile (syringes, needles, scalpels, bought slants), tightly sealed jars or vials, living cultures, and bags not rated for pressure cooking.</td></tr>
    </tbody>
  </table></div>`;

const proLimits = () => card('THE PRO’S LIMITS', 'What the 6-quart Pro can and can’t do', 'Broth, water, agar and steel tools, yes. Dense grain or supplemented sawdust, no: those need a 15 psi canner or a bought sterile bag.',
  `<table class="lab-table">
    <tr><td>Program</td><td>${R.pot.setting}, custom time, Keep Warm ${R.pot.keepWarm}</td></tr>
    <tr><td>High pressure</td><td>${R.pot.psi}, about 115–117 °C near sea level. A 15 psi canner reaches about 121 °C.</td></tr>
    <tr><td>Sterilize preset</td><td>Stops at 30 minutes, too short for this</td></tr>
    <tr><td>Water in the pot</td><td>${R.pot.minWaterMl} mL is the Pro’s minimum; the route uses ${R.pot.waterMl} mL</td></tr>
    <tr><td>Release</td><td>${R.pot.release}, usually ${R.pot.releaseMinutes} minutes or more</td></tr>
  </table>
  <ul>
    <li><strong>What it can treat.</strong> Blank broth, water vials, agar and foil-wrapped steel tools, before anything living goes in. Never an inoculated jar or bag.</li>
    <li><strong>What it can’t.</strong> Hydrated grain and supplemented sawdust are dense and slow to heat through. No study has validated any Pro cycle for them, which is why the route buys sterile grain and pasteurizes pellets with boiling water. A dedicated 15 psi canner or a bought sterile bag is the reliable next step for dense loads.</li>
    <li><strong>Operating limits.</strong> Use only the containers and loads your manual allows. Never put loose sawdust on the heating base, never let plastic or expanding material near the valves, never pressure-cook a sealed container, never alter the pressure valve and never pass the fill line.</li>
    <li><strong>The lid.</strong> Wait for the float valve to drop on its own. Never force the lid, and open it away from your face.</li>
    <li><strong>An aborted cycle does not count.</strong> If the pot stops early, from a burn warning or a power cut, treat the load as untreated: run it again from cold for the full time, or throw the media out.</li>
    <li><strong>What growers report.</strong> One grower reported a blue oyster block after about three hours in an Instant Pot; another prefers it for agar and liquid culture over dense supplemented bags; a bulk-substrate report describes a burn error. These are single reports, not a tested recipe.</li>
  </ul>`,
  ['ipmanual', 'proofficial', 'ipstudy', 'ipagar', 'ipreddit1', 'ipreddit2', 'ipreddit3', 'nchfpVent', 'nchfpMulticooker']);

const jarFit = () => card('JAR FIT', 'Jar fit in the 6-quart Pro', `The route’s ${R.broth.jarOz} oz jars sit on the supplied rack. Quart jars, liners and other racks only matter if you want bigger jars.`,
  `<p>Before a run, check that the jars sit on a stable support and the lid closes with room to spare. Nothing may touch the lid or the valves.</p>
  <h3>Quart jars and silicone liners</h3>
  <p><strong>Firsthand report, October 27, 2025.</strong> Shroomery user Splittinghairs reported replacing the stock steam rack with two silicone liners and fitting four wide-mouth quart Mason jars. The post doesn’t say which cooker or what size it was, the liner link comes straight from the post, and whether the liner is perforated or solid is unconfirmed.</p>
  <p><strong>Other grower comments.</strong> In February 2025, r/MushroomGrowers commenters suggested collapsible silicone liners, silicone spacers or jar rings to keep glass off the cooker bottom. These are suggestions, not tests. Heat tolerance, stable support under filled jars and clearance around the lid and valves all matter in your 6-quart Pro.</p>
  <p><strong>The LadayPoa mesh.</strong> There is no firsthand report for the thin mesh seen at $6.39 for ten, and nothing independent on how it holds up under filled jars over repeated pressure cycles. Ask the makers whether that mesh and load are suitable for pressure cooking in your model before buying it for this.</p>
  <h3>Four rack and liner options</h3>
  <ul>
    <li><strong>Flat silicone liner with round perforations.</strong> If height is the limit, look for an 8-inch liner sold for pressure cooking. The grower’s two liners are the closest firsthand example; their listing leaves the size, perforation pattern and filled-jar load unconfirmed. <a href="https://www.amazon.com/s?k=8+inch+flat+perforated+silicone+liner+pressure+cooker">Search Amazon for similar liners</a></li>
    <li><strong>LadayPoa fine silicone mesh.</strong> Sold for food steaming. Its behavior under filled Mason jars during pressure cooking is unverified. <a href="https://www.amazon.com/s?k=LadayPoa+silicone+steamer+mesh">Find the LadayPoa listing on Amazon</a></li>
    <li><strong>Presto 85360 rigid perforated cooking rack.</strong> Presto lists it as nominally 8 inches across, for specific Presto cookers. The rigid surface and openings support jars and let water through; its height and fit in the Pro are unconfirmed. <a href="https://www.amazon.com/s?k=Presto+85360+pressure+cooker+rack">Search Amazon for Presto 85360</a></li>
    <li><strong>Instant Pot silicone roasting rack.</strong> About 7 inches across and 1 inch tall, sold for Instant Pot pressure cookers. Measure carefully if quart jars already sit close to the lid. <a href="https://www.amazon.com/s?k=Instant+Pot+official+silicone+roasting+rack+5252241">Search Amazon for the Instant Pot rack</a></li>
  </ul>
  <h3>Size guide for an 8½-inch flat base</h3>
  <table class="lab-table"><thead><tr><th scope="col">Accessory diameter</th><th scope="col">Illustrative fit for two quart jars</th></tr></thead><tbody>
    <tr><th scope="row">6 in</th><td>Likely too narrow to support both bases. Measure the two jars side by side.</td></tr>
    <tr><th scope="row">7 in</th><td>May support both, with less room to position them.</td></tr>
    <tr><th scope="row">8 in</th><td>The first size to measure against the flat base.</td></tr>
    <tr><th scope="row">9 in</th><td>Too wide to sit flat on this base. A flexible liner may curl.</td></tr>
    <tr><th scope="row">10 in or more</th><td>Too wide.</td></tr>
  </tbody></table>
  <p>Measure the flat part of the inner pot, the combined width of the jar bases, and the height of the jars with lids plus any rack. The lid must close normally with the jars upright and clear of its underside and valves.</p>
  <p><strong>Order decision.</strong> Check the Presto rack first if you can confirm its height and fit. If it is too tall, look at a flat 8-inch perforated liner. Confirm support for filled glass jars under pressure before ordering either. Until then, the pint jars on the supplied rack do the job.</p>`,
  ['ipSiliconeReport', 'ipSiliconeLiner', 'ipSiliconeReddit', 'prestoRack', 'prestoRackSize', 'instantRoastingRack', 'ipmanual']);

/* ---------- Tools ---------- */
const toolTable = `<div class="table-wrap" tabindex="0" role="region" aria-label="How to keep each tool sterile">
  <table class="oyster-table oyster-table-wide stack-table"><caption>How to keep each tool sterile</caption>
    <thead><tr><th scope="col">Tool</th><th scope="col">Buy it sterile?</th><th scope="col">Reuse?</th><th scope="col">How</th></tr></thead>
    <tbody>
      <tr><th scope="row">Disposable scalpel</th><td data-label="Buy it sterile?">Yes, individually wrapped</td><td data-label="Reuse?">For one session</td><td data-label="How">Open the wrapper inside the box. Use a fresh one when you switch to a different culture. Discard it in the sharps container.</td></tr>
      <tr><th scope="row">Syringes and needles</th><td data-label="Buy it sterile?">Yes</td><td data-label="Reuse?">No</td><td data-label="How">A new one for each culture or jar. Straight into the sharps container.</td></tr>
      <tr><th scope="row">Reusable scalpel handle and blades</th><td data-label="Buy it sterile?">No</td><td data-label="Reuse?">Yes</td><td data-label="How">Wrap in two layers of foil and run them with a pot load. Unwrap inside the box.</td></tr>
      <tr><th scope="row">Forceps or tweezers (optional)</th><td data-label="Buy it sterile?">No</td><td data-label="Reuse?">Yes</td><td data-label="How">Same as the handle. A needle tip or scalpel tip lifts plugs just as well.</td></tr>
      <tr><th scope="row">Petri dishes</th><td data-label="Buy it sterile?">Yes</td><td data-label="Reuse?">No</td><td data-label="How">Use straight from the sleeve. Polystyrene can’t go in the pot.</td></tr>
      <tr><th scope="row">Jars and media bottles</th><td data-label="Buy it sterile?">No</td><td data-label="Reuse?">Yes</td><td data-label="How">Wash, then sterilize with each load, lids loose or foil over the mouth.</td></tr>
    </tbody>
  </table></div>`;

/* ---------- Jars and lids ---------- */
const lidTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Which jar and lid for each job">
  <table class="oyster-table oyster-table-wide stack-table lid-table"><caption>Pick the lid by what is inside</caption>
    <thead><tr><th scope="col">What’s inside</th><th scope="col">Container</th><th scope="col">Lid</th><th scope="col">In the pot and after</th></tr></thead>
    <tbody>
      <tr class="is-pick"><th scope="row">Broth: Jar A and Jar B</th><td data-label="Container">${R.broth.jarOz} oz wide-mouth jar, less than ${R.broth.maxMl} mL of broth</td><td data-label="Lid"><strong>Filtered injection-port lid</strong>: a 0.22 µm gas-exchange filter plus a self-healing port, ${money(price('lc-lid'))} each</td><td data-label="In the pot and after">Finger-tight with foil over it. Inject and draw through the port without opening the jar. Keep the filter dry.</td></tr>
      <tr><th scope="row">Agar to pour</th><td data-label="Container">Wide-mouth pint jar, half full at most</td><td data-label="Lid">Foil, or the band backed off a little</td><td data-label="In the pot and after">Pour into plates in the still-air box once you can hold the jar.</td></tr>
      <tr><th scope="row">Vault vials</th><td data-label="Container">${R.bank.vialMl} mL screw-cap cryovials, standing in a pint jar</td><td data-label="Lid">Their own caps, loosened a quarter turn</td><td data-label="In the pot and after">Tighten every cap inside the box once cool.</td></tr>
      <tr><th scope="row">Backup slants</th><td data-label="Container">Bought pre-poured screw-cap tubes</td><td data-label="Lid">Their own caps</td><td data-label="In the pot and after">Never in the pot: they arrive sterile.</td></tr>
      <tr><th scope="row">Grain</th><td data-label="Container">A bought sterile ${R.grain.bagLb} lb bag with an injection port and filter patch</td><td data-label="Lid">None</td><td data-label="In the pot and after">Never in the Pro. Dense grain needs a 15 psi canner, so the route buys it sterile.</td></tr>
      <tr><th scope="row">Optional: no-pour agar</th><td data-label="Container">Shallow 4–8 oz jars, 15–25 mL of agar set in each</td><td data-label="Lid">A vented lid made for it</td><td data-label="In the pot and after">The agar sets in the jar, so nothing is poured; open it briefly in the box. Bulkier, with less surface than a plate.</td></tr>
    </tbody>
  </table></div>`;

/* ---------- Where agar is needed ---------- */
const rowPlates = row => row.plates ?? 0;
const rowSlants = row => row.slants ?? 0;
const restartRow = agarUse.find(row => row.step === 'restart');
const optionalRow = agarUse.find(row => row.optional);
const buildPlates = agarUse.filter(row => row.year === 'first').reduce((sum, row) => sum + rowPlates(row), 0);
const yearOneRestarts = R.working.restartsPerYear - 1; // the first Jar A comes from the clean-up plate on banking day
const yearOne = {
  plates: buildPlates + restartRow.plates * yearOneRestarts,
  slants: agarUse.filter(row => row.year === 'first').reduce((sum, row) => sum + rowSlants(row), 0)
};
const everyYear = agarUse.filter(row => row.year === 'every' && !row.optional);
const perYear = {
  plates: everyYear.reduce((sum, row) => sum + rowPlates(row) * (row.perYear ?? 1), 0),
  slants: everyYear.reduce((sum, row) => sum + rowSlants(row) * (row.perYear ?? 1), 0)
};
const optionalPlates = optionalRow.plates * optionalRow.perYear;
const packs = count => Math.ceil(count / R.agar.packPlates);
// Bought plates keep about two months, so one pack goes with each restart; the yearly check shares one.
const yearOnePacks = packs(buildPlates) + yearOneRestarts;
const yearAfterPacks = R.working.restartsPerYear;
const slantPacks = count => Math.ceil(count / R.bank.slantsBought);
const often = row => row.optional ? `One per new Jar B, about ${row.perYear} a year` : row.perYear ? `${row.perYear} a year` : row.year === 'first' ? 'Once' : 'Once a year';
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

const agarTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Every step that uses agar">
  <table class="oyster-table oyster-table-wide stack-table agar-table"><caption>Every step on the route that uses agar</caption>
    <thead><tr><th scope="col">Step</th><th scope="col">Plates</th><th scope="col">Slants</th><th scope="col">How often</th><th scope="col">Bought ones?</th><th scope="col">Why</th></tr></thead>
    <tbody>${agarUse.map(row => `<tr${row.optional ? ' class="is-optional"' : ''}><th scope="row"><a href="#plan/${row.step}">${row.what}</a></th><td data-label="Plates">${row.plates ?? '—'}</td><td data-label="Slants">${row.slants ?? '—'}</td><td data-label="How often">${often(row)}</td><td data-label="Bought ones?">${row.bought}</td><td data-label="Why">${row.why}</td></tr>`).join('')}</tbody>
  </table></div>`;

const agarPlan = () => `${agarTable()}
  <div class="compare-pair agar-totals">
    <div><h3>Year one</h3><span class="big">${plural(yearOne.plates, 'plate')} · ${plural(yearOne.slants, 'slant')}</span><p>The first twelve months from clone day: clone day, the clean-up transfer, proving the vault and ${yearOneRestarts} restarts. The first Jar A comes from the clean-up plate on banking day, and the first yearly check falls in year two.</p></div>
    <div class="good"><h3>Each year after</h3><span class="big">${plural(perYear.plates, 'plate')} · ${plural(perYear.slants, 'slant')}</span><p>${R.working.restartsPerYear} restarts, one yearly spot check and ${R.bank.slants} fresh slants. A re-bank every ${R.bank.renewYears} years adds two more plates. The optional Jar B drops add about ${optionalPlates} plates a year.</p></div>
  </div>
  <div class="agar-paths">
    <article class="lab-recipe-overview is-pick"><p class="lab-eyebrow">MINIMUM AGAR · BOUGHT ONLY</p><h3>Buy every plate and slant</h3>
      <p>Bought plates keep about two months, so buy a pack of ${R.agar.packPlates} shortly before each restart rather than a year’s worth at once. The spares cover the optional Jar B drops.</p>
      <table class="lab-table">
        <tr><td>Year one</td><td>${plural(yearOnePacks, 'pack')} of plates (${money(yearOnePacks * price('poured-mea'))}) and ${plural(slantPacks(yearOne.slants), 'pack')} of slants (${money(slantPacks(yearOne.slants) * price('slants'))}). The first order already holds ${plural(packs(buildPlates), 'pack')} of plates and the slants.</td></tr>
        <tr><td>Each year after</td><td>${plural(yearAfterPacks, 'pack')} of plates and ${plural(slantPacks(perYear.slants), 'pack')} of slants: ${money(yearAfterPacks * price('poured-mea') + slantPacks(perYear.slants) * price('slants'))} a year</td></tr>
      </table></article>
    <article class="lab-recipe-overview"><p class="lab-eyebrow">OPTIONAL · POUR YOUR OWN</p><h3>Make plates in the pot</h3>
      <p>Agar powder (${money(price('agar-powder'))}, about 22 liters a pound) and empty dishes (${money(price('dishes'))} for 20), with malt you already have. Worth it once a few homemade batches come out clean. Each batch is a pot run, and ${R.agar.jars} pint jars pour about ${R.agar.plates} plates, more than one restart needs.</p>
      <p><a href="#starter-lab/agar">How to pour plates</a></p></article>
    <article class="lab-recipe-overview"><p class="lab-eyebrow">NO AGAR AT ALL</p><h3>What you give up</h3>
      <p>Tissue or a syringe straight into Jar A, then Jar B, then grain, with each new Jar A started from the last jar. You lose the purity check, because broth hides bacteria. You lose the bank, so there is nothing to restart from. Every new jar adds a transfer, about P${R.working.restartsPerYear * 5} after five years, and when the line fails you start again from a new kit or a ${money(price(R.strain.catalogId))} syringe.</p>
      <p>The one published archive that skips agar is colonized grain frozen at −80 °C, which needs a lab freezer.</p></article>
  </div>
  ${ruleNote('plate')}
  ${sourcesLine('labskills', 'storage', 'grainFrozen', 'grainCryo2025', 'richter2008', 'degeneration')}`;

/* ---------- Broth or a plate ---------- */
const lcAgarTable = `<div class="table-wrap" tabindex="0" role="region" aria-label="The job broth does and the job a plate does">
  <table class="oyster-table oyster-table-wide stack-table"><caption>Broth or a plate: the job each does</caption>
    <thead><tr><th scope="col">Job</th><th scope="col">Broth (liquid culture)</th><th scope="col">A plate (agar)</th></tr></thead>
    <tbody>
      <tr><th scope="row">Moving the strain into grain</th><td data-label="Broth">Draws through a needle and scales easily</td><td data-label="A plate">Moves by wedge, which means opening the container</td></tr>
      <tr><th scope="row">Getting started</th><td data-label="Broth">Cooked with the vials, or a bought sterile kit</td><td data-label="A plate">Bought plates are ready to use; pouring is optional</td></tr>
      <tr><th scope="row">Seeing contamination</th><td data-label="Broth">Bacteria can grow alongside the mycelium without obvious signs</td><td data-label="A plate">Separate colonies show, and clean growth can be moved away from them</td></tr>
      <tr><th scope="row">Keeping the strain</th><td data-label="Broth">Months at most; refill it from the vault, never from itself</td><td data-label="A plate">Every restart goes through one, and vault plugs and slants are agar</td></tr>
    </tbody>
  </table></div>`;

/* ---------- Page ---------- */
export function starterLabPage() {
  const cloneDay = dayOf('clone');
  return `<section class="panel guide-intro">
    <h2>A small lab on your kitchen table</h2>
    <p>Agar work and the vault need four things: a still box of air to work in, 70% alcohol to wipe things down, sterile disposable tools, and a way to sterilize broth, water and agar. Your 6-quart Instant Pot Pro does the last one with a long cycle, and every run carries its own control. No flow hood, no autoclave.</p>
    <p>This page is the detail behind the bench steps. <a href="#plan">The plan</a> says when to do each one, and the <a href="#cards">bench cards</a> put each session on one printable page.</p>
    <p class="chips"><a class="chip" href="#starter-lab/buy">What to buy</a><a class="chip" href="#starter-lab/pot">The Instant Pot cycle</a><a class="chip" href="#starter-lab/agar-plan">Where agar is needed</a><a class="chip" href="#cards/pot">Pot run card</a><a class="chip" href="#culture-bank">How a culture bank works</a></p>
  </section>
  ${docLayout(toc('starter-lab', 'Bench and methods sections', sections), `
  <section class="lab-section">
    ${sectionHeading('starter-buy', '01 / SHOPPING', 'What to buy', 'The whole first order in one list: the bench, the vault, the broth jars and the first bucket, with one total.')}
    ${orderList({ id: 'starter-order' })}
    ${extrasPanel()}
    <p class="help">Choose one route for the still-air box: build it from the tote in the first order, or buy the NocBox and leave the tote off.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-box', '02 / WORKSPACE', 'Build a still-air box (or buy one)', 'A clear box that keeps air still while you open plates and vials. Build one from a tote in about ten minutes.')}
    <div class="compare-pair">
      <div class="good"><h3>Build it</h3><span class="big">${money(price('clear-tote'))}</span><p>Clear tote with a locking lid plus an empty can. Rigid, easy to see through, and you choose the hole spacing. The recommended pick.</p></div>
      <div><h3>Buy a NocBox</h3><span class="big">${money(price('still-air'))}</span><p>Collapsible, with adjustable arm ports, a side port for cords and zippered doors for loading and cleaning.</p></div>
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
    ${ruleNote('burns')}
    ${sourcesLine('sabBuild', 'sabUse', 'cdcAlcohol')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-alcohol', '03 / CLEANING', '70% isopropyl alcohol: what it does and doesn’t do', 'Your disinfectant for surfaces, gloves and the outsides of containers. It is not a sterilizer.')}
    <div class="lab-card-grid">
      <div class="callout"><p><strong>Buy 70%, not 91% or 99%.</strong> The CDC puts alcohol’s best killing range at 60–90% in water. Pure alcohol works worse, because microbes’ proteins break down faster when water is present.</p></div>
      <div class="callout warn"><p><strong>It doesn’t kill bacterial spores.</strong> Alcohol kills fungi and active bacteria quickly but not spores, so it cleans surfaces while tools, broth, agar and water still go through the pressure cycle.</p></div>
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
      <article class="lab-recipe-overview"><p class="lab-eyebrow">RECOMMENDED</p><h3>Sterile disposable scalpels</h3><p>Individually wrapped and ready to use, about ${money(Math.round(price('scalpels') / 5))} each in a five-pack. Either a curved #10 or a pointed #11 blade cuts agar wedges and ${R.bank.plugMm} mm vial plugs. Use one per session; the same blade can cut many plugs from one clean plate, but take a fresh one when you switch cultures.</p></article>
      <article class="lab-recipe-overview"><p class="lab-eyebrow">LATER</p><h3>Reusable handle and blades</h3><p>Cheaper over time. Wrap the handle and blades in two layers of foil, run them with a pot load, and unwrap them inside the still-air box. Many growers flame blades instead, but a flame doesn’t belong in or near a box you just wiped with alcohol.</p></article>
    </div>
    ${toolTable}
    <p class="help">Used needles and blades go straight into a sharps container. When it is about three-quarters full, follow your area’s rules: drop-off sites, household hazardous waste collection or mail-back programs.</p>
    ${sourcesLine('ipstudy', 'sabBuild', 'sabUse', 'sharps')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-pot', '05 / STERILIZING', 'Sterilize broth, vials, agar and tools in the Instant Pot Pro', `One ${R.pot.minutes}-minute cycle on High handles the broth jars, the vault vials, agar and foil-wrapped tools, with a control in every run.`)}
    ${potTable()}
    <ol class="steps">
      <li><span class="when">Before you start</span><h3>Rack in, ${R.pot.waterMl} mL of water</h3><p>The 2025 Instant Pot study ran with 500 mL of water, and the route matches it. That is more than the Pro’s ${R.pot.minWaterMl} mL minimum, a sensible margin for a long cycle.</p></li>
      <li><span class="when">Loading</span><h3>Jars on the rack, lids loose</h3><p>Jars no more than half full, foil over each mouth or lids just loose enough to vent. Nothing should touch the lid or block the valves, and the lid must close normally. Anything that doesn’t sit flat on the rack with room around it goes in a second run.</p></li>
      <li><span class="when">As it heats</span><h3>Let it push the air out on its own</h3><p>Air left in the pot makes it cooler at the same pressure reading. That is why stovetop canners vent a steady stream of steam for 10 minutes before the weight goes on. The Instant Pot has no venting stage: as it heats, steam pushes some air out past the float valve until the valve rises and seals. Don’t hold the float valve down or switch the release to Venting to stretch this out; no tested procedure exists for the Pro. Both studies’ results came from normal cycles like this.</p></li>
      <li><span class="when">Settings</span><h3>${R.pot.setting}, ${R.pot.minutes} minutes</h3><p>Use the custom Pressure Cook program with Keep Warm ${R.pot.keepWarm}. The Pro’s Sterilize preset stops at 30 minutes, too short for this. On High the Pro runs at ${R.pot.psi}.</p></li>
      <li><span class="when">After the cycle</span><h3>${R.pot.release[0].toUpperCase() + R.pot.release.slice(1)} only</h3><p>Let the pressure fall on its own until the float valve drops, usually ${R.pot.releaseMinutes} minutes or more. Venting quickly can make hot liquid boil over. Open the lid away from your face.</p></li>
      <li><span class="when">Every run</span><h3>Keep a control</h3><p>Hold back one plate (if the run had agar) and one water vial, closed at room temperature: the plate for ${R.pot.controlDays} days, the vial for ${R.pot.vialControlDays}. Every broth jar also sits ${R.broth.clearCheckDays} days before anything living goes in, so it checks itself. In the 2018 test, media that wasn’t sterile showed growth within one to three days at 30 °C; a cooler room can take a little longer. A clean control doesn’t prove sterility, but a contaminated one tells you the whole run failed.</p></li>
    </ol>
    ${ruleNote('pot')}
    ${card('THE EVIDENCE', 'Why 150 minutes?', 'The Pro runs cooler than a lab autoclave, and 150 minutes is the time that killed the toughest test spores in other Instant Pot models.',
      `<p>A lab autoclave reaches about 121 °C at 15 psi. On High, Instant Pots run at ${R.pot.psi}, about 115–117 °C, so they need longer.</p>
      <ul><li><strong>2018, Instant Pot DUO80:</strong> 15 minutes sterilized 1.5 L of broth or agar of ordinary microbes. Foil-wrapped steel tools coated in soil microbes were clean after 15 minutes; hinged scissors needed 30. Heat-resistant spore indicators sitting at the bottom of a liter of water needed at least 150 minutes; half survived 120.</li>
      <li><strong>2025, Instant Pot Ultra 60:</strong> with 500 mL of water, 45, 90 and 120 minutes did not reliably kill the spore indicator; 150 minutes killed it in both runs. Agar made with that cycle grew test bacteria much like autoclaved agar. The authors kept each flask no more than half full to prevent boil-over.</li></ul>
      <p><strong>Trapped air.</strong> A pressure reading counts air and steam together, but only the steam sets the temperature. At the Pro’s 11.6 psi, pure steam is about 117 °C; the same reading with 2 psi of trapped air is closer to 115 °C. USDA has stovetop canners vent for 10 minutes for this reason, and the CDC notes that air left in a steam sterilizer slows heating, especially in dense or wrapped loads. Neither Instant Pot study describes a venting step before pressurizing, so their results already include whatever air the cooker clears on its own. That is one more reason not to shorten the cycle.</p>
      <p>The 2018 study vented each cooker within five minutes of the end of a run. This guide uses a natural release instead, because jars of hot liquid can boil over when pressure drops fast.</p>
      <p>Neither study tested the Pro, mushroom agar or your jars, which is why every run keeps a control. Some growers use 30–45 minutes for agar and report few problems; that is experience, not a tested cycle.</p>
      <p><strong>Canning food is different.</strong> The National Center for Home Food Preservation does not support USDA canning processes in electric multicookers: temperatures inside jars haven’t been studied in them, and small cookers heat up and cool down faster than the canners those times were built on.</p>`,
      ['ipstudy', 'ipagar', 'ipmanual', 'cdcSteam', 'nchfpVent', 'nchfpMulticooker', 'agarreddit'])}
    ${proLimits()}
    ${jarFit()}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-lids', '06 / JARS AND LIDS', 'Which jar and lid for each job', 'Pick the lid by what is inside. Only the two broth jars need the special lid.')}
    ${lidTable()}
    <div class="lab-card-grid">
      <div class="callout warn"><p><strong>A filter is not a pressure relief.</strong> The filtered lid lets the jar breathe while it grows, but it is not a valve. In the pot it goes on finger-tight, as its maker directs, and a jar is never pressure-cooked sealed tight.</p></div>
      <div class="callout"><p><strong>Keep the filter dry.</strong> A wet filter stops working and can wick contamination in. Swirl gently, draw from below the surface, and don’t tip the jar onto its lid. No stir plate is needed; a gentle swirl once a day is enough.</p></div>
    </div>
    ${sourcesLine('jarSupplies', 'liquidKit', 'lcReddit', 'noPourReddit', 'labskills')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-agar-plan', '07 / AGAR, SAID PLAINLY', 'Where agar is needed', 'Every plate and slant the route uses, why, whether bought ones will do, and what you give up without agar.')}
    ${agarPlan()}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-agar', '08 / OPTIONAL', 'Pour your own plates', `Only if you choose to: ${R.agar.jars} pint jars make about ${R.agar.plates} plates. Pour while the agar is still liquid but comfortable to hold.`)}
    <div class="lab-recipe-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">MALT EXTRACT AGAR · ${R.agar.waterMl} ML</p><h3>Ingredients</h3>
        <table class="lab-table"><tr><td>Distilled water</td><td>${R.agar.waterMl} mL</td></tr><tr><td>Light dry malt extract</td><td>${R.agar.maltG} g</td></tr><tr><td>Agar powder</td><td>${R.agar.agarG} g</td></tr><tr><td>Nutritional yeast (optional)</td><td>1 g, which makes it malt yeast agar</td></tr></table>
        <p>That is ${R.agar.percent}% malt and ${R.agar.percent}% agar. Split it between ${R.agar.jars} pint jars, ${R.agar.waterMl / R.agar.jars} mL each, so neither is more than half full.</p></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">YIELD AND STORAGE</p><h3>What you get</h3>
        <p>About 20 mL covers the bottom of a 90 mm plate, so each jar pours 10–12 plates.</p>
        <p>North Spore stores sealed plates at room temperature or in the fridge and gives them about two months. Store them upside down so condensation doesn’t drip onto the agar.</p></div>
    </div>
    <ol class="steps">
      <li><span class="when">Mix</span><h3>Weigh into cold water</h3><p>Stir the malt and agar into the distilled water, then pour ${R.agar.waterMl / R.agar.jars} mL into each pint jar. The agar won’t dissolve until it gets hot; it melts during the cycle.</p></li>
      <li><span class="when">Cover</span><h3>Foil or a loose band</h3><p>Foil over the mouth, or the lid snug and then backed off slightly so pressure can escape.</p></li>
      <li><span class="when">Cook</span><h3>The full ${R.pot.minutes}-minute cycle</h3><p>Add any foil-wrapped tools and the rest of the load, then follow the Instant Pot steps above with a ${R.pot.release}.</p></li>
      <li><span class="when">Cool</span><h3>Swirl, then wait until you can hold it</h3><p>With an oven mitt, swirl each jar gently to mix the melted agar. Move the jars into the still-air box and wait until they are comfortable to hold, but don’t let them set.</p></li>
      <li><span class="when">Pour</span><h3>Bottom of the stack up</h3><p>Stack the plates, lift the stack above the bottom plate, pour about 20 mL into it and close it; work up the stack. Open each plate only as far as the jar needs.</p></li>
      <li><span class="when">Set and check</span><h3>Lids on, then ${R.pot.controlDays} days on the counter</h3><p>Leave the plates until firm, flip them upside down and keep them closed at room temperature for ${R.pot.controlDays} days. Throw out any plate with growth; bag and store the clean ones upside down. Keep homemade plates for practice and later transfers until a few batches stay clean; clone day uses bought plates.</p></li>
    </ol>
    ${card('OPTIONAL', 'Make your own slants', 'After you have bought slants once, you can make more in screw-cap glass tubes.',
      `<ol><li>Heat the agar mix in short bursts, stirring, until the powder dissolves, then fill heat-safe screw-cap glass culture tubes about one-third full.</li><li>Stand them upright in a jar with the caps loose and run them with an agar load.</li><li>After the ${R.pot.release}, lean the rack against something so the agar sets at a long angle. North Spore lets slants set for at least four hours.</li><li>Leave the caps loose while condensation clears, then tighten them once the agar is firm.</li></ol><p>For the first bank, use bought slants so your long-term copies don’t depend on an untested batch.</p>`,
      ['labskills'])}
    ${sourcesLine('labskills', 'ipagar', 'ipstudy', 'agarreddit', 'noPourReddit')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-broth', '09 / LIQUID CULTURE', 'Make liquid culture broth', 'The broth for Jar A, the parent jar, and Jar B, the working jar, cooked with the vials and checked before anything living goes in.')}
    <div class="lab-recipe-grid">
      <div class="lab-recipe-overview"><p class="lab-eyebrow">PER ${R.broth.jarOz} OZ JAR · ${R.broth.maltPercent}% MALT</p><h3>Broth for the two jars</h3>
        <table class="lab-table"><tr><td>Jar A, the parent jar</td><td>${R.broth.jarA.waterMl} mL distilled water + ${R.broth.jarA.maltG} g light dry malt extract</td></tr><tr><td>Jar B, the working jar</td><td>${R.broth.jarB.waterMl} mL distilled water + ${R.broth.jarB.maltG} g light dry malt extract</td></tr><tr><td>Agar</td><td><strong>None</strong>: it must stay liquid</td></tr></table>
        <p>North Spore’s broth uses 2% malt plus 0.2% yeast instead (4 g malt and 0.4 g yeast per 200 mL). Both are working recipes; no study ranks them. The route uses the ${R.broth.maltPercent}% recipe everywhere, so keep it the same between batches.</p></div>
      <div class="lab-recipe-overview"><p class="lab-eyebrow">WHAT YOU NEED</p><h3>Jars and lids</h3>
        <p>Two ${R.broth.jarOz} oz wide-mouth jars, each with a <strong>filtered injection-port lid</strong> (${money(price('lc-lid'))} each, in the first order): a 0.22 µm gas-exchange filter plus a self-healing port, so you can inject and draw culture without opening the jar.</p>
        <p>Rather skip cooking broth? A sterile broth kit (${money(price('broth-kit'))}) replaces steps 1–5.</p></div>
    </div>
    <ol class="steps">
      <li><span class="when">Mix</span><h3>Dissolve the malt</h3><p>Stir the malt extract into warm distilled water until no clumps remain, then pour each jar’s amount. Malt dissolves easily; nothing needs to cook first.</p></li>
      <li><span class="when">Fill</span><h3>Stay under half full</h3><p>A ${R.broth.jarOz} oz jar holds about 470 mL, so keep each jar under ${R.broth.maxMl} mL. That leaves room to swirl and keeps hot broth from boiling over; the 2025 Instant Pot study kept its flasks no more than half full for exactly that reason.</p></li>
      <li><span class="when">Cap</span><h3>Lid finger-tight, foil on top</h3><p>Screw the filtered lid on finger-tight, or as its maker directs for pressure cooking; the filter lets the jar breathe, and a jar must never be sealed airtight. Cover the lid with a square of foil to keep the filter dry and the port clean.</p></li>
      <li><span class="when">Cook</span><h3>The full ${R.pot.minutes}-minute cycle</h3><p>Stand the jars on the rack with the vials and follow the Instant Pot steps above: ${R.pot.waterMl} mL of water, ${R.pot.setting} for ${R.pot.minutes} minutes, a ${R.pot.release}. If everything doesn’t sit flat on the rack, run the rest in a second cycle.</p></li>
      <li><span class="when">${R.broth.clearCheckDays} days</span><h3>Cool, then watch for clouding</h3><p>Leave the jars at room temperature for ${R.broth.clearCheckDays} days before using them. Broth that stays clear passed; cloudy or filmy broth failed and goes in the trash unopened. In the 2018 study, media that wasn’t sterile turned cloudy within one to three days at 30 °C.</p></li>
      <li><span class="when">Inoculate</span><h3>In the still-air box</h3><p>Wipe the lid and port with 70% alcohol and let them dry. The first Jar A gets one small square from the clean-up plate on banking day, dropped in with the lid lifted just long enough. Every later Jar A gets a square the same way, from a plate grown from a vault vial (<a href="#plan/restart">restart from the vault</a>). Jar B gets a few mL from Jar A once Jar A has grown. Label each jar with its <a href="#bank-log/codes">culture code</a>.</p></li>
      <li><span class="when">${R.broth.growDays} days</span><h3>Grow it out</h3><p>Keep the jars at ${R.grain.colonizeF} °F, the same as the grain, and swirl gently once a day without splashing the filter. North Spore’s kit develops visible mycelium in about ${R.broth.growDays} days.</p></li>
      <li><span class="when">Then</span><h3>Store it, and check Jar B before it feeds grain</h3><p>Refrigerate an established Jar A or Jar B of a cold-tolerant strain. North Spore rates colonized broth from its kit for up to ${R.broth.fridgeMonths} months and the syringes it sells for ${R.strain.syringeFridgeMonths}; the route starts a fresh Jar A from the vault every ${R.working.jarAMonths} months and a fresh Jar B every ${R.working.jarBMonths}. Broth can hide bacteria, so you can put one drop of each new Jar B on a plate and wait a few days before it feeds a grain bag; on the minimum-agar path, the grain bag itself is the test. Never refrigerate pink oyster culture.</p></li>
    </ol>
    ${lcAgarTable}
    ${ruleNote('vault')}
    <p class="chips"><a class="chip" href="#plan/working">The working line in the plan</a><a class="chip" href="#fix/jars">Fix: Jar A and Jar B</a></p>
    ${sourcesLine('ipstudy', 'ipagar', 'liquidKit', 'oysterStorage', 'labskills', 'cdcAlcohol', 'lcReddit', 'psu')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-vials', '10 / VAULT VIALS', 'Which vials to buy for water storage', `${R.bank.vialMl} mL polypropylene cryovials with an external-thread screw cap and a silicone seal. The route banks ${R.bank.vials} of them.`)}
    <div class="lab-recipe-grid">
      <article class="lab-recipe-overview"><p class="lab-eyebrow">WHAT TO LOOK FOR</p><h3>${R.bank.vialMl} mL cryovials</h3><ul>
        <li><strong>Polypropylene</strong>, the plastic used for lab vials that go through heat and cold.</li>
        <li><strong>External thread</strong>: the cap screws over the outside, so the threads sit outside the sealed space.</li>
        <li><strong>Silicone or elastomer seal</strong> in the cap for a tight, leak-free closure.</li>
        <li><strong>Self-standing</strong> base so they stand in a jar during the cycle.</li>
        <li><strong>Autoclavable</strong> or rated to 121 °C, if you plan to pressure-cook them.</li></ul></article>
      <article class="lab-recipe-overview"><p class="lab-eyebrow">WHERE TO GET THEM</p><h3>Two listings checked December 1, 2026</h3>
        <p><strong>Boekel Scientific, 100 for ${money(price('cryovials'))}.</strong> Polypropylene, external thread, silicone washer, self-standing. The listing gives no autoclave rating, so run one test vial first: it should come out unwarped and seal when tightened.</p>
        <p><strong>NEST 607401, 500 for $154.19.</strong> Sold sterile and rated from −196 °C to 121 °C, but only by the case.</p></article>
    </div>
    <ol class="steps">
      <li><span class="when">Fill</span><h3>Two-thirds full of distilled water</h3><p>About ${R.bank.vialFillMl} mL in a ${R.bank.vialMl} mL vial, leaving room for ${R.bank.plugs} plugs. One grower’s method used about 3 mL in a 1-dram glass vial instead.</p></li>
      <li><span class="when">Cook</span><h3>Caps loose, standing in a jar</h3><p>Loosen each cap a quarter turn, stand the vials upright in a pint jar, cover the jar with foil and run it with the broth for the full ${R.pot.minutes} minutes.</p></li>
      <li><span class="when">Seal</span><h3>Tighten in the still-air box</h3><p>Once cool, tighten every cap inside the box and wipe the outsides with alcohol. Screw-cap cryovials need no sealing film.</p></li>
      <li><span class="when">Check</span><h3>${R.pot.vialControlDays} days on the counter</h3><p>Leave the sealed vials at room temperature for ${R.pot.vialControlDays} days and discard any that turn cloudy before you put culture in the rest. They wait, sealed, until banking day.</p></li>
    </ol>
    <div class="lab-card-grid">
      <div class="callout warn"><p><strong>Plain distilled water only.</strong> Bacteriostatic water contains a benzyl alcohol preservative made to stop microbes from growing. Tap and mineral water add minerals and microbes.</p></div>
      <div class="callout"><p><strong>Other containers that work.</strong> The USDA collection used cryovials, the International Mycological Institute method uses small McCartney bottles, and one grower used 1-dram glass vials. One published method keeps the mycelium on small squares of filter paper in sterile water instead of agar plugs. Avoid snap-cap tubes, which can pop open and dry out.</p></div>
    </div>
    ${ruleNote('early')}
    <p class="chips"><a class="chip" href="#plan/bank">Next: bank the strain</a><a class="chip" href="#culture-bank/method-water">How water storage works</a></p>
    ${sourcesLine('cryovialBoekel', 'cryovialNest', 'burdsall', 'kishWater', 'filterPaper', 'bacteriostatic')}
  </section>

  <section class="lab-section">
    ${sectionHeading('starter-week', '11 / PUTTING IT TOGETHER', 'Your first lab weeks', 'From an empty table to a clone on agar, on the same clock as the plan and your run sheet.')}
    <ol class="steps">
      <li><span class="when">Day ${dayOf('arrive')} · the kit arrives</span><h3>Soak the kit, then build the box</h3><p>Soak the kit ${R.kit.soakHours} hours as its booklet says, set it in indirect light and mist it twice a day. Then melt the box’s arm holes, smooth them, clean the box and let it air out: about 30 minutes of work. <a href="#plan/kit">The kit in the plan</a></p></li>
      <li><span class="when">Day ${dayOf('pot')} · about ${R.pot.runHours} hours, mostly waiting</span><h3>One Instant Pot run</h3><p>The two broth jars, the pint jar of ${R.bank.vials} vault vials and any foil-wrapped tools: ${R.pot.waterMl} mL of water in the cooker, ${R.pot.setting} for ${R.pot.minutes} minutes, a ${R.pot.release}. Agar goes in only if you pour your own plates; a second run is fine.</p></li>
      <li><span class="when">Days ${dayOf('pot') + 1}–${dayOf('controls')}</span><h3>Wait and check</h3><p>Broth on the counter for ${R.broth.clearCheckDays} days, vials for ${R.pot.vialControlDays}. Throw out anything cloudy. The control tells you how the run went.</p></li>
      <li><span class="when">About day ${dayOf('pins')}</span><h3>Pins on the kit</h3><p>Tiny mushrooms appear ${R.kit.pinWeek} after the soak. Keep misting. Clone day comes while they are young and firm, before the caps flatten.</p></li>
      <li><span class="when">Day ${cloneDay}</span><h3>Clone day</h3><p>In one session in the box: tear a young, firm mushroom open and put ${R.clone.pieces} pieces of its inside on each of ${R.clone.plates} <em>bought</em> plates. Pick the rest of the cluster the next day. <a href="#cards/clone">Print the clone day card</a></p></li>
      <li><span class="when">Then</span><h3>Clean-up and banking</h3><p>The clean-up transfer comes around day ${dayOf('cleanup')} and banking around day ${dayOf('bank')}. The plan and your run sheet carry on from here, and move if a step runs late.</p></li>
    </ol>
    ${ruleNote('suspect')}
    <p class="chips"><a class="chip" href="#plan">The plan</a><a class="chip" href="#today">Your run sheet</a><a class="chip" href="#cards/pot">Pot run card</a><a class="chip" href="#purchase">Shopping list</a></p>
  </section>`)}`;
}
