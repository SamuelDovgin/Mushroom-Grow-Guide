// The still-air box, in one place: #still-air-box explains it and #cards/sab prints the build.
// What the 2021 study found, build or buy, the covered build laid out for your Homz 112 qt tote, the routine,
// a home test and upkeep. Parts and prices come from purchase-catalog.js; the study's numbers and the Homz
// layout are typed here once.
import { catalog, money } from './cart.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';

export const sabTitle = 'Build a covered still-air box';

const sections = [
  ['answer', 'The short answer'], ['evidence', 'What the study found'], ['options', 'Build or buy'],
  ['tub', 'Check your Homz'], ['buy', 'What to buy'], ['homz', 'Your Homz tote'], ['build', 'Build it'], ['use', 'The routine'],
  ['test', 'Test your box'], ['care', 'Clean and maintain'], ['no-tub', 'No tub yet']
];

/* ---------- Parts ---------- */
// [catalog id, on the list by default, what it is for]. Unticked rows are things most homes already have, or that
// your layout does not need.
const parts = [
  ['sab-covers', true, 'Two become the cuffs. Keep the rest as spares.'],
  ['hole-saw', false, 'Not needed for your 6 in holes, which you drill and snip. It cuts only 4 in holes, for the compact layout.'],
  ['sab-bags', false, 'Two become the hanging flaps. Most kitchens have them.'],
  ['sab-tape', false, 'Covers the rims and holds the cuff skirts and the top edge of each flap.']
];
export const sabPartIds = parts.map(([id]) => id);
const gather = 'A drill with a ¼ in bit, curved shears or sturdy scissors, a scrap board or flattened cardboard to drill onto, safety glasses, a ruler, a marker, 120 and 220 grit sandpaper, cardboard and paper for templates, and four to six wooden chopsticks for the flap weights.';

// What the parts on the list by default cost: the shoe covers for the cuffs.
export const sabKitCents = () => parts.filter(([, on]) => on).reduce((sum, [id]) => sum + catalog.get(id)[3], 0);

export function refreshSabTotal(form) {
  const cents = [...form.querySelectorAll('input:checked')].reduce((total, item) => total + Number(item.value), 0);
  form.querySelector('output').value = money(cents);
}

// The interactive parts list, used on the guide and on the printable card. idPrefix keeps ids unique per page.
function partsForm(idPrefix) {
  const rows = parts.map(([id, on, why]) => {
    const [, name, pack, cents, retailer, url] = catalog.get(id);
    return `<li><label><input type="checkbox" value="${cents}"${on ? ' checked' : ''}> <strong>${name}</strong><b>${money(cents)}</b></label>
      <small>${pack} · ${retailer} · <a href="${url}" aria-label="Shop ${name} at ${retailer}">Shop</a>. ${why}</small></li>`;
  }).join('');
  const total = sabKitCents();
  return `<form data-sab-shopping aria-labelledby="${idPrefix}-parts-title">
      <p id="${idPrefix}-parts-title" class="sab-form-title">Tick what you still need to buy</p>
      <ul class="sab-buy-list">${rows}</ul>
      <p class="sab-total">To buy <output aria-live="polite" aria-atomic="true">${money(total)}</output></p>
    </form>
    <p class="sab-note"><strong>From around the house.</strong> ${gather}</p>`;
}

/* ---------- Sizes, worked out for your Homz tote ---------- */
// The Homz catalog gives the outside size (item 3450CLBL or 3450CLGR); the layout follows from it. The tote stands
// upside down straight on the table, without its lid, where it sits steadier, so the table is the floor and every
// height runs up from it. Photos of the tote show both long walls plain down to a thin lip at the table, the latches
// and handles on the short ends, and the Homz label in the middle of one long wall. You chose 6 in holes, 12 in apart
// with 2 in of wall below them, so each flap reaches 1 in below its hole and stops at 1 in, clear of the lip.
const homzOutside = '28¾ × 16 × 18¼ in';
const boxMinimum = '20 in long × 12 in deep × 12 in high inside';
// [measurement, your Homz layout]
const homzLayout = [
  ['Holes', 'Two 6 in circles (3 in radius, 15.2 cm across) in one long wall, drilled and snipped'],
  ['Side to side', 'Centers 6 in either side of the wall’s midpoint, so 12 in apart, with 6 in of wall between the holes. Each center lands roughly 8 in from its end of the wall.'],
  ['Height', 'Centers 5 in above the table, so each hole runs from 2 to 8 in'],
  ['Flaps', '9 in wide and 8½ in tall, taped at 9½ in, with the weighted hem at 1 in, clear of the thin lip at the table. Each covers its hole by 1½ in at the sides and top and 1 in below.'],
  ['Weight in each flap', 'Two or three wooden chopsticks cut to 8½ in and taped into a bundle'],
  ['Wall the layout uses', '21 in wide and 9½ in high, all on the plain part of the long wall']
];
const compactLayout = 'Smaller holes fit the same centers: 5 in holes (2½ to 7½ in up) take 8 × 8 in flaps taped at 9 in, and the 4 in hole saw’s holes (3 to 7 in up) take 7 × 7 in flaps taped at 8½ in.';
const buildCardSteps = [
  ['Set up the Homz', 'Empty it and stand it upside down straight on the table where you’ll work, without the lid. The table is the floor: clean it with the box and measure every height from it. Leave at least 4 in above the tallest capped jar.'],
  ['Mark the wall', 'Peel off the label. On one long wall, mark the midpoint, then a hole center 6 in either side of it and 5 in above the table. Tape up 6 in paper circles and 9 × 8½ in paper flaps and check your reach from your chair.'],
  ['Drill, snip and smooth', 'Lay the tote on its side, working wall down on a scrap board, and wear eye protection. From inside, drill a ring of ¼ in holes just inside each circle, snip the slivers between them and sand the edge back to the line. Drill a ¼ in hole just past the end of any crack. Wash out chips and dry.'],
  ['Tape the rims', 'Wipe each rim with 70% alcohol. Cut ¾ in strips across the end of the packing tape roll. Stick ½ in of each on the outside face beside the edge and fold the rest through onto the inside, each lapping a third of the last, all the way around. Tape over any crack on both faces.'],
  ['Fit cuffs and chopstick flaps', 'Tape each opened shoe cover all around its hole, leaving the elastic free. Tape a bundle of chopsticks cut to 8½ in inside each bag along the bottom, fold the bag to 9 in wide with an 8½ in drop, and tape only its top edge to the wall, 9½ in above the table.'],
  ['Dry run with empty equipment', 'Open a quart jar, reach both sides and withdraw each arm. The tote stays put and both flaps fall closed without catching on the lip.']
];

/* ---------- The study ---------- */
// Kosel and Ropret 2021, Tables 1 and 2: each box after a 70% ethanol spray, and the room outside it.
// Settle plates: log10 CFU per m² per hour over 60 minutes. Air sampler: log10 CFU per m³, 500 L over 33 minutes.
// Boxes that share a letter did not differ (Tukey's test, p < 0.05).
const studyRows = [
  ['Room air, outside the boxes', '4.3', '7.2', '—'],
  ['Open holes', '3.4 ± 0.4', '6.9 ± 1.4', 'B'],
  ['Elastic cuffs only', '2.9 ± 0.2', '6.5 ± 0.9', 'B'],
  ['Elastic cuffs and weighted flaps', '0', '2.3 ± 0.5', 'A'],
  ['Sealed glovebox', '0', '1.9 ± 0.4', 'A']
];
// Air sampler, log10 CFU per m³, by what was sprayed inside first (Table 2).
const sprayRows = [
  ['70% ethanol', '6.9', '2.3', '1.9'],
  ['Sterile water', '7.3', '6.0', '5.5'],
  ['2% household detergent', '7.2', '6.8', '5.5'],
  ['Nothing', '7.1', '6.9', '6.9']
];

const studyTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Airborne counts in each box">
  <table class="oyster-table oyster-table-wide stack-table sab-study"><caption>Airborne microbes inside each box after a 70% ethanol spray (log₁₀ counts: each step of 1 is ten times)</caption>
    <thead><tr><th scope="col">Box</th><th scope="col">Settle plates, 1 hour</th><th scope="col">Air sampler, 500 L</th><th scope="col">Group</th></tr></thead>
    <tbody>${studyRows.map(([box, plates, air, group]) => `<tr${group === 'A' ? ' class="is-pick"' : ''}><th scope="row">${box}</th><td data-label="Settle plates">${plates}</td><td data-label="Air sampler">${air}</td><td data-label="Group">${group}</td></tr>`).join('')}</tbody>
  </table></div>
  <p class="help">Settle plates in CFU per m² per hour; the air sampler in CFU per m³. Mean ± standard deviation. Boxes with the same letter did not differ significantly (p &lt; 0.05). A 0 means no colonies on any plate.</p>`;

const sprayTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="What was sprayed inside first">
  <table class="oyster-table stack-table"><caption>The same boxes by what was sprayed inside first (air sampler, log₁₀ per m³)</caption>
    <thead><tr><th scope="col">Sprayed with</th><th scope="col">Open holes</th><th scope="col">Cuffs and flaps</th><th scope="col">Glovebox</th></tr></thead>
    <tbody>${sprayRows.map(([spray, open, covered, glove]) => `<tr><th scope="row">${spray}</th><td data-label="Open holes">${open}</td><td data-label="Cuffs and flaps">${covered}</td><td data-label="Glovebox">${glove}</td></tr>`).join('')}</tbody>
  </table></div>`;

/* ---------- Build or buy ---------- */
const item = id => catalog.get(id);
// [option, cost, walls, arm ports, evidence, verdict, fit class, fit words]
function options() {
  const kit = sabKitCents();
  const tent = item('sab-tent'), box = item('still-air'), hood = item('hood');
  return [
    ['Covered tote, built from yours', `${money(kit)} in parts`, 'Rigid, clear', 'Elastic cuff and a weighted outer flap on each hole', 'The tested design: as clean as a sealed glovebox in the study, with free arms.', 'Build this.', 'fit-best', 'Best'],
    ['Open-hole tote', `${money(0)} if you own the tote`, 'Rigid, clear', 'Two open holes', 'Tested, and no better than the cuffs-only box: close to room air on the sampler.', 'Add the cuffs and flaps. It is the same box plus the parts above.', 'fit-skip', 'Upgrade it'],
    [`Pop-up tent (${tent[2].split(',')[0]})`, `${money(tent[3])} at ${tent[4]}`, 'Flexible clear plastic', 'Elastic cuffs', 'Untested. Cuffs alone did nothing measurable in the study.', 'Only if it must fold flat. Add the same weighted flaps.', 'fit-ok', 'If it must fold'],
    [`NocBox (${box[4]})`, money(box[3]), 'Collapsible', 'Fabric sleeves with drawstrings', 'Untested.', 'Fabric sleeves instead of elastic, at about twice the price, with the same open question.', 'fit-ok', 'If it must fold'],
    ['Sealed glovebox', 'None sold by the mycology shops checked', 'Rigid', 'Gloves sealed into the ports', 'A sealed glovebox matched the covered tote in the study.', 'No cleaner than the covered tote for this plan, and gloves slow fine work.', 'fit-skip', 'Skip'],
    [`HEPA flow hood (${hood[4]})`, money(hood[3]), 'Open front', 'None: filtered air blows across the work', 'A different tool, for frequent large batches.', 'Skip at this scale.', 'fit-skip', 'Skip'],
    ['No tub yet?', `From ${money(item('tote-big')[3])} in the catalog`, 'Rigid, clear', 'Build the covered box', 'Check the flat front width and actual inside height.', `Measure before buying. <a href="#still-air-box/no-tub">Tote choices</a>`, 'fit-ok', 'Check fit']
  ];
}

const optionsTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Every still-air box option compared">
  <table class="oyster-table oyster-table-wide stack-table chooser-table"><caption>Every option, ranked for this plan</caption>
    <thead><tr><th scope="col">Option</th><th scope="col">Cost</th><th scope="col">Walls</th><th scope="col">Arm ports</th><th scope="col">Evidence</th><th scope="col">Verdict</th></tr></thead>
    <tbody>${options().map(([name, cost, walls, ports, evidence, verdict, kind, words]) => `<tr${kind === 'fit-best' ? ' class="is-pick"' : ''}>
      <th scope="row">${name} <span class="fit ${kind}">${words}</span></th><td data-label="Cost"><div>${cost}</div></td><td data-label="Walls"><div>${walls}</div></td>
      <td data-label="Arm ports"><div>${ports}</div></td><td data-label="Evidence"><div>${evidence}</div></td><td data-label="Verdict"><div>${verdict}</div></td></tr>`).join('')}</tbody>
  </table></div>`;

/* ---------- The routine ---------- */
const ev = { supported: 'Supported', partly: 'Partly supported', guidance: 'Guidance' };
// [title, evidence, what to do, why, source keys]
const routine = [
  ['Make the room still', 'partly', 'Close doors and windows, switch off fans, and set the box away from heating and AC vents. Nobody walks past while plates are open.',
    'Crossdrafts above 100 ft per minute, easy for a heating or AC vent, cut a biological safety cabinet’s protection steeply in a 1978 test. A still-air box has no fan to push back.', ['rake1978']],
  ['Clean, then spray the inside', 'supported', 'Wipe out dust with a damp cloth and mild cleanser, along with the patch of table the box stands on. Spray the whole inside, walls and the air in it, with 70% alcohol, then wipe the roof and floor with paper towels.',
    'The alcohol spray took the covered box from 6.9 to 2.3 on the air sampler; water or detergent left it near room air. The study used ethanol. The guide uses 70% isopropyl, which the CDC also rates as effective.', ['sabStudy', 'cdcAlcohol']],
  ['Load everything at once', 'guidance', 'Wipe each plate sleeve, jar, vial rack and scalpel wrapper with alcohol and set it inside by tipping up one side of the box, so your arms go in once.',
    'The study loaded its plates by raising one side of the box 5 cm.', ['sabStudy', 'sabUse']],
  ['Wait 10–15 minutes', 'partly', 'Leave the box shut while the air settles and the alcohol vapor clears.',
    'Most of what the study’s plates caught landed in the first 15 minutes, which the authors put down to the air going still once hands came out.', ['sabStudy']],
  ['Spray gloves and forearms', 'guidance', 'Put on gloves, spray them and your forearms, and slide your arms in slowly under the flaps.',
    'The study’s operator wore ordinary lab gloves. Fungi Academy works bare-handed and re-sprays often instead. Either way, alcohol goes on whatever goes in.', ['sabStudy', 'sabBuild']],
  ['Small, slow moves, low and central', 'partly', 'Work in the middle of the floor, below the holes. Open a plate only as far and as long as you need, with the lid held over it.',
    'Moving an empty dish end to end six times didn’t raise the covered box’s counts.', ['sabStudy', 'labskills']],
  ['Never spray toward an open culture', 'supported', 'Spray before anything opens. Once a plate or jar is open, wipe instead.',
    'One spray of 70% ethanol toward an open plate killed every E. coli cell on it, while plates that only sat in the sprayed and wiped box grew normally.', ['sabStudy']],
  ['No flame or hot tool', 'guidance', 'Use sterile disposable blades, and a phone light on the roof to see.',
    'Alcohol vapor is flammable.', ['cdcAlcohol']]
];

/* ---------- Upkeep ---------- */
// [part, every session, replace when]
const care = [
  ['Walls and floor', 'Wipe, then spray with 70% alcohol before the session and wipe up after it.', 'A crack that keeps growing past its stop hole, or too scratched to see through.'],
  ['Cuffs', 'Wipe with alcohol. Plastic-film covers wipe clean; fabric ones don’t, so swap them sooner.', 'Torn, stretched loose, stained or hard to clean. Keep the spares from the pack.'],
  ['Flaps', 'Wipe both sides.', 'Cloudy, torn or creased so they no longer hang flat.'],
  ['Tape', 'Check the edges, and each fold at the rims.', 'Lifting or grimy. Retape a whole edge rather than patching.'],
  ['Chopsticks', 'Nothing; they are sealed in the bags.', 'Only with the bag.']
];

/* ---------- The diagram ---------- */
const homzDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 420 275" role="img" aria-labelledby="sab-homz-size-title">
    <title id="sab-homz-size-title">Homz 112 quart tote standing upside down straight on the table, without its lid. The catalog gives its outside dimensions, with the lid, as 28¾ inches long, 16 inches deep and 18¼ inches high.</title>
    <g stroke="var(--forest)" stroke-width="1.7" stroke-linejoin="round">
      <path d="M52 61 107 25H320L269 61Z" fill="var(--sage)"/>
      <path d="M269 61 320 25 333 172 281 216Z" fill="var(--sage)"/>
      <path d="M52 61H269L281 216H39Z" fill="var(--paper)"/>
      <path d="M37 209H283V216H37Z" fill="var(--sage)"/>
    </g>
    <path d="M14 216H300" stroke="var(--line-strong)" stroke-width="1.7"/>
    <g fill="none" stroke="var(--green)" stroke-width="1.5">
      <path d="M39 235V250M281 235V250M39 243H281M339 25H355M339 216H355M349 25V216"/>
      <path d="M44 52 99 16M39 46 48 58M95 10 103 22"/>
    </g>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="16" text-anchor="middle">
      <text x="159" y="263">28¾ in long</text>
      <text x="369" y="126" transform="rotate(-90 369 126)">18¼ in high</text>
      <text x="55" y="29" transform="rotate(-33 55 29)">16 in</text>
      <text x="160" y="201">On the table, no lid</text>
    </g>
  </svg>
  <figcaption><p><strong>Homz 112 qt (106 L).</strong> The catalog gives its outside size as <strong>${homzOutside}</strong> (length × depth × height, with the lid). It stands upside down straight on the table without the lid, where it sits steadier, so the table is the floor and every height in the build is measured up from it.</p></figcaption>
</figure>`;

// Drawn to scale at 12.5 px an inch from the table (y 236): the 28¾ in long wall, its thin lip, the 6 in holes and the flaps.
const layoutDiagram = `<figure class="box-figure">
  <svg viewBox="34 34 392 230" role="img" aria-labelledby="sab-layout-title">
    <title id="sab-layout-title">Front view of your Homz’s long wall, upside down straight on the table without its lid. Two 6 inch holes have their centers 6 inches either side of the wall’s midpoint, 12 inches apart, and 5 inches above the table, so each hole runs from 2 to 8 inches up. Dashed flaps 9 inches wide hang from 9½ inches down to 1 inch, clear of the thin lip at the bottom of the wall.</title>
    <path d="M50 236L64 52Q65 40 77 40H382.4Q394.4 40 395.4 52L409.4 236Z" fill="var(--paper)" stroke="var(--forest)" stroke-width="2"/>
    <rect x="46" y="230" width="367.4" height="6" rx="1.5" fill="var(--sage)" stroke="var(--forest)" stroke-width="1.5"/>
    <path d="M36 236H424" stroke="var(--forest)" stroke-width="2"/>
    <path d="M229.7 48V230" stroke="var(--line-strong)" stroke-dasharray="5 4"/>
    <g fill="none" stroke="var(--green)" stroke-dasharray="5 4">
      <rect x="98.45" y="117.25" width="112.5" height="106.25" rx="3"/>
      <rect x="248.45" y="117.25" width="112.5" height="106.25" rx="3"/>
    </g>
    <g fill="var(--clay)" stroke="var(--green)" stroke-width="1"><rect x="94.45" y="113.25" width="120.5" height="6" rx="2"/><rect x="244.45" y="113.25" width="120.5" height="6" rx="2"/></g>
    <g fill="var(--sage)" stroke="var(--forest)" stroke-width="2">
      <circle cx="154.7" cy="173.5" r="37.5"/><circle cx="304.7" cy="173.5" r="37.5"/>
    </g>
    <path d="M154.7 111V88M304.7 111V88M229.7 90V102M154.7 96H304.7M148.7 173.5H160.7M154.7 167.5V179.5M298.7 173.5H310.7M304.7 167.5V179.5M80 173.5H117M86 173.5V236M80 236H92M305 211H380M374 211V236M368 236H380M396 233V245" fill="none" stroke="var(--green)" stroke-width="1.7"/>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="15" text-anchor="middle">
      <text x="229.7" y="64">Midpoint</text>
      <text x="192.2" y="90">6 in</text><text x="267.2" y="90">6 in</text>
      <text x="154.7" y="196" font-size="13">Ø 6 in</text><text x="304.7" y="196" font-size="13">Ø 6 in</text>
      <text x="154.7" y="131" font-size="13">9 × 8½ in flap</text><text x="304.7" y="131" font-size="13">9 × 8½ in flap</text>
      <text x="77" y="205" transform="rotate(-90 77 205)">5 in</text>
      <text x="391" y="228" font-size="13">2 in</text>
      <text x="396" y="257" font-size="12">Lip</text>
      <text x="200" y="257" font-size="13">The table is the floor: no lid</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 1. Mark your Homz.</strong> Find the long wall’s midpoint and measure 6 in to either side, so the hole centers sit 12 in apart. Measure every height up from the table: the centers sit 5 in up, so each 6 in hole runs from 2 to 8 in. The circles are the cuts. The dashed outlines are the 9 in wide flaps, taped at 9½ in and stopping at 1 in, clear of the thin lip at the bottom of the wall.</p></figcaption>
</figure>`;

// Figure 2's ring of drilled holes: 40 dots just inside the marked circle, drawn schematically.
const ringDots = Array.from({ length: 40 }, (_, i) => {
  const a = i * Math.PI / 20;
  return `M${(310.6 + 49 * Math.cos(a)).toFixed(1)} ${(69 + 49 * Math.sin(a)).toFixed(1)}a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0`;
}).join('');
const cutDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 420 175" role="img" aria-labelledby="sab-cut-title">
    <title id="sab-cut-title">The tote lies on its side with the working wall flat on a scrap board, and a drill bit comes down through the wall from inside into the board. On the marked circle, a ring of small holes sits just inside the line, with thin slivers of plastic between them to snip.</title>
    <g fill="var(--sage)" stroke="var(--forest)" stroke-width="1.8">
      <path d="M22 91H191V100H22Z"/>
      <path d="M32 100H181V127H32Z" fill="#e5d6b9"/>
      <rect x="96" y="12" width="20" height="26" rx="3" fill="var(--clay)"/>
      <rect x="229" y="15" width="168" height="110" rx="6"/>
      <circle cx="313" cy="69" r="52" fill="var(--paper)" stroke-dasharray="4 4"/>
    </g>
    <path d="M106 38V106" stroke="var(--forest)" stroke-width="3"/>
    <path d="${ringDots}" fill="var(--forest)"/>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle">
      <text x="106" y="147">Wall flat on a board</text>
      <text x="313" y="147">¼ in holes inside the line</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 2. Drill a ring, then snip.</strong> Lay the working wall flat on a scrap board and drill from inside the tote, so the board backs every hole. Drill ¼ in holes just inside each line, snip the slivers between them and sand the edge back to the line.</p></figcaption>
</figure>`;

const diagram = `<figure class="box-figure sab-figure">
  <svg viewBox="0 0 560 330" role="img" aria-labelledby="sab-svg-title">
    <title id="sab-svg-title">Front view of a clear tote standing upside down on a table. Each of the two arm holes has an elastic cuff taped around it and a clear, weighted flap hanging over it from a strip of tape along its top edge.</title>
    <rect x="8" y="286" width="544" height="14" rx="3" fill="var(--sage)" stroke="var(--green)" stroke-width="1.5"/>
    <path d="M58 286 L84 58 Q86 46 98 46 L462 46 Q474 46 476 58 L502 286 Z" fill="rgb(255 253 247 / .7)" stroke="var(--forest)" stroke-width="2"/>
    <path d="M100 64 L460 64" stroke="var(--line-strong)" stroke-width="1.5"/>
    <path d="M60 274 L500 274" stroke="var(--line-strong)" stroke-width="1.5"/>
    <g fill="#eef2e8" stroke="var(--green)" stroke-width="1.2">
      <circle cx="176" cy="206" r="52"/><circle cx="384" cy="206" r="52"/>
    </g>
    <g fill="none" stroke="var(--clay)" stroke-width="6" stroke-opacity=".75">
      <circle cx="176" cy="206" r="49"/><circle cx="384" cy="206" r="49"/>
    </g>
    <g stroke="var(--green)" stroke-width="1" stroke-opacity=".55">
      <path d="M176 189 L176 166 M193 206 L216 206 M176 223 L176 246 M159 206 L136 206 M188 194 L204 178 M188 218 L204 234 M164 218 L148 234 M164 194 L148 178"/>
      <path d="M384 189 L384 166 M401 206 L424 206 M384 223 L384 246 M367 206 L344 206 M396 194 L412 178 M396 218 L412 234 M372 218 L356 234 M372 194 L356 178"/>
    </g>
    <g fill="var(--paper)" stroke="var(--forest)" stroke-width="3"><circle cx="176" cy="206" r="16"/><circle cx="384" cy="206" r="16"/></g>
    <g fill="rgb(214 230 241 / .5)" stroke="#6f8fa6" stroke-width="1.5">
      <rect x="112" y="140" width="128" height="128" rx="5"/><rect x="320" y="140" width="128" height="128" rx="5"/>
    </g>
    <g fill="var(--clay)" fill-opacity=".9"><rect x="106" y="132" width="140" height="11" rx="2"/><rect x="314" y="132" width="140" height="11" rx="2"/></g>
    <g stroke="#5d6973" stroke-width="7" stroke-linecap="round"><path d="M124 262 L228 262"/><path d="M332 262 L436 262"/></g>
    <ellipse cx="280" cy="280" rx="26" ry="5" fill="#e9e1c8" stroke="var(--green)" stroke-width="1.2"/>
    <g font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">
      <circle cx="280" cy="24" r="13" fill="var(--forest)"/><text x="280" y="29">1</text>
      <circle cx="538" cy="294" r="13" fill="var(--forest)"/><text x="538" y="299">2</text>
      <circle cx="94" cy="206" r="13" fill="var(--forest)"/><text x="94" y="211">3</text>
      <circle cx="476" cy="137" r="13" fill="var(--forest)"/><text x="476" y="142">4</text>
      <circle cx="466" cy="262" r="13" fill="var(--forest)"/><text x="466" y="267">5</text>
    </g>
    <path d="M280 37 L280 46" stroke="var(--forest)" stroke-width="2"/>
  </svg>
  <figcaption><p><strong>Figure 3. Assemble the covers.</strong></p><ol class="box-key">
    <li><strong>Rigid clear tote, upside down.</strong> Its base is the roof, so you can see straight in.</li>
    <li><strong>The table is the floor.</strong> The tote stands straight on it, without the lid. Tip up one side to load it.</li>
    <li><strong>Elastic cuff.</strong> A shoe cover with the sole cut off: the elastic sits in the middle of the hole and the skirt is taped around it.</li>
    <li><strong>Hanging flap.</strong> A clear freezer bag taped by its top edge only, covering the cuff.</li>
    <li><strong>Weight.</strong> Chopsticks taped inside along the bottom of the bag, so the flap drops back when your arm comes out.</li>
  </ol></figcaption>
</figure>`;

const floorDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 420 260" role="img" aria-labelledby="sab-floor-title">
    <title id="sab-floor-title">Top view of the dry run. A closed quart jar and plates sit in the center of the floor. Wrapped supplies sit to one side. Leave the front clear for both arms.</title>
    <rect x="25" y="22" width="370" height="208" rx="11" fill="var(--paper)" stroke="var(--forest)" stroke-width="2"/>
    <rect x="58" y="67" width="80" height="28" rx="4" fill="var(--sage)" stroke="var(--green)"/>
    <circle cx="213" cy="94" r="28" fill="var(--sage)" stroke="var(--forest)" stroke-width="2"/>
    <circle cx="296" cy="107" r="21" fill="var(--sage)" stroke="var(--forest)" stroke-width="2"/>
    <path d="M119 225V171m-8 9 8-9 8 9m174 45v-54m-8 9 8-9 8 9" stroke="var(--green)" stroke-width="2" fill="none"/>
    <path d="M84 230h70m112 0h70" stroke="var(--clay)" stroke-width="6" stroke-linecap="round"/>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="15" text-anchor="middle">
      <text x="98" y="55">Tools</text><text x="213" y="99">Jar</text><text x="296" y="147">Dish</text>
      <text x="210" y="202">Clear reach</text><text x="210" y="253">You sit here</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 4. Test the working space.</strong> Reach both sides without lifting your elbows or pushing on the cuffs. Make sure you can open the tallest jar and lift a dish lid with the equipment arranged as you’ll actually use it.</p></figcaption>
</figure>`;

const homzTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="Your Homz arm-hole layout">
  <table class="oyster-table stack-table"><caption>Your Homz layout, measured on one long wall</caption>
  <thead><tr><th scope="col">Measurement</th><th scope="col">Your Homz</th></tr></thead>
  <tbody>${homzLayout.map(([part, value]) => `<tr><th scope="row">${part}</th><td data-label="Your Homz">${value}</td></tr>`).join('')}</tbody>
  </table></div>
  <p class="help">${compactLayout}</p>`;

function buildGuide() {
  return `<p class="callout"><strong>Your layout, on the Homz 112 qt.</strong> Stand it upside down straight on the table, without the lid, so the table is the floor. Drill and snip two 6 in holes in one long wall, 12 in apart on center and 5 in up from the table, tape their rims, then fit an elastic cuff and a chopstick-weighted clear flap on each. Every size below is worked out for this tote.</p>
    <ol class="steps build-steps">
      <li><h3>Set the Homz up in working position</h3>
        <p>Empty it and stand it upside down straight on the table you’ll use, without the lid. It sits steadier there than on its lid, and a box that rocks tugs at the cuffs and pushes air through the holes. The table is now the floor, and every height in this build is measured up from it, so work on a smooth, sealed surface you can wipe and spray, like a laminate counter.</p>
        <p>The Homz is ${homzOutside} outside (length × depth × height, with the lid), far more than the ${boxMinimum} (about 51 × 30 × 30 cm) a box needs, so quart grain jars, plates, broth jars and vials all fit with room to spare. Leave at least 4 in above the tallest capped jar for your hand and the lid. A vertical syringe can need more room, so rehearse with the longest tool you’ll hold.</p>
        <p>The 2021 study used an upside-down 67 L tote about as tall as yours (47 cm, or 18½ in), standing on its lid, and described 11 cm ports in its design. A clean table does the lid’s job, as long as you wipe and spray it like the rest of the box. Your 6 in holes are bigger than those 11 cm (4⅓ in) ports: the cuffs and flaps close them the same way, but the study didn’t test that size.</p>
      </li>
      <li><h3>Mark both arm holes and test the layout</h3>
        ${layoutDiagram}
        ${homzTable()}
        <p>Either long wall works: both are plain down to a thin lip at the table, and the latches and handles are on the short ends, out of the way. The Homz label sits in the middle of one of them, right where the inner edges of the holes and flaps go, so peel it off and wash off any glue, or cut the other wall. Measure the wall’s length about 5 in above the table and mark its midpoint. Mark the two hole centers 6 in either side of it, so they sit 12 in apart. If your shoulders sit more naturally wider, anything up to 14 in apart works: keep the centers the same distance either side of the midpoint.</p>
        <p>Stand a ruler on the table inside the tote, upright against the wall, and mark the outside at 2, 5 and 8 in: the bottom, center and top of each hole. Measure straight up, even though the wall slopes. Draw the circles with a compass set to 3 in, or trace a 6 in bowl or paper circle.</p>
        <p>The flaps hang from 9½ in down to 1 in, clear of the lip at the bottom of the wall. With the holes reaching down to 2 in, that leaves 1 in of flap below each hole. If the lip on yours stands taller than ½ in, fold a little more of each flap into its top hinge so the hem hangs clear of it. If any molded text or seam on your wall falls where the tape goes, shift the paper circles and flaps together, keeping them centered on the midpoint, or use the other long wall.</p>
        <p>Before cutting, try both gloved hands in two 6 in cardboard holes taped at the same marks. One at a time, pass a loosely closed hand and the widest part of your forearm through. Hold a cut test cuff against the template to check reach and snugness. Tape the 9 × 8½ in paper flaps in place and check that both hems clear the lip and each other. Keep the wall intact until all three checks pass.</p>
      </li>
      <li><h3>Cut, deburr, and wash</h3>
        ${cutDiagram}
        <p>Lay the tote on its side, working wall down, on a flat scrap board or a few layers of flattened cardboard that reach under both circles, so the drill comes out into the backing and not your table. Stop the backing about 1 in short of the open rim, so the lip hangs past its edge and the wall lies flat. Wear safety glasses. Test on comparable scrap first if you have it. Keep the alcohol and clean-bench supplies elsewhere while you cut.</p>
        <p><strong>With your drill: a ring of holes.</strong> Drill from inside the tote, straight down through the wall into the backing; your marks show through the clear plastic. With a sharp ¼ in bit, drill a ring of holes just inside each circle, their edges touching the line and about 5/16 in apart on center, so only a thin sliver of plastic is left between neighbors: about 58 holes a circle. If the bit wanders into the hole beside it, space them ⅜ in apart instead, about 48 a circle. Use medium speed and light pressure, start each hole gently so the bit doesn’t skate, and with the drill stopped, pull off any strings of plastic that wrap the bit. Then snip the slivers one by one with the tips of your curved shears or sturdy scissors, a blade through a hole, until the center drops out. Don’t twist, pry or punch it out, which can crack the wall. Trim the biggest bumps with the shears, then sand the edge back to the line with 120 grit sandpaper wrapped around a marker or dowel.</p>
        <p><strong>Or with a hole saw.</strong> Use the marked diameter, a matching arbor and pilot bit, and a drill rated for that saw size. Clamp a flat scrap board firmly behind the wall. Start the pilot square to the panel and use the saw maker’s speed guidance for plastic. Feed lightly, especially at breakthrough. Release the trigger if the saw snags. Disconnect power before clearing the cutter.</p>
        <p><strong>Or with a jigsaw.</strong> A variable-speed jigsaw with a curve-cutting blade rated for the tote’s plastic works if the shoe can sit flat on the panel. Drill a starter hole entirely inside each circle, large enough for the blade. Prop the wall on blocks either side of the circle instead of the flat backing, so the blade has clear space under the cut. Start in the waste, then follow the inside edge of the line with the shoe flat. Pause if the wall vibrates or the plastic starts to melt. Start with one opening and inspect it before cutting the second.</p>
        <p>Finish both faces of each rim with 220 grit until a cloth passes without snagging. Check for cracks or a thin rim that flexes under hand pressure.</p>
        <p><strong>If a crack runs out from a rim.</strong> A crack goes right through the wall: it catches a fingernail on both faces and opens slightly when you press the wall beside it. A line that catches on one face only is a scratch from cutting; leave it. With the backing still under the wall, drill a ¼ in hole just beyond where each crack stops, and sand off the burr. A round hole has no sharp tip for the crack to keep running from. Tape seals it once the shell is washed.</p>
        <p>Wash with dish soap, rinse off all dust and chips, and dry the shell before applying tape.</p>
      </li>
      <li><h3>Tape the rims, then fit the cuffs and flaps</h3>
        ${diagram}
        <p><strong>Rims.</strong> Cover each cut edge with tape before the cuff goes on, so the edge can’t nick the cuff film or scratch an arm. Fold each strip over the edge so it covers the outside face, the edge and the inside face at once: tape on the edge alone has nothing to grip, and separate strips on each face leave the edge bare and peel up at the hole. Use the same clear packing tape as the cuffs and flaps: its smooth film wipes clean with alcohol, and you can see through it to watch a crack. It barely pads the edge, so the sanding above matters.</p>
        <p>Wipe both faces of the rim with 70% alcohol and let it dry, since tape grips the tote’s slick plastic best when it’s clean. Cut strips about ¾ in wide straight across the end of the roll, so each is as long as the tape is wide, about 1⅞ in. Stick about ½ in of a strip onto the outside face beside the edge, pointing at the center of the hole, then fold the part sticking out over the hole through onto the inside face. The narrow band outside leaves room for the cuff skirt to reach past it. Lap each strip over a third of the one before and work all the way around: about 40 strips a hole. Press each fold down hard, since the stiff film can lift there. Then cover each crack and its stop hole with a strip on both faces, running past the hole, so you can still see whether the crack grows. Vinyl electrical tape also works and pads a little more, but it hides cracks; skip duct tape, whose textured face is hard to wipe clean. Rubber U-channel edge trim sized for the wall’s thickness is another option: it pushes onto the edge with no adhesive.</p>
        <p><strong>Cuffs.</strong> With scissors, remove the solid sole from a new elastic shoe cover, keeping the elastic and a wide ring of film. Center the elastic over the opening on the outside. Spread the skirt so it reaches at least ¾ in beyond the cut all the way around, past the rim tape: a ring at least 7½ in across on your 6 in holes. Tape the perimeter with overlapping strips. Leave the elastic and gathered film free to move.</p>
        <p><strong>Flaps.</strong> For each flap, cut two or three wooden chopsticks to 8½ in, or leave shorter ones whole, so they fit inside the folded flap, tape them into a bundle, and wrap the cut ends in tape so they can’t poke through the bag. One wooden chopstick is light; the study weighted its flaps with a glass rod. Lay the bundle inside a clear gallon bag along its bottom seam and tape it there, then flatten and zip the bag shut. Fold the sides behind until the bag is 9 in wide and tape the folds. Fold the top behind to make the hinge, so the flap hangs 8½ in. Tape only that top edge to the wall, 9½ in above the table and centered over the hole, so an arm can slide up underneath. The flap covers the hole by 1½ in at the sides and top and 1 in below it, with its weighted hem at 1 in, clear of the lip. Lift each flap and let go: it should drop flat over the cuff by itself. If it hangs open or swings back slowly, tape in another chopstick.</p>
      </li>
      <li><h3>Set up the bench and rehearse with empty equipment</h3>
        ${floorDiagram}
        <p>Stand the box straight on the level table, away from vents, with the latches hanging clear of the table so the lip sits flat all around. Tip up one side briefly to load it. Arrange the tallest empty jar, a dish and wrapped tools inside. Use a light outside the box if you need it. From your chair, lift the jar lid, reach across the work area, then slowly withdraw each arm. Both flaps should fall flat by themselves and the shell should stay put.</p>
        <p>If the wall follows your forearms, loosen or recenter the cuff. If a flap rests on the lip or catches the other flap, shorten or refold it. If reach or overhead clearance still feels tight, go back to the fit checks before doing open work. After the dry run, use the <a href="#still-air-box/use">session setup and cleaning routine</a> before opening any cultures. Keep flame and hot tools away from alcohol and the box.</p>
      </li>
    </ol>`;
}

/* ---------- Tote choices ---------- */
// [catalog id, what makes it a fit]
const totes = [
  ['clear-tote', 'Tall and clear. Its listed exterior length is only about 22 in, so the flat panel may be too narrow for the default layout. Check the compact layout in person.'],
  ['tote-big', 'A longer shell to measure first. The maker lists 12 in of inside height. Test your tallest jar and tool before buying, and look for a taller shell if you use a syringe upright.']
];

/* ---------- The page ---------- */
export function stillAirBoxPage() {
  return `<section class="panel guide-intro" id="sab-answer">
    <h2>The short answer: build the covered box</h2>
    <p>Turn your Homz 112 qt tote into a covered still-air box: two 6 in arm holes in one long wall, each fitted with an elastic cuff and a weighted outer flap. Kosel and Ropret tested this arrangement in 2021. Every size in the build is worked out for your Homz. You’ll drill a ring of small holes and snip between them, so you need no hole saw.</p>
    <p>Buy a box only if you can’t cut plastic or need one that folds flat. No bought box has been tested, and their elastic cuffs alone did nothing measurable in the study, so add the same weighted flaps to one.</p>
    <dl class="metrics sab-metrics">
      <div><dt>Shoe covers for the cuffs</dt><dd>${money(sabKitCents())}</dd></div>
      <div><dt>A bought box, best value</dt><dd>${money(catalog.get('sab-tent')[3])}</dd></div>
      <div><dt>Matters as much as the box</dt><dd>The alcohol spray</dd></div>
    </dl>
    <p class="chips"><a class="chip" href="#still-air-box/buy">What to buy</a><a class="chip" href="#still-air-box/build">Build it</a><a class="chip" href="#still-air-box/use">The routine</a><a class="chip" href="#cards/sab">Print the build card</a></p>
  </section>
  ${docLayout(toc('still-air-box', 'Still-air box sections', sections.slice(1)), `
  <section class="lab-section">
    ${sectionHeading('sab-evidence', '01 / THE EVIDENCE', 'What the study found', 'One controlled test compared still-air box designs: four boxes built from the same tote, sprayed and sampled the same way.')}
    <p>Janez Kosel and Polonca Ropret built every box from the same 67-liter clear tote (59.3 × 38 × 47 cm), turned upside down on its lid with two arm holes cut by a hole saw. One kept open holes. One had elastic laboratory shoe covers cut so the elastic sat in the middle of each hole. One added a clear plastic bag over each hole, taped by its top edge with a glass rod glued inside as a weight. The fourth was sealed with gloves. Each box stood open to the room for 15 minutes, was closed and sprayed inside, then sampled with settle plates and an air sampler.</p>
    ${studyTable()}
    <ul class="sab-findings">
      <li><strong>Cuffs alone did nothing measurable.</strong> The cuffs-only box fell in the same group as open holes. The weighted flaps made the difference: with them the box matched the sealed glovebox.</li>
      <li><strong>The spray mattered as much as the box.</strong> Without alcohol, even the covered box read close to room air.</li>
      <li><strong>Working inside didn’t spoil it.</strong> Reaching in and moving an empty dish end to end six times, three times during sampling, left the covered box at 2.3 and the glovebox at 1.8.</li>
      <li><strong>It held up to a spore cloud.</strong> Spraying Aspergillus niger spores inside before the alcohol gave the same result as alcohol alone.</li>
      <li><strong>Never spray at an open culture.</strong> One spray of 70% ethanol toward an open plate killed the E. coli on it. Plates that only sat in the sprayed and wiped box grew normally.</li>
    </ul>
    ${sprayTable()}
    <div class="callout warn"><p><strong>What it doesn’t show.</strong> One laboratory, one tote and airborne counts, not contaminated mushroom cultures. The spray was ethanol, not the isopropyl this guide uses. Its counts are high for indoor air, so compare the boxes with each other rather than reading them as typical. No commercial box or flexible tent was tested.</p></div>
    <h3 class="steps-title">Two more studies on the same weak points</h3>
    <ul class="sab-findings">
      <li><strong>Drafts.</strong> A crossdraft faster than 100 ft per minute, which heating and AC vents easily reach and open doors and windows far exceed, made a biological safety cabinet’s protection fall off steeply. That cabinet had a fan pushing back; a still-air box has none.</li>
      <li><strong>Openings.</strong> In clear intubation boxes tested in 2021, vapor leaked out through the arm holes and edges, and only enclosed designs cut the aerosol reaching the operator. The air moved the other way, but the weak point was the same.</li>
    </ul>
    ${sourcesLine('sabStudy', 'sabStudyText', 'rake1978', 'fidler2021')}
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-options', '02 / BUILD OR BUY', 'Every option, compared', 'Ranked for this plan: plates, vials and small jars a few times a month, at a kitchen table.')}
    ${optionsTable()}
    <p class="help">Prices are from the shopping list, each with the date it was checked. The flow hood is there for scale: it needs no box, but costs more than the rest of the first order put together.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-tub', '03 / YOUR TUB', 'Check your Homz', 'What a box needs, and how your Homz measures up.')}
    <ul class="sab-checks">
      <li><strong>Rigid.</strong> Press the walls: they shouldn’t bow, or the cuffs will tug the box around as you work. The study used a rigid storage tote.</li>
      <li><strong>Clear base and front.</strong> The base becomes the roof. A frosted or tinted one makes the box dim. Your Homz’s base and walls are clear.</li>
      <li><strong>Working room.</strong> A box needs at least ${boxMinimum}, with 4 in above your tallest capped jar. Your Homz is ${homzOutside} outside, with room to spare. Check tool clearance and reach with your actual gear.</li>
      <li><strong>A flat front panel.</strong> Your layout uses 21 in of a long wall’s width, up to 9½ in above the table. Your Homz’s long walls are plain down to a thin lip, with the latches and handles on the short ends. Peel the label off the middle of one, and keep the cuts and tape clear of any molded text or seam.</li>
      <li><strong>A steady footing.</strong> The shell should sit steadily while you can still tip up one side to load it. Your Homz sits steadier straight on the table than on its lid, so leave the lid off and let the table be the floor.</li>
    </ul>
    <p class="help">If the walls are curved or ribbed where the holes would go, turn the tub around and use the other long side, or see <a href="#still-air-box/no-tub">tote choices</a>.</p>
    ${sourcesLine('homz112', 'homzPhotos')}
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-buy', '04 / WHAT TO BUY', 'What to buy for a tub you own', 'Two things to buy, two you probably have. Prices come from the shopping list.')}
    ${partsForm('sab-page')}
    <p class="help">These parts are also on the <a href="#purchase">shopping list</a> with the rest of the bench, and on the <a href="#purchase/best">best buys table</a>, with Amazon’s listings and the alternatives checked for each.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-homz', '', 'Your 112 qt Homz tote')}
    <p>This is your box’s shell, and every size on this page is worked out for it. It is far roomier than a box needs for quart grain jars, agar plates, broth jars and vials on your oyster and lion’s mane bench. Its long walls are plain, and its latches and handles sit on the short ends, out of the way of the holes. It stands upside down straight on the table, without its lid, where it sits steadier.</p>
    ${homzDiagram}
    <ul class="sab-checks">
      <li><strong>Your layout.</strong> Two 6 in holes in one long wall, their centers 6 in either side of the wall’s midpoint (12 in apart) and 5 in above the table, so each runs from 2 to 8 in. Over each, a 9 in wide flap weighted with chopsticks hangs from tape at 9½ in down to 1 in. <a href="#still-air-box/build">Figure 1 in the build</a> draws it to scale.</li>
      <li><strong>Check room and visibility.</strong> Empty the tote and stand it upside down on the table. Leave at least 4 in above your tallest capped jar. From your chair, check that you can see the edge of an agar dish and read a jar label through the plastic under your bench light. Rehearse lifting a jar lid and holding your longest tool.</li>
      <li><strong>Check the lip, the latches and the label.</strong> The wall runs down to a thin lip at the table, and the flaps stop at 1 in, clear of it. If yours stands taller than ½ in, fold a little more of each flap into its top hinge so the hem clears it. The latches should hang clear of the table so the lip sits flat. Peel the label off the middle of its long wall, or cut the other wall.</li>
      <li><strong>Test the cuff fit before cutting.</strong> Tape paper circles and flaps at the marks, then try a gloved hand and a cuff through 6 in cardboard holes. ${compactLayout}</li>
    </ul>
    <p class="chips"><a class="chip" href="#still-air-box/build">Open the cut and assembly diagrams</a><a class="chip" href="#cards/sab">Print the build card</a></p>
    ${sourcesLine('homz112', 'homzPhotos')}
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-build', '05 / BUILD', 'Build the covered still-air box', 'Measure your tote, mark the ports, cut the plastic, and rehearse at your bench.')}
    ${buildGuide()}
    <p class="chips"><a class="chip" href="#cards/sab">Print the build card</a><a class="chip" href="#starter-lab/lids">Make the jar lids</a></p>
    ${sourcesLine('sabStudyText', 'sabBuild', 'homz112', 'homzPhotos', 'drillSafety', 'plasticJigsaw')}
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-use', '06 / THE ROUTINE', 'Every session, in order', 'Eight habits, each labeled with how much evidence stands behind it.')}
    <ol class="steps sab-routine">${routine.map(([title, level, todo, why, keys]) => `<li><span class="when"><span class="ev ev-${level}">${ev[level]}</span></span><h3>${title}</h3><p>${todo}</p><p class="sab-why">${why}</p>${sourcesLine(...keys)}</li>`).join('')}</ol>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-test', '07 / TEST IT', 'Test your box with four plates', 'A small version of the study’s settle-plate test, to run once the box is built and again if contamination creeps in.')}
    <ol class="steps">
      <li><h3>Get the box ready</h3><p>Exactly as for a session: still room, spray, wipe, and the 10–15 minute wait.</p></li>
      <li><h3>Set out four blank plates from one batch</h3><p>Two inside the box, one on the table beside it, and one that stays shut the whole time.</p></li>
      <li><h3>Open three for 30 minutes</h3><p>Take the lids off the two inside plates and the table plate, keep your arms out of the box, and put the lids back after 30 minutes, the middle exposure in the study. Seal and label them IN, IN, ROOM and SHUT with the date.</p></li>
      <li><h3>Wait a week, then count</h3><p>Keep them lid side down at room temperature for 5–7 days and count colonies through the lid. Don’t open them; bin them sealed.</p></li>
    </ol>
    <div class="callout"><p><strong>Reading it.</strong> The plates inside should catch few or no colonies, and far fewer than ROOM. In the study, plates in the sprayed covered box caught nothing in an hour, while the open-hole box’s did. If SHUT grows, the plates were bad, not the box. If IN looks like ROOM, look for a draft, a missed spray or a flap that doesn’t hang flat.</p></div>
    ${sourcesLine('sabStudy')}
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-care', '08 / UPKEEP', 'Clean and maintain', 'Everything but the tote is cheap to replace, so replace it early.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Cleaning and replacing each part">
      <table class="oyster-table stack-table"><caption>Each part, every session and when to replace it</caption>
        <thead><tr><th scope="col">Part</th><th scope="col">Every session</th><th scope="col">Replace when</th></tr></thead>
        <tbody>${care.map(([part, each, replace]) => `<tr><th scope="row">${part}</th><td data-label="Every session">${each}</td><td data-label="Replace when">${replace}</td></tr>`).join('')}</tbody>
      </table></div>
    <p class="help">Use one disinfectant at a time and let it dry before the next session. Between sessions, store the box upside down, on its lid if you like, so dust can’t settle inside. No study sets a replacement schedule; these are cheap parts, so replace them when in doubt.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-no-tub', '09 / NO TUB YET', 'Which tote to check', 'Compare the listed sizes, then check the flat panel and working room in person.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Tote choices">
      <table class="oyster-table stack-table"><caption>Two rigid clear totes to check</caption>
        <thead><tr><th scope="col">Tote</th><th scope="col">Size</th><th scope="col">Price</th><th scope="col">Why</th></tr></thead>
        <tbody>${totes.map(([id, why]) => { const [, name, pack, cents, retailer, url] = catalog.get(id); return `<tr><th scope="row"><a href="${url}">${name}</a></th><td data-label="Size">${pack}</td><td data-label="Price">${money(cents)} at ${retailer}</td><td data-label="Why">${why}</td></tr>`; }).join('')}</tbody>
      </table></div>
    <p class="chips"><a class="chip" href="#starter-lab/box">The box on the bench</a><a class="chip" href="#plan/bench">Set up the bench in the plan</a><a class="chip" href="#cards/sab">Print the build card</a></p>
  </section>`)}`;
}

/* ---------- The printable build card ---------- */
export function sabCard() {
  return `<article class="session-card sab-card" id="card-sab" data-card="sab" aria-labelledby="card-sab-title">
    <header class="sc-head">
      <h2 id="card-sab-title">${sabTitle}</h2>
      <p class="sc-when">Your Homz 112 qt tote is ${homzOutside} outside, with the lid. Stand it upside down straight on the table without the lid: the table is the floor, and every height is measured up from it.</p>
    </header>
    <div class="sc-cols">
      <section class="sc-block">
        <h3>What to buy</h3>
        ${partsForm('sab-card')}
      </section>
      <section class="sc-block sc-numbers">
        <h3>Your Homz sizes</h3>
        <dl class="sab-specs">${homzLayout.map(([part, value]) => `<div><dt>${part}</dt><dd>${value}</dd></div>`).join('')}</dl>
        <p class="sab-note">${compactLayout}</p>
      </section>
    </div>
    <section class="sc-block sc-moves">
      <h3>Build and test</h3>
      <ol>${buildCardSteps.map(([title, text]) => `<li><strong>${title}.</strong> ${text}</li>`).join('')}</ol>
    </section>
    <section class="sc-block">
      <h3>Every session</h3>
      <p>Still room. Spray the inside with 70% alcohol and wipe the roof and floor. Load everything, then wait 10–15 minutes. Spray gloves and forearms, arms in slowly under the flaps, small moves in the middle. Never spray toward an open culture, and no flame.</p>
    </section>
    <div class="card-actions">
      <button class="button" type="button" data-print-card="sab">Print this card</button>
      <a class="button secondary" href="#still-air-box/build">The illustrated build guide</a>
      <a class="chip" href="#purchase">Shopping list</a>
    </div>
    ${sourcesLine('sabStudy', 'sabBuild', 'homz112', 'homzPhotos')}
  </article>`;
}
