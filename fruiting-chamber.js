// The shelf fruiting chamber (#fruiting-chamber): a wire rack of its own covered top to bottom in clear plastic, a
// humidifier switched by a humidity controller, and a small exhaust fan on a repeat-cycle timer, for the bucket
// handbook's pails. Its settings
// are route values (R.chamber), the pail sizes it checks a shelf against too; parts and prices come from
// purchase-catalog.js; the evidence behind each section is in research/13_fruiting_chamber.
import { R } from './route.js';
import { catalog, money } from './cart.js';
import { shortDate } from './purchase-catalog.js';
import { shelfFit } from './calc.js';
import { inches, inchText } from './bucket-holes.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';

const C = R.chamber, plan = R.bucketPlan;
const pails = plan.buckets.length;

const sections = [
  ['answer', 'The short answer'], ['why', 'Why a chamber'], ['targets', 'What it has to hold'], ['enclosure', 'Which enclosure'], ['fit', 'Check your rack'],
  ['layout', 'How it fits together'], ['buy', 'What to buy'], ['build', 'Build it'], ['settings', 'Settings to start from'],
  ['routine', 'The routine'], ['read', 'Read the mushrooms'], ['safety', 'Safety'], ['evidence', 'Evidence and limits']
];
const heading = (id, description) => {
  const i = sections.findIndex(([key]) => key === id);
  return sectionHeading('chamber-' + id, `${String(i).padStart(2, '0')} / ${sections[i][1].toUpperCase()}`, sections[i][1], description);
};
const steps = items => `<ol class="steps">${items.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>`;
const rowsTable = (caption, columns, rows, label = caption) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${label}">
  <table class="oyster-table oyster-table-wide stack-table"><caption>${caption}</caption>
    <thead><tr>${columns.map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([head, ...cells]) => `<tr><th scope="row">${head}</th>${cells.map((cell, i) => `<td data-label="${columns[i + 1]}"><div>${cell}</div></td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;

const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = n => words[n] ?? String(n);

// The fan's cycle and the controller's two settings, all from the route values.
const fanCycle = C.fanOnMin + C.fanOffMin;
const fanLine = `${C.fanOnMin} minute${C.fanOnMin === 1 ? '' : 's'} in every ${fanCycle}`;
const hs = C.rhOff, hd = C.rhOff - C.rhOn;
// The temperatures both species share: the overlap of the handbook's oyster range and the second culture's.
const span = text => text.split('–').map(Number);
const shared = (() => {
  const [a1, a2] = span(plan.fruitF), [b1, b2] = span(R.second.fruitF);
  const low = Math.max(a1, b1), high = Math.min(a2, b2);
  return low < high ? `${low}–${high}` : plan.fruitF;
})();
// A packed pail's weight: the handbook's pellets and water, plus its spawn, a share of that hydrated bulk.
const packedLb = percent => (plan.pelletsG + plan.waterG) * (1 + percent / 100) / 453.6;
const pailLb = `${Math.floor(packedLb(plan.oyster.spawnPercent))}–${Math.ceil(packedLb(plan.lion.spawnPercent))}`;

/* ---------- Check your shelf ---------- */
// The shelf check: your shelf's size in; how many fruiting pails it holds, with room for their clusters, out.
// The math is calc.js shelfFit, tested in tests/chamber.test.mjs.
const field = (name, label, value, min, max, step = 0.25) =>
  `<label>${label} <input required type="number" name="${name}" value="${value}" min="${min}" max="${max}" step="${step}" inputmode="decimal"></label>`;
const fitDefaults = { widthIn: 48, depthIn: 18, clearIn: 18, shelves: 2 };

export function fitResult(fit) {
  const notes = [];
  if (!fit.tallEnough) notes.push(`A pail needs ${inchText(fit.needHeight)} in of clear height: its own ${C.pailTallIn} in and ${C.headIn} in above the lid, its tray included, to lift it out and let the air move. Move the shelf above it up a notch.`);
  else if (!fit.perShelf) notes.push(`A shelf needs to be at least ${C.pailIn} in deep and ${inchText(fit.square)} in wide to hold one fruiting pail.`);
  // A shelf a little short of the depth gets a gentler note: the cover hangs outside the posts and gives a little.
  if (fit.tallEnough && fit.perShelf && !fit.deepEnough && inches(C.roomIn) - fit.frontRoomIn <= 0.5) notes.push(`That leaves ${inchText(fit.frontRoomIn)} in of room in front of each pail and behind it, a little under the ${C.roomIn} in planned for the clusters. The cover hangs outside the posts and gives a little, so it’s close enough.`);
  else if (fit.tallEnough && fit.perShelf && !fit.deepEnough) notes.push(`Oyster clusters grow from every side of the pail, so a shelf this shallow puts the front and back ones against the plastic. Stand pearl oyster pails where the cover can bow out, and turn lion’s mane pails with their two holes along the shelf: then they need only ${inchText(fit.lionDepth)} in of depth${fit.lionDeepEnough ? ', which this shelf has' : ''}.`);
  if (fit.total >= pails) notes.push(`Room for all ${count(pails)} of your pails. With the pairs started ${plan.staggerWeeks} weeks apart, all ${count(pails)} fruit at once for part of each round.`);
  else if (fit.total) notes.push(`Room for ${count(fit.total)} of your ${count(pails)} pails. Set another shelf for the rest, or fruit them under their loose bags.`);
  return `<dl class="metrics">
      <div><dt>Pails a shelf holds</dt><dd>${fit.perShelf}</dd></div>
      <div><dt>Pails in the chamber</dt><dd>${fit.total} of your ${pails}</dd></div>
      <div><dt>Each fruiting pail takes</dt><dd>${inchText(fit.square)} × ${inchText(fit.square)} in, ${inchText(fit.needHeight)} in high</dd></div>
      <div><dt>Room for each pail’s clusters</dt><dd>${fit.perShelf ? `${inchText(fit.sideRoomIn)} in at each side, ${inchText(fit.frontRoomIn)} in front and back` : 'None'}</dd></div>
    </dl>${notes.map(note => `<p>${note}</p>`).join('')}`;
}

const fitForm = () => `<form data-tool="chamber" class="chamber-fit" aria-labelledby="chamber-fit-title">
    <p id="chamber-fit-title" class="sab-form-title">Your rack’s shelves, in inches</p>
    <div class="fields">
      ${field('width', 'Shelf width', fitDefaults.widthIn, 12, 96)}
      ${field('depth', 'Shelf depth', fitDefaults.depthIn, 6, 36)}
      ${field('clear', 'Clear height above each shelf', fitDefaults.clearIn, 6, 48)}
      ${field('shelves', 'Shelves with pails', fitDefaults.shelves, 1, 6, 1)}
    </div>
    <div class="result" data-output role="status" aria-live="polite">${fitResult(shelfFit(fitDefaults))}</div>
  </form>`;

// Called from tools.js refreshTool for the form above.
export function refreshChamberTool(form) {
  const output = form.querySelector('[data-output]');
  if (!form.checkValidity()) {
    output.textContent = 'Enter sizes within the ranges shown.';
    return;
  }
  const values = Object.fromEntries(new FormData(form));
  output.innerHTML = fitResult(shelfFit({ widthIn: Number(values.width), depthIn: Number(values.depth), clearIn: Number(values.clear), shelves: Number(values.shelves) }));
}

/* ---------- Parts ---------- */
// [catalog id, how many, on the list by default, what it is for]. Unticked rows are only needed in some homes, or are
// things you may already have. The totals reuse the still-air box's handler (app.js, data-sab-shopping).
const parts = [
  ['chamber-rack', 1, true, 'The frame: a rack of its own, the size of your microgreen rack. Untick it if you have a spare one.'],
  ['chamber-sheeting', 1, true, 'The cover, top to bottom, and the floor sheet under it. One roll does both with plenty left for a spare.'],
  ['humidifier', 1, true, 'Makes the fog. North Spore sells it with its own humidity controller; test that it starts again by itself when the power comes back (build step 7).'],
  ['humidistat', 1, true, `Switches the humidifier on at ${C.rhOn}% and off at ${C.rhOff}%. Accurate to ±3%, on a 6½ ft probe cord.`],
  ['chamber-fan', 1, true, 'Pulls the stale air out in short bursts, through a filter pad.'],
  ['cycle-timer', 1, true, `Runs the fan ${C.fanOnMin} minute on and ${C.fanOffMin} off. Its dials set it on for 5 seconds to 30 minutes and off for 5 seconds to an hour.`],
  ['timer', 1, true, `Runs the light ${C.lightHours} hours a day. Skip it if the room has window light.`],
  ['boot-tray', 2, true, 'One under each pair of pails, so their drain water and drips don’t rain on the shelf below.'],
  ['distilled-water', 1, false, 'For the humidifier, never tap water. Buy it by the gallon as you go.'],
  ['gfci-adapter', 1, false, 'Only if your outlet has no TEST and RESET buttons and isn’t on a GFCI circuit.'],
  ['hygrometer', 1, false, 'A second reading to check the controller against, and one for the room. You may already have the three-pack.'],
  ['carbon-dioxide', 1, false, `Shows whether the fan keeps CO₂ under ${C.co2Ppm} ppm. The mushrooms’ shape tells you too.`],
  ['rack-cover', 1, false, 'A neater cover with a zipped door, instead of taping sheeting: coated polyester with a clear front, so the light comes in from the front. Keep the sheeting for the floor. Shipping is extra.']
];
export const chamberPartIds = parts.map(([id]) => id);
const gather = 'Clear packing tape, a dozen zip ties or binder clips, scissors, a tape measure, a towel, a square of cardboard or foam board to mount the fan on, a pad of polyester fiberfill or a scrap of furnace filter for its filter, and a lamp with an LED bulb or an LED strip for the light.';

// What the parts on the list by default cost.
export const chamberKitCents = () => parts.filter(([, , on]) => on).reduce((sum, [id, qty]) => sum + catalog.get(id)[3] * qty, 0);

function partsForm() {
  const rows = parts.map(([id, qty, on, why]) => {
    const [, name, pack, cents, retailer, url, , , , checked] = catalog.get(id);
    return `<li><label><input type="checkbox" value="${cents * qty}"${on ? ' checked' : ''}> <strong>${name}${qty > 1 ? ` × ${qty}` : ''}</strong><b>${money(cents * qty)}</b></label>
      <small>${pack} · ${retailer} · <a href="${url}" aria-label="Shop ${name} at ${retailer}">Shop</a> · checked ${shortDate(checked)}. ${why}</small></li>`;
  }).join('');
  return `<form data-sab-shopping aria-labelledby="chamber-parts-title">
      <p id="chamber-parts-title" class="sab-form-title">Tick what you still need to buy</p>
      <ul class="sab-buy-list">${rows}</ul>
      <p class="sab-total">To buy <output aria-live="polite" aria-atomic="true">${money(chamberKitCents())}</output></p>
    </form>
    <p class="sab-note"><strong>From around the house.</strong> ${gather}</p>`;
}

// The ways to close in the pails, best first: [what, how your pails fit, cost, verdict]. Prices come from the catalog,
// sizes from the listings; the comparison is in research/13_fruiting_chamber.
const enclosureTable = () => {
  const price = id => money(catalog.get(id)[3]);
  const fit = shelfFit(fitDefaults);
  return rowsTable('Ways to close in your pails, best first', ['', `Your ${count(pails)} pails`, 'Cost', 'Verdict'], [
    ['A 48 × 18 in wire rack of its own, covered top to bottom',
      `All ${count(pails)}, two to a shelf on two shelves, with ${inchText(fit.sideRoomIn)} in at each side for the clusters and the shelves set as far apart as they need. Each shelf takes 600 lb.`,
      `<a href="${catalog.get('chamber-rack')[5]}">${price('chamber-rack')} for the rack</a>, with ${price('chamber-sheeting')} for the sheeting or <a href="${catalog.get('rack-cover')[5]}">${price('rack-cover')} for a zip cover</a>`,
      '<strong>Best.</strong> The common way, as in a Martha tent: the whole rack stands inside one cover, with plastic for the roof, the walls and the floor, so the drips stay in. Room for more pails later.'],
    ['North Spore’s BoomRoom II tent and rack',
      `All ${count(pails)}, one to a shelf. Its shelves are 25½ × 17½ in, 12½ in apart and take 20 lb each; a pail on its tray needs ${inchText(fit.needHeight)} in.`,
      `<a href="${catalog.get('tent')[5]}">${price('tent')}</a>, or ${price('tent-kit')} with North Spore’s humidifier, controller and fan`,
      '<strong>Good, ready-made.</strong> A floor and holes for the fan and humidifier are built in. Tight, though: about ¼ in to spare above each pail, and each pail needs its own small tray, as the boot trays are longer than its shelves.'],
    ['A 4-tier mini greenhouse',
      'Two to a 38 in shelf, if its shelves hold them: the listing gives no shelf load and sells it for lightweight pots and trays.',
      `<a href="${catalog.get('mini-greenhouse')[5]}">${price('mini-greenhouse')}</a>`,
      `<strong>Only if its shelves hold.</strong> A packed pail weighs about ${pailLb} lb.`],
    ['A shelf or two of your microgreen rack',
      'Two to a shelf, but wrapped between the open wire shelves of a rack that holds your greens.',
      `${price('chamber-sheeting')} for the sheeting`,
      '<strong>No.</strong> Plastic wrapped between wire shelves is hard to seal and drips fall through to the shelf below. The chamber’s damp air and spores would reach the greens, and damping-off is favored by warm, humid conditions.']
  ], 'Enclosures compared');
};

/* ---------- Figure ---------- */
const layoutFigure = `<figure class="box-figure chamber-figure">
  <svg viewBox="0 0 520 420" role="img" aria-labelledby="chamber-svg-title">
    <title id="chamber-svg-title">Front view of a wire rack covered top to bottom in clear plastic, drawn with three of its shelves. Two pearl oyster pails stand on a tray on the middle shelf and two lion’s mane pails on a tray on the bottom shelf. A humidifier stands outside on the floor on a tray, and its hose enters the plastic high on the left, blowing fog across the top. A humidity probe hangs between the upper pails. A small fan in the plastic low on the right blows air out through a filter pad, while room air comes in at the top right. An LED light sits above the cover, and the humidity controller and a GFCI outlet are on the wall to the right, off the floor.</title>
    <path d="M10 404H510" stroke="var(--forest)" stroke-width="2"/>
    <path d="M132 396V402H432V396" fill="none" stroke="#6f8fa6" stroke-width="2"/>
    <path d="M140 402V182Q140 170 152 170H412Q424 170 424 182V402" fill="rgb(214 230 241 / .32)" stroke="#6f8fa6" stroke-width="2"/>
    <g stroke="var(--forest)" stroke-width="3"><path d="M150 178V402M414 178V402"/><path d="M150 186H414M150 286H414M150 386H414"/></g>
    <g fill="#4b5258"><rect x="202" y="279" width="160" height="7" rx="2"/><rect x="202" y="379" width="160" height="7" rx="2"/><rect x="40" y="396" width="82" height="6" rx="2"/></g>
    <g fill="var(--paper)" stroke="var(--forest)" stroke-width="1.8">
      <path d="M206 279L203.5 228H260.5L258 279Z"/><path d="M306 279L303.5 228H360.5L358 279Z"/>
      <path d="M206 379L203.5 328H260.5L258 379Z"/><path d="M306 379L303.5 328H360.5L358 379Z"/>
    </g>
    <g fill="var(--sage)" stroke="var(--forest)" stroke-width="1.5">
      <rect x="201.5" y="224" width="61" height="5" rx="2"/><rect x="301.5" y="224" width="61" height="5" rx="2"/>
      <rect x="201.5" y="324" width="61" height="5" rx="2"/><rect x="301.5" y="324" width="61" height="5" rx="2"/>
    </g>
    <g fill="#d8cfbd" stroke="var(--forest)" stroke-width="1">
      <ellipse cx="195" cy="258" rx="9" ry="4"/><ellipse cx="196" cy="265" rx="7" ry="3"/><ellipse cx="369" cy="258" rx="9" ry="4"/><ellipse cx="368" cy="265" rx="7" ry="3"/>
      <ellipse cx="268" cy="262" rx="7" ry="3"/><ellipse cx="296" cy="262" rx="7" ry="3"/>
    </g>
    <g fill="#fbf7ee" stroke="var(--forest)" stroke-width="1"><circle cx="196" cy="356" r="8"/><circle cx="368" cy="356" r="8"/></g>
    <path d="M191 361v6M195 363v6M199 363v6M203 361v5M363 361v5M367 363v6M371 363v6M375 361v6" stroke="var(--forest)" stroke-width="1"/>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="13" font-weight="650" text-anchor="middle">
      <text x="232" y="258">O1</text><text x="332" y="258">O2</text><text x="232" y="358">L1</text><text x="332" y="358">L2</text>
    </g>
    <rect x="50" y="334" width="62" height="62" rx="8" fill="var(--surface)" stroke="var(--forest)" stroke-width="2"/>
    <rect x="58" y="346" width="14" height="36" rx="3" fill="#cfe0ea"/>
    <path d="M81 334V206Q81 198 89 198H158" fill="none" stroke="#6f8fa6" stroke-width="6" stroke-linecap="round"/>
    <g fill="none" stroke="#8fb3c9" stroke-width="2.2" stroke-dasharray="2 5" stroke-linecap="round">
      <path d="M166 194q40 -8 84 4"/><path d="M166 200q46 2 92 12"/><path d="M166 206q34 6 62 16"/>
    </g>
    <rect x="446" y="232" width="36" height="50" rx="5" fill="var(--forest)"/><rect x="452" y="240" width="24" height="12" rx="2" fill="var(--sage)"/>
    <path d="M446 248H434V206H284V240" fill="none" stroke="var(--forest)" stroke-width="1.6"/>
    <rect x="279" y="240" width="10" height="16" rx="3" fill="var(--paper)" stroke="var(--forest)" stroke-width="1.6"/>
    <rect x="452" y="300" width="30" height="40" rx="4" fill="var(--paper)" stroke="var(--forest)" stroke-width="1.6"/>
    <g fill="var(--forest)"><rect x="461" y="307" width="12" height="9" rx="2"/><rect x="461" y="323" width="12" height="9" rx="2"/></g>
    <rect x="404" y="332" width="14" height="44" rx="2" fill="#e9e1c8" stroke="var(--green)" stroke-width="1.2"/>
    <path d="M406 340l10 6M406 350l10 6M406 360l10 6" stroke="var(--green)" stroke-width="1"/>
    <rect x="420" y="334" width="12" height="40" rx="2" fill="var(--sage)" stroke="var(--forest)" stroke-width="2"/>
    <path d="M436 354H476M468 348L478 354L468 360" fill="none" stroke="var(--forest)" stroke-width="2.4"/>
    <path d="M458 160Q440 166 428 182M424 175L427 184L435 179" fill="none" stroke="#6f8fa6" stroke-width="2"/>
    <rect x="212" y="150" width="140" height="8" rx="3" fill="var(--clay)"/>
    <path d="M232 160v8M262 160v8M292 160v8M322 160v8" stroke="var(--clay)" stroke-width="2" stroke-dasharray="2 3"/>
    <g font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">
      <circle cx="116" cy="182" r="11" fill="var(--forest)"/><text x="116" y="186">1</text>
      <circle cx="34" cy="330" r="11" fill="var(--forest)"/><text x="34" y="334">2</text>
      <circle cx="284" cy="270" r="11" fill="var(--forest)"/><text x="284" y="274">3</text>
      <circle cx="494" cy="354" r="11" fill="var(--forest)"/><text x="494" y="358">4</text>
      <circle cx="472" cy="152" r="11" fill="var(--forest)"/><text x="472" y="156">5</text>
      <circle cx="378" cy="283" r="11" fill="var(--forest)"/><text x="378" y="287">6</text>
      <circle cx="368" cy="154" r="11" fill="var(--forest)"/><text x="368" y="158">7</text>
      <circle cx="500" cy="257" r="11" fill="var(--forest)"/><text x="500" y="261">8</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 1. The chamber, from the front.</strong></p><ol class="box-key">
    <li><strong>Fog in at the top.</strong> The humidifier’s hose enters a small port high on one side and points across the chamber, not at the pails.</li>
    <li><strong>Humidifier outside, on a tray.</strong> You refill it without opening the door, and the tray catches its drips.</li>
    <li><strong>Probe at pail height.</strong> It hangs in the middle, out of the fog and the drips, so the controller reads the air the mushrooms are in.</li>
    <li><strong>Fan out at the bottom.</strong> It blows out through a filter pad on its inner side, in bursts on its timer.</li>
    <li><strong>Air in at the top.</strong> The fan draws room air in through the gaps at the top and the door, so the spores stay in.</li>
    <li><strong>Pails on trays.</strong> Two to a boot tray, with room on every side for the clusters.</li>
    <li><strong>Light outside, on a timer.</strong> It shines in through the plastic, ${C.lightHours} hours a day.</li>
    <li><strong>Controller and plugs outside.</strong> On the wall, off the floor, at a GFCI outlet.</li>
  </ol></figcaption>
</figure>`;

/* ---------- Tables ---------- */
const compareTable = () => rowsTable('The loose bag and the chamber, side by side', ['', 'Loose bag, misted by hand', 'Shelf chamber'], [
  ['Humidity', `High under the bag, with a dip each time you lift it to mist, ${R.bucket.mist}. The mist lands on the caps.`, `Held at ${C.rhOn}–${C.rhOff}% by the controller, day and night, from fog that comes in at the top, away from the clusters.`],
  ['Fresh air', 'Through the bag’s gaps and slits, so stale air builds up between mistings.', `The fan pulls the air out ${fanLine}, and fresh room air comes in at the top.`],
  ['Your daily work', `Misting, ${R.bucket.mist}.`, 'A look at the readings, and fresh distilled water in the humidifier.'],
  ['Pails', 'One bag each.', `All ${count(pails)} at once, two to a shelf.`],
  ['Cost', `${money(catalog.get('clear-bag')[3])} for a box of bags.`, `${money(chamberKitCents())} in parts with the rack, listed below.`],
  ['What can go wrong', 'A missed misting dries the pins.', 'Water, plugs and spores share a corner of a room, so it has safety rules of its own.']
], 'The loose bag and the chamber compared');

const targetsTable = () => rowsTable('What each species wants, and what the chamber holds', ['', 'Pearl oyster', 'Lion’s mane', 'The chamber'], [
  ['Humidity', `${plan.humidity} in your handbook; about 90% is the best-supported figure`, `${R.second.humidity} on Field &amp; Forest’s blocks; 90–95% from Trimleaf and other growers`, `${C.rhOn}–${C.rhOff}%, switched by the controller`],
  ['Temperature', `${plan.fruitF} °F`, `${R.second.fruitF} °F`, `The room’s own: stand it where the room stays near ${shared} °F`],
  ['Fresh air', `CO₂ under ${C.co2Ppm} ppm`, 'CO₂ under 1,000 ppm, Cornell’s figure for most species', `The fan, ${fanLine}, day and night`],
  ['Light', 'Indirect light, never direct sun', 'At least 8–12 hours a day (Field &amp; Forest)', `${C.lightHours} hours a day on a timer`],
  ['Water on the mushrooms', 'None left standing: caps that stay wet for hours spot', 'None left standing on the spines', 'Fog in at the top, aimed away from the clusters; no misting']
], 'Targets for each species and the chamber');

const settingsTable = () => rowsTable('What to set on each part', ['Part', 'Set it to', 'What it does'], [
  ['Humidity controller (INKBIRD IHC-200)', `<strong>HS ${hs}, HD ${hd}</strong>, with the humidifier in the humidifying socket. Leave DD, AH, AL, PT and CA as they come.`, `Switches the humidifier on when the air falls to ${C.rhOn}% (HS minus HD) and off at ${C.rhOff}% (HS). Hold SET for 3 seconds to open the settings, and again to save them.`],
  ['Humidifier', 'Its middle mist setting, distilled water', `The controller decides when it runs. Turn it up if the air can’t climb back to ${C.rhOn}% between fan bursts, down if it overshoots past 95%.`],
  ['Repeat-cycle timer (fan)', `<strong>${C.fanOnMin} minute on, ${C.fanOffMin} off</strong>, all day and night`, `Short bursts change the air without drying the chamber out. Cornell’s rule is all the air every 5–10 minutes.`],
  ['Fan speed', 'A middle setting', 'Turn it up, or shorten the time off, if stems stretch.'],
  ['Light timer', `<strong>${C.lightHours} hours on</strong>, for example 7 am to 7 pm`, 'Enough light to read by in the chamber, and never direct sun.'],
  ['CO₂ monitor, if you add one', `Under ${C.co2Ppm} ppm`, 'Cornell’s ceiling for oysters. Above it, run the fan more.']
], 'Starting settings for each part');

const readTable = () => rowsTable('What the mushrooms tell you', ['You see', 'Likely cause', 'What to change'], [
  ['Long stems with small caps, or caps that stay small and curled', 'Stale air: too much CO₂', 'Shorten the fan’s time off or raise its speed, and check the filter pad isn’t clogged.'],
  ['Pins that stop growing, or dry, cracked or browning caps', 'Too dry, or a dry spell', 'Check the humidifier hasn’t run dry, raise HS by 2 or 3, and pick a little sooner.'],
  ['Fuzzy stems', 'Too much CO₂ and moisture together', 'More air, and lower HS by 2 or 3.'],
  ['Water beading on caps, yellow or brown spots, slimy caps', 'Caps staying wet: fog landing on them, or air near 100%', 'Aim the fog away from the clusters, lower HS, and check the probe is dry and out of the fog.'],
  ['Pale, washed-out oysters', 'Too warm or too dim', 'A cooler spot, or more light.'],
  ['Lion’s mane spines dry and brown at the tips', 'Too dry', 'Raise HS, and keep that pail out of the fan’s draft.'],
  ['Lion’s mane turning yellow, soft or rotten', 'Age, or bacteria: one study found Ewingella americana in yellow-browning, rotting lion’s mane and oysters', 'Pick sooner and keep water off the heads. Bin a soft, smelly one.'],
  ['Green, blue-green or gray cobweb mold on a pail or the plastic', 'Contamination, which humid moving air spreads', `Take that pail out at once, bag it and clean around it. <a href="#fix">Fix a problem</a>`],
  ['Small flies around the chamber', 'Fungus gnats or phorid flies', 'Keep the door shut, and set a sticky trap by it to count them.']
], 'Signs, causes and changes');

/* ---------- The page ---------- */
export function chamberPage() {
  return `<section class="panel guide-intro" id="chamber-answer">
    <h2>The short answer: cover a whole rack, and let a controller run the fog</h2>
    <p>Cover a 48 × 18 in wire rack of its own in clear plastic, top to bottom, the way a Martha tent does, and stand the fruiting pails inside, uncovered, on trays, two to a shelf. Keep it apart from your microgreen rack. A small humidifier outside feeds fog in at the top, and a humidity controller switches it on at ${C.rhOn}% and off at ${C.rhOff}%. A small fan at the bottom pulls the stale air out for ${fanLine}, day and night, and a light runs ${C.lightHours} hours a day.</p>
    <p>It replaces the loose bags and the misting: all ${count(pails)} pails fruit in steady, humid, moving air, and you refill the humidifier instead of misting. Until it runs, keep fruiting under the bags.</p>
    <dl class="metrics metrics-4">
      <div><dt>Humidity</dt><dd>${C.rhOn}–${C.rhOff}%</dd></div>
      <div><dt>Fresh air</dt><dd>${C.fanOnMin} min on, ${C.fanOffMin} off</dd></div>
      <div><dt>Light</dt><dd>${C.lightHours} h a day</dd></div>
      <div><dt>Parts to buy</dt><dd>${money(chamberKitCents())}</dd></div>
    </dl>
    <p class="chips"><a class="chip" href="#fruiting-chamber/enclosure">Which enclosure</a><a class="chip" href="#fruiting-chamber/fit">Check your rack</a><a class="chip" href="#fruiting-chamber/buy">What to buy</a><a class="chip" href="#fruiting-chamber/build">Build it</a><a class="chip" href="#fruiting-chamber/settings">Settings</a><a class="chip" href="#fruiting-chamber/safety">Safety</a></p>
  </section>
  ${docLayout(toc('fruiting-chamber', 'Fruiting chamber sections', sections.slice(1)), `
  <section class="lab-section">
    ${heading('why', 'What the bag does well, where it falls short, and what closing in a rack changes.')}
    ${compareTable()}
    <p>Below about 85% humidity young mushrooms dry out, and pins that dry stop growing. Held near 100% with no change of air, CO₂ builds up, the caps misshape and water condenses on them, and caps that stay wet for hours spot with blotch. Hand misting swings between the two, which pins don’t like. A controller and a timed fan hold the middle without you.</p>
    ${sourcesLine('humidifiersGrocycle', 'humidityTent', 'pennBlotch', 'boomroomManual')}
  </section>

  <section class="lab-section">
    ${heading('targets', 'What your two species want, and the one set of settings that covers both.')}
    ${targetsTable()}
    <p>Both species fruit in one chamber at these settings. Lion’s mane is the one the sources disagree on: Field &amp; Forest fruits its blocks at ${R.second.humidity}, Trimleaf and other growers at 90–95%. ${C.rhOn}–${C.rhOff}% sits between them, so watch its spines (<a href="#fruiting-chamber/read">Read the mushrooms</a>). Penn State ties blotch on button mushrooms to caps that stay wet for 4–6 hours after watering, and brown blotch strikes oysters too.</p>
    ${sourcesLine('straw', 'ffLionBlocks', 'humidityTent', 'stages', 'boomroomManual', 'marthaGrocycle', 'pennBlotch', 'brownBlotch')}
  </section>

  <section class="lab-section">
    ${heading('enclosure', 'A whole rack of its own, covered top to bottom: the common way, and the best fit for your pails.')}
    ${enclosureTable()}
    <p>Most growers close in a whole rack, as a Martha tent does: the rack stands inside one cover, with plastic for its roof, walls and floor. Wrapping a shelf or two of a taller rack leaves open wire shelves as the roof and floor, which plastic can’t seal, and drips fall straight through them.</p>
    <p>Your microgreen rack, a TRINITY 48 × 18 × 72 in wire rack, is the right kind and size, but keep the chamber off it and away from it. The chamber lets out damp air and spores, and Penn State notes that damping-off in microgreen trays is favored by warm, humid conditions. A second rack of the same size takes your pails two to a shelf, and the rack check below starts at its size.</p>
    <p>A zip cover made for 48 × 18 × 72 in racks is neater than taped sheeting, and its zipped front makes a better door. Formosa’s all-clear PVC one was out of stock on December 20. Its gray one with a clear front panel is coated polyester sold as resisting moisture, so light comes in from the front only. Either is open at the bottom, so the floor sheet still goes under it, and is sized for a rack standing 72 in on its feet: measure a rack on wheels before you order.</p>
    ${sourcesLine('marthaNorthSpore', 'marthaGrocycle', 'boomroomSpecs', 'boomroomManual', 'formosaCover', 'formosaClear', 'pennMicrogreens')}
  </section>

  <section class="lab-section">
    ${heading('fit', 'Measure the rack you’ll cover. The check counts the pails it holds, with room for their clusters.')}
    <p>Measure a wire shelf’s width and depth, and the clear height from one shelf to the one above it. Count only the shelves with pails; the top shelf is the roof. The check starts at a 48 × 18 in rack, the size of your microgreen rack.</p>
    ${fitForm()}
    <p class="help">Each fruiting pail takes its own ${C.pailIn} in square plus ${C.roomIn} in on every side for the clusters, and its ${C.pailTallIn} in of height plus ${C.headIn} in above the lid, its tray included. No source gives the room a pail’s clusters need, so ${C.roomIn} in is a planning figure: give oysters more if the shelf allows. A packed pail holds about ${pailLb} lb of damp pellets and spawn, so a pair on one shelf is easy for a wire rack. A mini greenhouse is lighter: North Spore’s BoomRoom II takes four 5 lb blocks a shelf.</p>
    ${sourcesLine('boomroomManual')}
  </section>

  <section class="lab-section">
    ${heading('layout', 'Where each part goes, and why.')}
    ${layoutFigure}
    <p>This follows North Spore’s BoomRoom II, the newest of the guides: fog in at the top, an exhaust fan at the bottom drawing through a filter, and the humidity probe hanging in the middle, out of the mist. The fan pulls out more air than leaks in, so the chamber sits under slight suction. Fresh air comes in through the gaps, and spores stay in rather than puffing out into the room.</p>
    <p>Guides differ on where the fan goes. North Spore’s older Martha tent guide and GroCycle’s put the fog in low and the exhaust up top, and GroCycle warns that its low fresh-air inlet can speed contamination. Fog sinks, so feeding it in at the top lets it drift down past every level before the fan takes it out.</p>
    ${sourcesLine('boomroomManual', 'marthaNorthSpore', 'marthaGrocycle')}
  </section>

  <section class="lab-section">
    ${heading('buy', 'For a 48 × 18 in rack covered top to bottom. Prices come from the shopping list, each with the date it was checked.')}
    ${partsForm()}
    <p class="help">These parts are on the <a href="#purchase">shopping list</a> too, as optional fruiting gear. Prices are from the makers, Home Depot and Formosa Covers; Amazon’s listings haven’t been compared yet. For North Spore’s ready-made tent instead, see <a href="#fruiting-chamber/enclosure">Which enclosure</a>.</p>
  </section>

  <section class="lab-section">
    ${heading('build', 'Wrap the shelf, fit the parts outside it, and run it empty for a day before the pails go in.')}
    ${steps([
      ['Pick the spot', `Somewhere the room stays near ${shared} °F, out of direct sun, away from heat vents and drafts, on a floor that can take a spill, and near a GFCI outlet. Not a bedroom or a room you sit in for hours: the chamber puts spores and damp air into the room around it. Keep it away from your microgreen rack for the same reason, with the fan blowing away from the greens. Leave a hand’s width between the rack and the wall, so you can see the back.`],
      ['Clean the rack and set the shelves', `Use a rack of its own, never the one your microgreens grow on. Wash it with dish soap, rinse it, and wipe it with bleach at ${plan.sanitizerPpm} ppm, as you do the pails. Set two shelves for the pails with the clear height the rack check asks for, the lower one a hand’s width or more off the floor. Leave the top shelf empty: it is the roof.`],
      ['Cover the whole rack', 'Lay spare sheeting on the floor under the rack, its edges rolled up over a towel so drips stay on it. Wrap one piece around the back and both sides, from inside the floor sheet’s rolled edge to a little above the top shelf, with 6 in to spare past each front post, and tie it to the posts every foot or so with zip ties through taped holes or binder clips on the wire. Lay a second piece over the top shelf, lapping 6 in down every side, and tape the seams. Hang a third from the top front edge as the door, lapping 6 in past each front post and reaching inside the floor sheet’s edge, and clip its edges shut so it opens like a curtain. A zip cover goes on in one piece instead: slip it over the rack, with its hem inside the floor sheet’s rolled edge.'],
      ['Cut the two ports', 'Put clear tape on both faces of the plastic before you cut, so it can’t tear. Cut a small port high on one side, a hand’s width below the top deck, just big enough for the humidifier’s hose. On the opposite side, a hand’s width above the floor, cut a hole the size of the fan’s blades. Mount the fan on a square of cardboard or foam board with a matching hole, blowing out, tape the board over the hole, and cover the fan’s inner side with a pad of fiberfill or furnace filter.'],
      ['Fit the humidifier and the controller', `Stand the humidifier outside the plastic on a tray, beside the high port, and run its hose in, pointing across the top of the chamber, not down at the pails. Plug the controller straight into the wall, the humidifier into its humidifying socket, and nothing into the other. Feed the probe in through the high port and hang it in the middle at pail height, where the fog doesn’t reach it and nothing drips on it. Set it to <strong>HS ${hs}, HD ${hd}</strong>.`],
      ['Fit the fan timer and the light', `Plug the fan into the repeat-cycle timer, set ${C.fanOnMin} minute on and ${C.fanOffMin} off, and start the fan at a middle speed. Put the light outside the plastic, level with the pails at the front or side, since the trays on the shelves above shade them from the top, on the 24-hour timer for ${C.lightHours} hours a day. An LED runs cool; keep any lamp off the plastic. The fan’s and the light’s timers go in the outlet’s other socket or one nearby, with at most one power strip mounted off the floor.`],
      ['Run it empty for a day', `Put a second hygrometer on a deck with pails and fill the humidifier with distilled water. Over a day the controller should switch the humidifier on near ${C.rhOn}% and off near ${C.rhOff}%, and the fan should run its bursts. Nothing should drip on the probe or pool on the decks. Then test the restart: while the humidifier is running, unplug the controller for a minute and plug it back in. The humidifier must start again by itself, and the controller should still show HS ${hs} and HD ${hd}. A humidifier that waits for a button press can’t run on a controller.`],
      ['Move the pails in', `When your handbook moves a pail to fruiting, take its bag off and stand it on a tray in the chamber, pairs together, with its holes facing the open air, not the plastic. Pull out any plugs and leave the lid on.`]
    ])}
    <p class="chips"><a class="chip" href="#bucket-plan/fruit">Fruiting in your handbook</a><a class="chip" href="#fruiting-chamber/safety">Safety first</a></p>
    ${sourcesLine('boomroomManual', 'marthaNorthSpore', 'marthaGrocycle', 'ihc200Manual', 'cordSafety', 'cdcBleach')}
  </section>

  <section class="lab-section">
    ${heading('settings', 'What to set on each part on day one. Change one thing at a time, by what the mushrooms show.')}
    ${settingsTable()}
    <p class="help">In a dry winter, every burst of the fan brings in air that holds little moisture, so the humidifier runs longer and empties faster. North Spore’s manual says so for its own tent: a faster fan or cooler air means more refilling.</p>
    ${sourcesLine('ihc200Manual', 'stages', 'boomroomManual', 'marthaNorthSpore', 'marthaGrocycle')}
  </section>

  <section class="lab-section">
    ${heading('routine', 'A minute a day, the humidifier cleaned every third day, and a full clean between rounds.')}
    ${steps([
      ['Every day', `Read the hygrometer and the controller: both near ${C.rhOn}–${C.rhOff}%. Empty the humidifier, wipe the tank dry and refill it with distilled water, as the EPA asks for portable humidifiers. Look at every pail for pins, clusters ready to pick and anything fuzzy, wipe water off the decks, and clip the door shut after.`],
      ['Every third day', 'Clean the humidifier as its manual says: the EPA asks for every third day, with any scale or film scrubbed off and the tank rinsed well.'],
      ['When you pick', 'Put on an N95 before you open the door. Pick oysters before the caps flatten and lion’s mane before the spines yellow, then pull off any stumps. Clusters left to drop spores also clog the fan.'],
      ['Every week', 'Look at the fan’s filter pad and swap it when it turns gray with spores. Wipe condensation off the door and look for mold spots on the plastic.'],
      ['Between rounds', `Unplug everything and empty the chamber. Wash the decks, trays and plastic with dish soap, rinse, wipe with bleach at ${plan.sanitizerPpm} ppm, rinse again and let it all dry before the next pails. Dry the wire well: chrome wire is made for dry rooms and rusts when kept damp. Plastic that clouds or tears is cheap to replace from the roll.`]
    ])}
    ${sourcesLine('epaHumidifier', 'sporeAllergy', 'boomroomManual', 'cdcBleach', 'metroChrome')}
  </section>

  <section class="lab-section">
    ${heading('read', 'The settings are a start. What the clusters look like tells you what to change, one thing at a time.')}
    ${readTable()}
    ${sourcesLine('boomroomManual', 'co2Shape', 'pennBlotch', 'brownBlotch', 'humidityTent', 'lionYellowing', 'pennFungal', 'greenMoldReview', 'pennFlies')}
  </section>

  <section class="lab-section">
    ${heading('safety', 'Water and plugs, spores, a humid box in a dry house, and cleaning.')}
    <ul class="sab-checks">
      <li><strong>Water and plugs.</strong> Use an outlet with GFCI protection: one with TEST and RESET buttons, or one on a GFCI circuit. The 2020 electrical code asks for it on every basement outlet in a home. Otherwise put a plug-in GFCI adapter between the wall and everything else. Plug the controller straight into the wall, not into an extension cord or power strip: GE asks the same for its dehumidifiers. Keep every plug and the controller outside the plastic and off the floor, and let each cord dip below the outlet before it rises to it, so drips fall off the low point instead of running into the plug.</li>
      <li><strong>Spores.</strong> Oyster spores are a documented allergen: in a 2021 case report, a grower became short of breath during a first harvest and later had anaphylaxis. Keep the chamber out of bedrooms and rooms you sit in, wear an N95 to open it and to pick, and pick before the caps flatten. North Spore advises against a tent in a living space for anyone with allergies or asthma, unless it vents out a window. If you wheeze, cough or get short of breath around it, stop and see a doctor.</li>
      <li><strong>The room’s humidity.</strong> The chamber leaks damp air. The EPA asks for indoor humidity below 60%, ideally 30–50%. Keep one hygrometer in the room, outside the chamber. If the room climbs past 60%, or nearby windows and walls run with condensation, vent the fan out a window or move the chamber to a bigger space.</li>
      <li><strong>The humidifier.</strong> Distilled water only. An ultrasonic humidifier throws the minerals in its water into the air as fine dust: in one study a single unit raised fine particles through a whole house, and the more minerals in the water, the more dust. A tank left standing grows microbes. Empty, dry and refill it daily, and clean it every third day.</li>
      <li><strong>Cleaning.</strong> Unplug everything first, and clean only an empty chamber, never one with mushrooms in it. Use bleach at ${plan.sanitizerPpm} ppm, never mixed with other cleaners, then rinse.</li>
      <li><strong>Heat.</strong> No heater inside the plastic, and no lamp touching it.</li>
    </ul>
    ${sourcesLine('gfci2020', 'cordSafety', 'sporeAllergy', 'boomroomManual', 'epaMold', 'epaHumidifier', 'humidifierParticles', 'cdcBleach')}
  </section>

  <section class="lab-section">
    ${heading('evidence', 'What the settings rest on, and what nobody has tested.')}
    <ul class="sab-findings">
      <li><strong>The settings are grower practice.</strong> The humidity band, fan cycle and light hours come from North Spore’s and GroCycle’s tent guides, INKBIRD’s manual and Cornell Small Farms’ rules for fruiting rooms. No trial has compared chamber settings for pearl oyster or lion’s mane.</li>
      <li><strong>Stale air spoils the caps.</strong> Oysters grown at 1% CO₂ or more turned cauliflower-shaped in a 2023 study. A 2022 study at 1% found smaller caps and stems that grew less, while North Spore and most growers read long stems as stale air. Either way the fix is more air.</li>
      <li><strong>Light helps.</strong> In Penn State’s 2025 pearl oyster trial, 8 hours a day of white or red-blue LED light gave about 0.32 kg of mushrooms per kg of substrate, against 0.25 kg in the dark. ${C.lightHours} hours is the guides’ figure; nobody tested it against 8.</li>
      <li><strong>Lion’s mane humidity is unsettled.</strong> Field &amp; Forest says ${R.second.humidity}; Trimleaf says 90–95%. Neither cites a trial.</li>
      <li><strong>Whole rack against part of one is reasoning, not a trial.</strong> The guides all close in a whole rack. None tests a partly wrapped shelf, or measures how far a chamber’s damp air carries to greens nearby.</li>
      <li><strong>Cluster room is a guess.</strong> No source gives the room a pail’s clusters need, so ${C.roomIn} in on each side is a planning figure.</li>
      <li><strong>Your pails are the test.</strong> Log each flush’s grams in the <a href="#grows">grow planner</a> as you do now, and compare the chamber’s first round with the bag rounds before you change a setting for good.</li>
    </ul>
    <p class="chips"><a class="chip" href="#bucket-plan">Your bucket handbook</a><a class="chip" href="#fix">Fix a problem</a><a class="chip" href="#purchase">Shopping list</a></p>
    ${sourcesLine('boomroomManual', 'marthaNorthSpore', 'marthaGrocycle', 'ihc200Manual', 'stages', 'co2Shape', 'co2Lin2022', 'lightWavelength2025', 'ffLionBlocks', 'humidityTent')}
  </section>`)}`;
}
