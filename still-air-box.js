// The still-air box, in one place: #still-air-box explains it and #cards/sab prints the build.
// What the 2021 study found, build or buy, the covered build from a tote you already own, the routine,
// a home test and upkeep. Parts and prices come from purchase-catalog.js; the study's numbers are typed here once.
import { catalog, money } from './cart.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';

export const sabTitle = 'Build a covered still-air box';

const sections = [
  ['answer', 'The short answer'], ['evidence', 'What the study found'], ['options', 'Build or buy'],
  ['tub', 'Check your tub'], ['buy', 'What to buy'], ['homz', 'Your Homz tote'], ['build', 'Build it'], ['use', 'The routine'],
  ['test', 'Test your box'], ['care', 'Clean and maintain'], ['no-tub', 'No tub yet']
];

/* ---------- Parts ---------- */
// [catalog id, on the list by default, what it is for]. Unticked rows are things most homes already have.
const parts = [
  ['sab-covers', true, 'Two become the cuffs. Keep the rest as spares.'],
  ['hole-saw', true, 'This listing is the 4 in fallback. Match the saw to your template, or use the jigsaw method below.'],
  ['sab-bags', false, 'Two become the hanging flaps. Most kitchens have them.'],
  ['sab-tape', false, 'Holds the cuff skirts and the top edge of each flap.']
];
export const sabPartIds = parts.map(([id]) => id);
const gather = 'A variable-speed drill and the cutting tool you choose, clamps, scrap wood, safety glasses, a ruler and square, a marker, scissors, 180–220 grit sandpaper, cardboard and paper for templates, and two smooth blunt weights about 6 in long.';

// What the parts on the list by default cost: the cuffs and the saw.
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

/* ---------- Sizes ---------- */
const portDimensions = [
  ['Circular opening, width × height', '5 × 5 in (12.7 × 12.7 cm)', '4 × 4 in (10.2 × 10.2 cm)'],
  ['Center above the working floor', '5 in', '4½ in'],
  ['Bottom and top of each opening above the floor', '2½ and 7½ in', '2½ and 6½ in'],
  ['Flat front needed at 13 in center spacing', '22 in wide, flat up to the 10 in mark', '21 in wide, flat up to the 9 in mark'],
  ['Finished flap, width × hanging drop', '8 × 8 in', '7 × 7 in'],
  ['Flap hinge and bottom hem above the floor', '9 and 1 in', '8 and 1 in']
];
const boxMinimum = '20 in long × 12 in deep × 12 in high inside';
const homzExterior = '28.75 × 16 × 18.25 in';
const buildCardSteps = [
  ['Check the tote upside down', `Start at ${boxMinimum} and leave at least 4 in above the tallest capped jar. Flat front and reach matter too.`],
  ['Mark the wall', 'Measure up from the working face of the lid. Mark centers 6½ in either side of the flat panel midpoint. Tape up paper circles and flaps and check reach from your chair.'],
  ['Cut and smooth', 'Secure the shell, support the wall and wear eye protection. Cut with a supported hole saw or a jigsaw blade rated for the plastic. Sand the rims, wash out chips and dry.'],
  ['Fit cuffs and weighted flaps', 'Tape each opened shoe cover all around the rim, leaving its elastic free. Tape a blunt weight inside each bag, fold to size, then tape the top hinge to the tote.'],
  ['Dry run with empty equipment', 'Open a quart jar, reach both sides and withdraw each arm. The tote stays put and both flaps fall closed without snagging.']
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
  ['Clean, then spray the inside', 'supported', 'Wipe out dust with a damp cloth and mild cleanser. Spray the whole inside, walls and the air in it, with 70% alcohol, then wipe the roof and floor with paper towels.',
    'The alcohol spray took the covered box from 6.9 to 2.3 on the air sampler; water or detergent left it near room air. The study used ethanol. The guide uses 70% isopropyl, which the CDC also rates as effective.', ['sabStudy', 'cdcAlcohol']],
  ['Load everything at once', 'guidance', 'Wipe each plate sleeve, jar, vial rack and scalpel wrapper with alcohol and set it inside by lifting one side of the box off its lid, so your arms go in once.',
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
  ['Walls and floor', 'Wipe, then spray with 70% alcohol before the session and wipe up after it.', 'Cracked, or too scratched to see through.'],
  ['Cuffs', 'Wipe with alcohol. Plastic-film covers wipe clean; fabric ones don’t, so swap them sooner.', 'Torn, stretched loose, stained or hard to clean. Keep the spares from the pack.'],
  ['Flaps', 'Wipe both sides.', 'Cloudy, torn or creased so they no longer hang flat.'],
  ['Tape', 'Check the edges.', 'Lifting or grimy. Retape a whole edge rather than patching.'],
  ['Weights', 'Nothing; they are sealed in the bags.', 'Only with the bag.']
];

/* ---------- The diagram ---------- */
const homzDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 420 275" role="img" aria-labelledby="sab-homz-size-title">
    <title id="sab-homz-size-title">Inverted Homz 112 quart tote with lid on the bottom. Its outside dimensions are 28.75 inches long, 16 inches deep and 18.25 inches high.</title>
    <g stroke="var(--forest)" stroke-width="1.7" stroke-linejoin="round">
      <path d="M52 61 107 25H320L269 61Z" fill="var(--sage)"/>
      <path d="M269 61 320 25 333 172 281 216Z" fill="var(--sage)"/>
      <path d="M52 61H269L281 216H39Z" fill="var(--paper)"/>
      <path d="M33 213H287V224H33Z" fill="var(--sage)"/>
    </g>
    <g fill="none" stroke="var(--green)" stroke-width="1.5">
      <path d="M39 235V250M281 235V250M39 243H281M339 25H355M339 224H355M349 25V224"/>
      <path d="M44 52 99 16M39 46 48 58M95 10 103 22"/>
    </g>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="16" text-anchor="middle">
      <text x="159" y="263">28.75 in long</text>
      <text x="369" y="126" transform="rotate(-90 369 126)">18.25 in high</text>
      <text x="55" y="29" transform="rotate(-33 55 29)">16 in</text>
      <text x="160" y="201">Lid is the working floor</text>
    </g>
  </svg>
  <figcaption><p><strong>Homz 112 qt (106 L).</strong> The catalog’s exterior dimensions are <strong>${homzExterior}</strong> (length × depth × height). Measure the clear space inside the inverted tote and the flat area on its long wall before marking the holes.</p></figcaption>
</figure>`;

const layoutDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 440 300" role="img" aria-labelledby="sab-layout-title">
    <title id="sab-layout-title">Five-inch layout. The two cut centers are 13 inches apart and 5 inches above the inside floor, centered on the flat panel. The dashed outlines are the flaps.</title>
    <rect x="32" y="25" width="376" height="235" rx="12" fill="var(--paper)" stroke="var(--forest)" stroke-width="2"/>
    <path d="M32 245H408" stroke="var(--forest)" stroke-width="2"/>
    <path d="M220 33V245" stroke="var(--line-strong)" stroke-dasharray="5 4"/>
    <g fill="none" stroke="var(--green)" stroke-dasharray="5 4">
      <rect x="57" y="105" width="124" height="124" rx="3"/>
      <rect x="259" y="105" width="124" height="124" rx="3"/>
    </g>
    <g fill="var(--sage)" stroke="var(--forest)" stroke-width="2">
      <circle cx="119" cy="168" r="39"/><circle cx="321" cy="168" r="39"/>
    </g>
    <path d="M119 129V73M321 129V73M119 80H321M113 168H125M119 162V174M315 168H327M321 162V174M360 168H395M388 168V245M382 245H394" fill="none" stroke="var(--green)" stroke-width="1.7"/>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="15" text-anchor="middle">
      <text x="220" y="56">Flat panel midpoint</text>
      <text x="220" y="74">13 in</text>
      <text x="119" y="192">Ø 5 in</text><text x="321" y="192">Ø 5 in</text>
      <text x="400" y="213" transform="rotate(-90 400 213)">5 in</text>
      <text x="220" y="280">Working floor · zero height</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 1. Mark the working side.</strong> From the midpoint of the usable flat wall, measure 6½ in left and right. Measure up from the surface the jar sits on. The circles are the cuts. The dashed rectangles show where the flaps need to hang.</p></figcaption>
</figure>`;

const cutDiagram = `<figure class="box-figure">
  <svg viewBox="0 0 420 175" role="img" aria-labelledby="sab-cut-title">
    <title id="sab-cut-title">For the hole saw, a pilot passes through the supported tote wall into scrap wood. For the jigsaw, the starter hole and blade are inside the marked cut, with clear space behind the blade.</title>
    <g fill="var(--sage)" stroke="var(--forest)" stroke-width="1.8">
      <path d="M22 91H191V100H22Z"/>
      <rect x="229" y="15" width="168" height="110" rx="6"/>
      <circle cx="313" cy="69" r="52" fill="var(--paper)" stroke-dasharray="4 4"/>
      <circle cx="285" cy="69" r="6" fill="var(--clay)"/>
      <path d="M106 28V109M64 85V53H149V85M85 53V44H128V53" fill="none"/>
      <path d="M32 100H181V127H32Z" fill="#e5d6b9"/>
    </g>
    <g fill="var(--forest)" font-family="system-ui, sans-serif" font-size="14" text-anchor="middle">
      <text x="106" y="147">Hole saw · backing block</text>
      <text x="313" y="147">Jigsaw · starter in the waste</text>
    </g>
  </svg>
  <figcaption><p><strong>Figure 2. Support the cut.</strong> Back the wall directly for a hole saw. For a jigsaw, support the wall beside the circle so the blade can travel through it without hitting a clamp, wood, or the bench.</p></figcaption>
</figure>`;

const diagram = `<figure class="box-figure sab-figure">
  <svg viewBox="0 0 560 330" role="img" aria-labelledby="sab-svg-title">
    <title id="sab-svg-title">Front view of a clear tote upside down on its lid. Each of the two arm holes has an elastic cuff taped around it and a clear, weighted flap hanging over it from a strip of tape along its top edge.</title>
    <rect x="36" y="286" width="488" height="16" rx="5" fill="var(--sage)" stroke="var(--green)" stroke-width="1.5"/>
    <path d="M58 286 L84 58 Q86 46 98 46 L462 46 Q474 46 476 58 L502 286 Z" fill="rgb(255 253 247 / .7)" stroke="var(--forest)" stroke-width="2"/>
    <path d="M100 64 L460 64" stroke="var(--line-strong)" stroke-width="1.5"/>
    <path d="M61 270 L499 270" stroke="var(--line-strong)" stroke-width="1.5"/>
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
      <rect x="112" y="140" width="128" height="134" rx="5"/><rect x="320" y="140" width="128" height="134" rx="5"/>
    </g>
    <g fill="var(--clay)" fill-opacity=".9"><rect x="106" y="132" width="140" height="11" rx="2"/><rect x="314" y="132" width="140" height="11" rx="2"/></g>
    <g stroke="#5d6973" stroke-width="7" stroke-linecap="round"><path d="M124 264 L228 264"/><path d="M332 264 L436 264"/></g>
    <ellipse cx="280" cy="280" rx="26" ry="5" fill="#e9e1c8" stroke="var(--green)" stroke-width="1.2"/>
    <g font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">
      <circle cx="280" cy="24" r="13" fill="var(--forest)"/><text x="280" y="29">1</text>
      <circle cx="538" cy="294" r="13" fill="var(--forest)"/><text x="538" y="299">2</text>
      <circle cx="94" cy="206" r="13" fill="var(--forest)"/><text x="94" y="211">3</text>
      <circle cx="476" cy="137" r="13" fill="var(--forest)"/><text x="476" y="142">4</text>
      <circle cx="466" cy="264" r="13" fill="var(--forest)"/><text x="466" y="269">5</text>
    </g>
    <path d="M280 37 L280 46" stroke="var(--forest)" stroke-width="2"/>
  </svg>
  <figcaption><p><strong>Figure 3. Assemble the covers.</strong></p><ol class="box-key">
    <li><strong>Rigid clear tote, upside down.</strong> Its base is the roof, so you can see straight in.</li>
    <li><strong>The lid is the floor.</strong> Lift one side of the box to load it.</li>
    <li><strong>Elastic cuff.</strong> A shoe cover with the sole cut off: the elastic sits in the middle of the hole and the skirt is taped around it.</li>
    <li><strong>Hanging flap.</strong> A clear freezer bag taped by its top edge only, covering the cuff.</li>
    <li><strong>Weight.</strong> A smooth metal piece sealed in the bottom of the bag, so the flap drops back when your arm comes out.</li>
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

const portTable = () => `<div class="table-wrap" tabindex="0" role="region" aria-label="The two arm-hole layouts">
  <table class="oyster-table stack-table"><caption>Cut and flap dimensions at the starting height</caption>
  <thead><tr><th scope="col">Measurement</th><th scope="col">5 in · first choice</th><th scope="col">4 in · compact option</th></tr></thead>
  <tbody>${portDimensions.map(([part, standard, compact]) => `<tr><th scope="row">${part}</th><td data-label="5 in">${standard}</td><td data-label="4 in">${compact}</td></tr>`).join('')}</tbody>
  </table></div>`;

function buildGuide() {
  return `<p class="callout"><strong>Start with the tote you own and the 5 in layout.</strong> Keep the original lid as the floor. Cut two round openings on the long side, 13 in apart on center and 5 in up from the working floor. Fit an elastic cuff and a weighted clear flap on each. Use the 4 in layout if the 5 in layout will crowd the wall and the smaller template passes the hand-fit test.</p>
    <ol class="steps build-steps">
      <li><h3>Measure the shell in working position</h3>
        <p>Turn the clear tote upside down on its lid on the table you’ll use. Inside, start at <strong>${boxMinimum}</strong> (about 51 × 30 × 30 cm). Length runs left to right along the ports. Depth runs front to back. Height runs from the inside floor to the lowest part of the roof above your work. Measure the usable rectangle on the floor inside the lip, and account for the way the walls narrow toward the roof.</p>
        <p>If buying, aim closer to 24–30 in long × 15–18 in deep × 15–18 in high inside, or use your measured fit if the existing tote passes. Leave at least 4 in above the tallest capped jar as a starting allowance for your hand and lid. A vertical syringe can need more room, so rehearse with the longest tool you’ll hold. Racks count against that headroom. A rigid wall, clear sightline and steady base matter more than the tote’s advertised capacity.</p>
        <p>These dimensions are fit targets for your jars, plates and tools. The 2021 study used an upside-down 67 L tote and described 11 cm ports in its design.</p>
      </li>
      <li><h3>Mark both arm holes and test the layout</h3>
        ${layoutDiagram}
        ${portTable()}
        <p>Start at 13 in center to center. From your actual chair, 12–14 in is a reasonable range if your shoulders and wrists sit more naturally there. Mark each center half that distance from the midpoint. On a 22 in flat panel, the default marks are 4½ and 17½ in from its left edge. For a 5 in layout, allow at least the center spacing plus 9 in of flat width. For 4 in holes, allow the spacing plus 8 in. This leaves room for the flaps and roughly 2 in of flat wall outside each outer cut edge.</p>
        <p>Transfer the line of the lid’s inside floor to the outside with a square. Measure straight up from that line to each center, even if the tote wall slopes. Draw your paper circles with a compass set to a 2½ in radius for the 5 in cuts or 2 in for the 4 in cuts. Check the cut and tape land for ribs, handles, latches and rounded corners. Keep the hole at least 1 in from the nearest rim or rib. If a rib forces a height change, shift the paper circles and flaps together and repeat the seated test. Try the opposite long wall if you run out of flat space.</p>
        <p>Try both gloved hands in two cardboard holes taped at the same height and spacing. One at a time, pass a loosely closed hand and the widest part of your forearm through. Hold a cut test cuff against the template to check reach and snugness. Tape up the actual paper flap sizes on the tote and confirm both hems clear the floor, latches and one another. Keep the wall intact until all three checks pass.</p>
      </li>
      <li><h3>Cut, deburr, and wash</h3>
        ${cutDiagram}
        <p>Take the lid off, lay the working wall facing up, and stabilize the shell with blocks and clamps. Wear safety glasses and keep hands clear of the back of the cut. Test on comparable scrap first if you have it. Keep the alcohol and clean-bench supplies elsewhere during fabrication.</p>
        <p><strong>With a hole saw.</strong> Use the marked diameter, a matching arbor and pilot bit, and a drill rated for that saw size. Clamp a flat scrap board firmly behind the wall. Start the pilot square to the panel and use the saw maker’s speed guidance for plastic. Feed lightly, especially at breakthrough. Release the trigger if the saw snags. Disconnect power before clearing the cutter.</p>
        <p><strong>Without a large hole saw.</strong> A variable-speed jigsaw with a curve-cutting blade rated for the tote’s plastic works if the shoe can sit flat on the panel. Drill a starter hole entirely inside each circle, large enough for the blade. With the underside clear along the cut, start in the waste, then follow the inside edge of the line with the shoe flat. Pause if the wall vibrates or the plastic starts to melt. Start with one opening and inspect it before cutting the second.</p>
        <p>Sand both faces of each rim until a cloth passes without snagging. Check for cracks or a thin rim that flexes under hand pressure. Wash with dish soap, rinse off all dust and chips, and dry the shell before applying tape.</p>
      </li>
      <li><h3>Fit the elastic cuffs and weighted flaps</h3>
        ${diagram}
        <p><strong>Cuffs.</strong> With scissors, remove the solid sole from a new elastic shoe cover, keeping the elastic and a wide ring of film. Center the elastic over the opening on the outside. Spread the skirt so it reaches at least ¾ in beyond the cut all the way around. Tape the perimeter with overlapping strips. Leave the elastic and gathered film free to move.</p>
        <p><strong>Flaps.</strong> Tape a smooth, blunt weight about 6 in long inside each clear gallon bag along its bottom seam. Flatten and zip the bag shut. Fold excess width behind each side and tape the folds to the bag. Fold excess drop at the top to make the hinge. Use the finished dimensions in the table. Each flap should cover the hole by 1½ in on both sides and above and below. Tape just the hinge to the wall so an arm can slide up underneath, with the weighted hem about 1 in above the floor.</p>
      </li>
      <li><h3>Set up the bench and rehearse with empty equipment</h3>
        ${floorDiagram}
        <p>Put the box on the level table away from vents. Seat the shell on its lid with the latches free so you can briefly lift one side to load it. Arrange the tallest empty jar, a dish and wrapped tools inside. Use a light outside the box if you need it. From your chair, lift the jar lid, reach across the work area, then slowly withdraw each arm. Both flaps should fall flat by themselves and the shell should stay put.</p>
        <p>If the wall follows your forearms, loosen or recenter the cuff. If a flap rests on the rim or catches the other flap, shorten or refold it. If reach or overhead clearance still feels tight, go back to the fit checks before doing open work. After the dry run, use the <a href="#still-air-box/use">session setup and cleaning routine</a> before opening any cultures. Keep flame and hot tools away from alcohol and the box.</p>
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
    <p>Turn the rigid clear tote you already own into a covered still-air box. Fit each opening with an elastic cuff and a weighted outer flap. Kosel and Ropret tested this arrangement in 2021. The parts list includes a hole saw, and the build shows a jigsaw option if you already have one that fits.</p>
    <p>Buy a box only if you can’t cut plastic or need one that folds flat. No bought box has been tested, and their elastic cuffs alone did nothing measurable in the study, so add the same weighted flaps to one.</p>
    <dl class="metrics sab-metrics">
      <div><dt>Cuffs and 4 in saw</dt><dd>${money(sabKitCents())}</dd></div>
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
    ${sectionHeading('sab-tub', '03 / YOUR TUB', 'Check the tub you have', 'Use the inside working dimensions and the actual flat cutting area.')}
    <ul class="sab-checks">
      <li><strong>Rigid.</strong> Press the walls: they shouldn’t bow, or the cuffs will tug the box around as you work. The study used a rigid storage tote.</li>
      <li><strong>Clear base and front.</strong> The base becomes the roof. A frosted or tinted one makes the box dim.</li>
      <li><strong>Working room.</strong> Start at ${boxMinimum}, with at least 4 in above your tallest capped jar. Check tool clearance and reach with your actual gear.</li>
      <li><strong>A flat front panel.</strong> Start with 22 in of usable width and flat wall up to 10 in above the floor for the 5 in layout. The 4 in layout needs 21 in of width and 9 in of height. Keep the cuts and adhesive clear of ribs and handles.</li>
      <li><strong>A lid that sits flat.</strong> It becomes the working floor. The shell should sit steadily while you can still lift one side to load it.</li>
    </ul>
    <p class="help">If the walls are curved or ribbed where the holes would go, turn the tub around and use the other long side, or see <a href="#still-air-box/no-tub">tote choices</a>.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-buy', '04 / WHAT TO BUY', 'What to buy for a tub you own', 'Two things to buy, two you probably have. Prices come from the shopping list.')}
    ${partsForm('sab-page')}
    <p class="help">These parts are also on the <a href="#purchase">shopping list</a> with the rest of the bench, and on the <a href="#purchase/best">best buys table</a>, with Amazon’s listings and the alternatives checked for each.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-homz', '', 'Your 112 qt Homz tote')}
    <p>Use this tote if it passes the fit checks below. Its size makes it a good candidate for quart grain jars, agar plates, broth jars, and vials on your oyster and lion’s mane bench.</p>
    ${homzDiagram}
    <ul class="sab-checks">
      <li><strong>Check room and visibility.</strong> Empty the tote and set it upside down on its lid. Check for ${boxMinimum} and at least 4 in above your tallest capped jar. From your chair, check that you can see the edge of an agar dish and read a jar label through the plastic under your bench light. Rehearse lifting a jar lid and holding your longest tool.</li>
      <li><strong>Tape up the 5 in layout first.</strong> Find the midpoint of the usable flat area on the long wall. Mark centers 6½ in to either side of that midpoint and 5 in above the working face of the lid. That puts the openings 13 in apart, with their bottom edges 2½ in above the floor. Check for 22 in of usable flat width and flat wall up to the 10 in mark for the two 8 × 8 in flaps. Try the opposite long wall if a rib or latch interferes.</li>
      <li><strong>Test the cuff fit before cutting.</strong> Use removable elastic cuffs and weighted flaps. Start with 5 in openings. A 6 in opening would need a larger cuff skirt and a flap at least 9 in wide to keep the same overlap. If you need the 4 in option to clear the wall, try it with a gloved hand and cuff in cardboard first.</li>
    </ul>
    <p class="chips"><a class="chip" href="#still-air-box/build">Open the cut and assembly diagrams</a><a class="chip" href="#cards/sab">Print the build card</a></p>
    ${sourcesLine('homz112')}
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-build', '05 / BUILD', 'Build the covered still-air box', 'Measure your tote, mark the ports, cut the plastic, and rehearse at your bench.')}
    ${buildGuide()}
    <p class="chips"><a class="chip" href="#cards/sab">Print the build card</a><a class="chip" href="#starter-lab/lids">Make the jar lids</a></p>
    ${sourcesLine('sabStudyText', 'sabBuild', 'drillSafety', 'plasticJigsaw')}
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
    <p class="help">Use one disinfectant at a time and let it dry before the next session. Store the box assembled on its lid so dust stays out. No study sets a replacement schedule; these are cheap parts, so replace them when in doubt.</p>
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
      <p class="sc-when">Your Homz 112 qt tote is ${homzExterior} outside. Invert it on its lid and check the working area before cutting.</p>
    </header>
    <div class="sc-cols">
      <section class="sc-block">
        <h3>What to buy</h3>
        ${partsForm('sab-card')}
      </section>
      <section class="sc-block sc-numbers">
        <h3>Sizes</h3>
        <dl class="sab-specs">${portDimensions.map(([part, standard, compact]) => `<div><dt>${part}</dt><dd><strong>5 in layout</strong> · ${standard}<br><strong>4 in layout</strong> · ${compact}</dd></div>`).join('')}</dl>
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
    ${sourcesLine('sabStudy', 'sabBuild', 'homz112')}
  </article>`;
}
