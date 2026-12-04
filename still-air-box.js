// The still-air box, in one place: #still-air-box explains it and #cards/sab prints the build.
// What the 2021 study found, build or buy, the covered build from a tote you already own, the routine,
// a home test and upkeep. Parts and prices come from purchase-catalog.js; the study's numbers are typed here once.
import { catalog, money } from './cart.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';
import { localDate } from './journal.js';

export const sabTitle = 'Build a covered still-air box';

const sections = [
  ['answer', 'The short answer'], ['evidence', 'What the study found'], ['options', 'Build or buy'],
  ['tub', 'Check your tub'], ['buy', 'What to buy'], ['build', 'Build it'], ['use', 'The routine'],
  ['test', 'Test your box'], ['care', 'Clean and maintain'], ['no-tub', 'No tub yet']
];

/* ---------- Parts ---------- */
// [catalog id, on the list by default, what it is for]. Unticked rows are things most homes already have.
const parts = [
  ['sab-covers', true, 'Two become the cuffs. Keep the rest as spares.'],
  ['hole-saw', true, 'Its 4 in saw cuts both arm holes, and the 5 in is there for big hands. Skip it if you own a 4 or 5 in hole saw and arbor.'],
  ['sab-bags', false, 'Two become the hanging flaps. Most kitchens have them.'],
  ['sab-tape', false, 'Holds the cuff skirts and the top edge of each flap.']
];
export const sabPartIds = parts.map(([id]) => id);
const gather = 'A drill, two clamps, scrap wood, safety glasses, a tape measure, a marker, scissors, a utility knife or sandpaper for the cut edges, cardboard and printer paper for templates, and two smooth metal weights about 6 in long, such as old butter knives.';

// A dated store coupon on the hole saw, if one is running: shown until it ends, then the regular price.
const sawCoupon = { through: '2026-12-13', code: '25360916', cents: 1199, url: 'https://go.harborfreight.com/sku/57524' };
const sawCents = today => (sawCoupon && today <= sawCoupon.through ? sawCoupon.cents : catalog.get('hole-saw')[3]);
const partCents = (id, today) => (id === 'hole-saw' ? sawCents(today) : catalog.get(id)[3]);

// What the parts on the list by default cost: the cuffs and the saw.
export const sabKitCents = (today = localDate()) => parts.filter(([, on]) => on).reduce((sum, [id]) => sum + partCents(id, today), 0);

export function refreshSabTotal(form) {
  const cents = [...form.querySelectorAll('input:checked')].reduce((total, item) => total + Number(item.value), 0);
  form.querySelector('output').value = money(cents);
}

// The interactive parts list, used on the guide and on the printable card. idPrefix keeps ids unique per page.
function partsForm(idPrefix, today) {
  const rows = parts.map(([id, on, why]) => {
    const [, name, pack, , retailer, url] = catalog.get(id);
    const cents = partCents(id, today);
    return `<li><label><input type="checkbox" value="${cents}"${on ? ' checked' : ''}> <strong>${name}</strong><b>${money(cents)}</b></label>
      <small>${pack} · ${retailer} · <a href="${url}" aria-label="Shop ${name} at ${retailer}">Shop</a>. ${why}</small></li>`;
  }).join('');
  const total = parts.filter(([, on]) => on).reduce((sum, [id]) => sum + partCents(id, today), 0);
  const coupon = sawCoupon && today <= sawCoupon.through
    ? `<p class="sab-note">The saw price uses Harbor Freight <a href="${sawCoupon.url}">coupon ${sawCoupon.code}</a> through December 13, 2026; the shelf price is ${money(catalog.get('hole-saw')[3])}.</p>` : '';
  return `<form data-sab-shopping aria-labelledby="${idPrefix}-parts-title">
      <p id="${idPrefix}-parts-title" class="sab-form-title">Tick what you still need to buy</p>
      <ul class="sab-buy-list">${rows}</ul>
      <p class="sab-total">To buy <output aria-live="polite" aria-atomic="true">${money(total)}</output></p>
    </form>${coupon}
    <p class="sab-note"><strong>From around the house.</strong> ${gather}</p>`;
}

/* ---------- Sizes ---------- */
// [part, size]. One list for the guide and the card.
const specs = [
  ['Holes', '4 in (10.2 cm) across, the saw in the set closest to the study’s 11 cm ports. Use the 5 in (12.7 cm) saw if your gloved hand won’t pass through a 4 in test hole in cardboard.'],
  ['Spacing', 'Centers 12–14 in apart, where your forearms fall when you sit at the box. Too wide is kinder to your shoulders than too narrow.'],
  ['Height', 'Centers about 4½ in above the lid you stand the box on (5 in for 5 in holes), so each hole clears the tote’s rim.'],
  ['Wall space', 'A flat stretch of front wall about 20 in wide and 7 in tall, just above the rim, fits two 4 in holes 13 in apart with their flaps. Allow 21 × 8 in for 5 in holes.'],
  ['Cuffs', 'One shoe cover per hole with the sole cut off. The elastic sits in the middle of the hole and at least ¾ in of skirt is taped down beyond the cut edge all round.'],
  ['Flaps', 'One gallon freezer bag per hole, zipped shut. Tape the top edge only, about 1½ in above the hole. It should hang at least 1 in below the hole and 1½ in past each side.'],
  ['Weights', 'A smooth, blunt metal piece about 6 in long, taped inside each bag along its bottom seam. The study glued a glass rod inside a clear bag.']
];
const specList = () => `<dl class="sab-specs">${specs.map(([part, size]) => `<div><dt>${part}</dt><dd>${size}</dd></div>`).join('')}</dl>`;

const buildSteps = [
  ['Mock it up in paper', 'Cut a 4 in hole in a piece of cardboard and push a gloved hand through it; if it is a squeeze, plan on 5 in holes. Turn the tote upside down on its lid. Cut two paper circles that size and two 9 × 10 in paper flaps, and tape them to the front wall. Sit as if you were working, check your reach, and move them until your forearms rest naturally. Check that the flaps clear each other and the lid, and hold a shoe cover against a circle to see that its skirt reaches past the edge.'],
  ['Cut the holes', 'Mark both centers. Clamp scrap wood behind the first mark, put on safety glasses, and start the saw’s pilot bit on the mark. Drill slowly with light pressure and let the teeth do the work; some clear totes are brittle and crack if forced. Smooth both rims with sandpaper or a knife, then wash out the chips and dry the box.'],
  ['Tape on the cuffs', 'Cut the sole off each shoe cover, keeping the elastic opening and enough material for the skirt. Center the elastic over a hole from the outside, spread the skirt flat around it, and tape the edge down with overlapping strips. A gloved hand should pass through and the elastic should close on your forearm without pulling the wall.'],
  ['Hang the flaps', 'Tape a weight inside each freezer bag along its bottom seam, press out the air and zip it shut. Tape the zipper edge to the wall above the hole, top edge only, and leave the sides and bottom free.'],
  ['Do a dry run', 'Slide your arms in under the flaps. Open an empty jar, then move an empty Petri dish from one end of the floor to the other six times, as the study did. The box should not shift, and both flaps should drop back over the cuffs when your arms come out.']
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
function options(today) {
  const kit = sabKitCents(today);
  const tent = item('sab-tent'), box = item('still-air'), hood = item('hood'), tote = item('clear-tote');
  return [
    ['Covered tote, built from yours', `${money(kit)} in parts`, 'Rigid, clear', 'Elastic cuff and a weighted outer flap on each hole', 'The tested design: as clean as a sealed glovebox in the study, with free arms.', 'Build this.', 'fit-best', 'Best'],
    ['Open-hole tote', `${money(0)} if you own the tote`, 'Rigid, clear', 'Two open holes', 'Tested, and no better than the cuffs-only box: close to room air on the sampler.', 'Add the cuffs and flaps. It is the same box plus the parts above.', 'fit-skip', 'Upgrade it'],
    [`Pop-up tent (${tent[2].split(',')[0]})`, `${money(tent[3])} at ${tent[4]}`, 'Flexible clear plastic', 'Elastic cuffs', 'Untested. Cuffs alone did nothing measurable in the study.', 'Only if it must fold flat. Add the same weighted flaps.', 'fit-ok', 'If it must fold'],
    [`NocBox (${box[4]})`, money(box[3]), 'Collapsible', 'Fabric sleeves with drawstrings', 'Untested.', 'Fabric sleeves instead of elastic, at about twice the price, with the same open question.', 'fit-ok', 'If it must fold'],
    ['Sealed glovebox', 'None sold by the mycology shops checked', 'Rigid', 'Gloves sealed into the ports', 'A sealed glovebox matched the covered tote in the study.', 'No cleaner than the covered tote for this plan, and gloves slow fine work.', 'fit-skip', 'Skip'],
    [`HEPA flow hood (${hood[4]})`, money(hood[3]), 'Open front', 'None: filtered air blows across the work', 'A different tool, for frequent large batches.', 'Skip at this scale.', 'fit-skip', 'Skip'],
    ['No tub yet?', `${money(tote[3])} for the ${tote[2]}`, 'Rigid, clear', 'Build the covered box', 'Close to the study’s 67 L tote.', `Buy the tote and build. <a href="#still-air-box/no-tub">Tote choices</a>`, 'fit-best', 'Best']
  ];
}

const optionsTable = today => `<div class="table-wrap" tabindex="0" role="region" aria-label="Every still-air box option compared">
  <table class="oyster-table oyster-table-wide stack-table chooser-table"><caption>Every option, ranked for this plan</caption>
    <thead><tr><th scope="col">Option</th><th scope="col">Cost</th><th scope="col">Walls</th><th scope="col">Arm ports</th><th scope="col">Evidence</th><th scope="col">Verdict</th></tr></thead>
    <tbody>${options(today).map(([name, cost, walls, ports, evidence, verdict, kind, words]) => `<tr${kind === 'fit-best' ? ' class="is-pick"' : ''}>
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
  <figcaption><ol class="box-key">
    <li><strong>Rigid clear tote, upside down.</strong> Its base is the roof, so you can see straight in.</li>
    <li><strong>The lid is the floor.</strong> Lift one side of the box to load it.</li>
    <li><strong>Elastic cuff.</strong> A shoe cover with the sole cut off: the elastic sits in the middle of the hole and the skirt is taped around it.</li>
    <li><strong>Hanging flap.</strong> A clear freezer bag taped by its top edge only, covering the cuff.</li>
    <li><strong>Weight.</strong> A smooth metal piece sealed in the bottom of the bag, so the flap drops back when your arm comes out.</li>
  </ol></figcaption>
</figure>`;

/* ---------- Tote choices ---------- */
// [catalog id, what makes it a fit]
const totes = [
  ['clear-tote', 'Nearly the study’s 67 L box, 16½ in tall, with a clear base and a clear lid. The guide’s pick if you have nothing suitable.'],
  ['tote-big', 'About 100 L and long, with room for a pot of jars or a row of plates. Only 13 in tall, with a white lid that becomes the floor. Check the front wall is flat where the holes go.']
];

/* ---------- The page ---------- */
export function stillAirBoxPage(today = localDate()) {
  const kit = sabKitCents(today);
  return `<section class="panel guide-intro" id="sab-answer">
    <h2>The short answer: build the covered box</h2>
    <p>Turn the rigid clear tote you already own into the one still-air box design with a controlled test behind it: an elastic cuff and a weighted outer flap on each arm hole. Sprayed inside with 70% alcohol, it held airborne microbes as low as a sealed glovebox in a 2021 study, and your arms stay free. The parts cost about ${money(kit)}, most of it a hole saw you keep.</p>
    <p>Buy a box only if you can’t cut plastic or need one that folds flat. No bought box has been tested, and their elastic cuffs alone did nothing measurable in the study, so add the same weighted flaps to one.</p>
    <dl class="metrics sab-metrics">
      <div><dt>Parts for a tote you own</dt><dd>${money(kit)}</dd></div>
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
    ${optionsTable(today)}
    <p class="help">Prices are from the shopping list, each with the date it was checked. The flow hood is there for scale: it needs no box, but costs more than the rest of the first order put together.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-tub', '03 / YOUR TUB', 'Check the tub you have', 'Five things to check before you cut. A tub that fails one is still worth a mock-up in paper.')}
    <ul class="sab-checks">
      <li><strong>Rigid.</strong> Press the walls: they shouldn’t bow, or the cuffs will tug the box around as you work. The study used a rigid storage tote.</li>
      <li><strong>Clear base and front.</strong> The base becomes the roof. A frosted or tinted one makes the box dim.</li>
      <li><strong>About 60–110 liters (64–116 quarts).</strong> The study’s tote was 67 L. Fungi Academy prefers 80–110 quarts for elbow room.</li>
      <li><strong>A flat front panel</strong> about 21 in wide and 9 in tall above the rim, clear of ribs and handles, for the holes and flaps.</li>
      <li><strong>A lid that sits flat and snaps on.</strong> It becomes the floor and keeps the box from sliding.</li>
    </ul>
    <p class="help">If the walls are curved or ribbed where the holes would go, turn the tub around and use the other long side, or see <a href="#still-air-box/no-tub">tote choices</a>.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-buy', '04 / WHAT TO BUY', 'What to buy for a tub you own', 'Two things to buy, two you probably have. Prices come from the shopping list.')}
    ${partsForm('sab-page', today)}
    <p class="help">These parts are also on the <a href="#purchase">shopping list</a> with the rest of the bench, and on the <a href="#purchase/best">best value and best table</a>, with the alternatives checked for each.</p>
  </section>

  <section class="lab-section">
    ${sectionHeading('sab-build', '05 / BUILD', 'Build it, step by step', 'Mock it up in paper first; the cutting takes minutes.')}
    ${diagram}
    ${specList()}
    <ol class="steps">${buildSteps.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>
    <p class="help">No drill? Fungi Academy melts the holes with a hot metal can at least 4 in across. If you do, work outdoors or by an open window, hold the can with pliers, and keep the box well away from alcohol until it has cooled and aired.</p>
    ${sourcesLine('sabStudy', 'sabBuild')}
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
    ${sectionHeading('sab-no-tub', '09 / NO TUB YET', 'Which tote to buy', 'Clear, rigid and about the study’s size. Either of these builds the same covered box.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Tote choices">
      <table class="oyster-table stack-table"><caption>Two totes that fit the build</caption>
        <thead><tr><th scope="col">Tote</th><th scope="col">Size</th><th scope="col">Price</th><th scope="col">Why</th></tr></thead>
        <tbody>${totes.map(([id, why]) => { const [, name, pack, cents, retailer, url] = catalog.get(id); return `<tr><th scope="row"><a href="${url}">${name}</a></th><td data-label="Size">${pack}</td><td data-label="Price">${money(cents)} at ${retailer}</td><td data-label="Why">${why}</td></tr>`; }).join('')}</tbody>
      </table></div>
    <p class="chips"><a class="chip" href="#starter-lab/box">The box on the bench</a><a class="chip" href="#plan/bench">Set up the bench in the plan</a><a class="chip" href="#cards/sab">Print the build card</a></p>
  </section>`)}`;
}

/* ---------- The printable build card ---------- */
export function sabCard(today = localDate()) {
  return `<article class="session-card sab-card" id="card-sab" data-card="sab" aria-labelledby="card-sab-title">
    <header class="sc-head">
      <h2 id="card-sab-title">${sabTitle}</h2>
      <p class="sc-when">For a rigid clear tote you already own. Each arm hole gets an elastic cuff and a weighted outer flap, the design that tested cleanest.</p>
    </header>
    <div class="sc-cols">
      <section class="sc-block">
        <h3>What to buy</h3>
        ${partsForm('sab-card', today)}
      </section>
      <section class="sc-block sc-numbers">
        <h3>Sizes</h3>
        ${specList()}
      </section>
    </div>
    <section class="sc-block sc-moves">
      <h3>Build and test</h3>
      <ol>${buildSteps.map(([title, text]) => `<li><strong>${title}.</strong> ${text}</li>`).join('')}</ol>
    </section>
    <section class="sc-block">
      <h3>Every session</h3>
      <p>Still room. Spray the inside with 70% alcohol and wipe the roof and floor. Load everything, then wait 10–15 minutes. Spray gloves and forearms, arms in slowly under the flaps, small moves in the middle. Never spray toward an open culture, and no flame.</p>
    </section>
    <div class="card-actions">
      <button class="button" type="button" data-print-card="sab">Print this card</button>
      <a class="button secondary" href="#still-air-box">The still-air box guide</a>
      <a class="chip" href="#purchase">Shopping list</a>
    </div>
    ${sourcesLine('sabStudy', 'sabBuild')}
  </article>`;
}
