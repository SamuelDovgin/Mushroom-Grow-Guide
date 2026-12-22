import { R } from './route.js';
import { countWords, inches } from './bucket-holes.js';
const S = R.bucketPlan, G = R.grainJar;

// Illustrations for the plan page: 64 × 64 icons and phone-width diagrams. Colors come from
// the --sg-* tokens in style.css. Numbers in the diagrams are printed from route.js.
/* ---------- Small illustrations (64 × 64) ---------- */
const icon = (label, body) => `<svg class="sg-icon" viewBox="0 0 64 64" role="img" aria-label="${label}"><g class="sg-i">${body}</g></svg>`;
const tube = '<path d="M24 18h16v34a8 8 0 0 1-16 0z"/><rect class="sg-f-accent" x="21" y="8" width="22" height="10" rx="2"/>';
// The shapes the icons below are drawn from, most of them shared with the grow planner's pictures (planner-art.js),
// so a jar, a plate, a vial or the fridge looks the same on both pages: path data, or whole drawings to go inside an
// sg-i group.
export const parts = {
  jar: 'M18 20h28v32a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z',
  jarLid: '<rect class="sg-f-accent" x="16" y="12" width="32" height="8" rx="2"/><circle class="sg-f-surface" cx="32" cy="16" r="2" stroke-width="1.5"/>',
  grainFill: 'M19 27h26v25a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z',
  kernels: '<g class="sg-dots"><circle cx="24" cy="33" r="1.8"/><circle cx="32" cy="31" r="1.8"/><circle cx="40" cy="34" r="1.8"/><circle cx="27" cy="41" r="1.8"/><circle cx="36" cy="43" r="1.8"/><circle cx="24" cy="49" r="1.8"/><circle cx="32" cy="50" r="1.8"/><circle cx="40" cy="49" r="1.8"/></g>',
  plate: '<circle class="sg-f-surface" cx="32" cy="32" r="26"/><circle class="sg-f-agar" cx="32" cy="32" r="21" stroke="none"/>',
  wedge: 'M41 27l6 3-1 6-6-1z',
  caps: ['M40 35c6-6 14-6 18-1-6-1-11 1-14 5z', 'M40 38c7-1 13 2 15 7-5-3-10-4-14-3z'],
  pot: '<path class="sg-f-surface" d="M14 27h36v23a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z"/><rect class="sg-f-accent" x="12" y="21" width="40" height="6" rx="2"/><path d="M26 15c0-3 3-3 3-6M35 15c0-3 3-3 3-6"/><rect x="26" y="36" width="12" height="8" rx="1.5"/>',
  vial: `<path class="sg-f-water" d="M25 27h14v25a7 7 0 0 1-14 0z" stroke="none"/>${tube}<rect class="sg-f-myc" x="28" y="36" width="5" height="5" stroke-width="1.5"/><rect class="sg-f-myc" x="31" y="45" width="5" height="5" stroke-width="1.5"/>`,
  slant: `<path class="sg-f-agar" d="M25 44l14-14v22a7 7 0 0 1-14 0z" stroke="none"/><path class="sg-myc-line" d="M28 43l9-9"/>${tube}`,
  mushrooms: '<path class="sg-f-myc" d="M10 38c6-14 22-19 34-14-9 3-16 9-20 17z"/><path class="sg-f-myc" d="M20 46c8-12 24-15 34-8-9 1-16 6-19 13z"/><path d="M21 42l7 13M33 50l3 7"/>',
  fridge: '<rect class="sg-f-surface" x="16" y="5" width="32" height="54" rx="4"/><path d="M16 24h32M42 11v7M42 30v9"/><rect class="sg-f-water" x="21" y="36" width="5" height="14" rx="2" stroke-width="1.5"/><rect class="sg-f-water" x="29" y="36" width="5" height="14" rx="2" stroke-width="1.5"/>'
};
const P = parts;
export const icons = {
  box: icon('Still-air box: a clear tote with two arm holes', '<path class="sg-f-surface" d="M8 22h48v28a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><rect class="sg-f-accent" x="6" y="17" width="52" height="5" rx="1.5"/><circle class="sg-f-bg" cx="22" cy="40" r="6.5"/><circle class="sg-f-bg" cx="42" cy="40" r="6.5"/>'),
  pot: icon('Instant Pot', P.pot),
  syringe: icon('Liquid culture syringe', '<path class="sg-f-water" d="M17 28h17v8H17z" stroke="none"/><rect x="14" y="25" width="30" height="14" rx="2"/><path d="M44 32h14M8 32h6M8 25v14M22 25v5M28 25v5M34 25v5"/>'),
  plate: icon('Agar plate with white mycelium growing outward', `${P.plate}<circle class="sg-f-myc sg-fuzz" cx="30" cy="31" r="12"/>`),
  wedge: icon('Agar plate with a wedge cut from the growing edge', `${P.plate}<circle class="sg-f-myc sg-fuzz" cx="29" cy="32" r="14"/><path class="sg-f-myc" d="${P.wedge}" stroke-width="1.8"/>`),
  vial: icon('Water vial with agar plugs in sterile water', P.vial),
  slant: icon('Agar slant tube', P.slant),
  jar: icon('Liquid culture jar with an injection port', `<rect class="sg-f-water" x="19" y="30" width="26" height="23" rx="3" stroke="none"/><circle class="sg-f-myc" cx="28" cy="42" r="4" stroke="none"/><circle class="sg-f-myc" cx="37" cy="46" r="3" stroke="none"/><path d="${P.jar}"/>${P.jarLid}`),
  grain: icon('Grain jar fully grown through with white mycelium', `<path class="sg-f-myc" d="${P.grainFill}" stroke="none"/>${P.kernels}<path d="${P.jar}"/>${P.jarLid}`),
  bucket: icon('Bucket with holes and mushrooms growing out', `<path class="sg-f-surface" d="M14 19h34l-4 37H18z"/><rect class="sg-f-accent" x="12" y="14" width="38" height="5" rx="1.5"/><circle cx="22" cy="29" r="1.6"/><circle cx="31" cy="29" r="1.6"/><circle cx="22" cy="42" r="1.6"/><circle cx="31" cy="42" r="1.6"/>${P.caps.map(d => `<path class="sg-f-myc" d="${d}" stroke-width="1.8"/>`).join('')}`),
  mushrooms: icon('A cluster of oyster mushrooms', P.mushrooms),
  chamber: icon('Fruiting chamber: a clear cover over two shelves of buckets, with fog piped in at the top', '<rect class="sg-f-surface" x="8" y="9" width="48" height="49" rx="4"/><path d="M8 34h48"/><path class="sg-f-bg" d="M14 19h13l-2 15H16z"/><circle cx="18" cy="25" r="1.3"/><circle cx="23" cy="28" r="1.3"/><path class="sg-f-myc" d="M27 23c4-4 9-4 12-1-4 0-7 1-10 4z" stroke-width="1.8"/><path class="sg-f-bg" d="M36 43h13l-2 15H38z"/><path class="sg-f-myc" d="M36 47c-4-4-9-4-12-1 4 0 7 1 10 4z" stroke-width="1.8"/><path class="sg-f-water" d="M41 18a4 4 0 0 1 7-1 3 3 0 0 1 1 6h-8a2.6 2.6 0 0 1 0-5z" stroke-width="1.8"/><path d="M45 9V3"/>'),
  vault: icon('Fridge holding the vault of vials', P.fridge),
  planner: icon('Planner board with a dish and a jar on it, each over its dates', '<rect class="sg-f-surface" x="6" y="9" width="52" height="46" rx="5"/><path d="M6 19h52M32 19v36"/><circle class="sg-f-agar" cx="19" cy="31" r="7.5"/><circle class="sg-f-myc" cx="19" cy="31" r="3.2" stroke-width="1.6"/><path class="sg-f-water" d="M39.5 28h11v9a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2z"/><rect class="sg-f-accent" x="38" y="23.5" width="14" height="4.5" rx="1.2"/><path d="M12 45h14M12 50h8M38 45h14M38 50h10" stroke-width="1.8"/>'),
  energy: icon('A sawdust block beside three stacked bars of energy', '<rect class="sg-f-agar" x="7" y="16" width="27" height="40" rx="3"/><g class="sg-dots"><circle cx="13" cy="24" r="1.6"/><circle cx="22" cy="28" r="1.6"/><circle cx="28" cy="22" r="1.6"/><circle cx="15" cy="37" r="1.6"/><circle cx="27" cy="40" r="1.6"/><circle cx="13" cy="49" r="1.6"/><circle cx="23" cy="50" r="1.6"/></g><rect class="sg-f-accent" x="40" y="18" width="18" height="9" rx="2"/><rect class="sg-f-soft" x="40" y="32" width="14" height="9" rx="2"/><rect class="sg-f-surface" x="40" y="46" width="10" height="9" rx="2"/>')
};

/* ---------- Diagrams (sized for phone width) ---------- */
const arrowDefs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="sg-arrowhead" d="M0 0L10 5L0 10z"/></marker></defs>`;
const figure = (svg, caption, extra = '') => `<figure class="sg-figure${extra}">${svg}<figcaption>${caption}</figcaption></figure>`;

export const plateToVault = figure(`<svg viewBox="0 0 420 200" role="img" aria-label="Cut ${R.bank.plugs} small squares from the growing edge of a clean plate, drop them into a ${R.bank.vialMl} mL vial of sterile water, and make ${R.bank.vials} vials plus ${R.bank.slants} slants for the fridge vault.">
  ${arrowDefs('sgd-a1')}
  <text class="sg-t sg-t-b" x="66" y="26" text-anchor="middle">Clean plate</text>
  <circle class="sg-ink sg-f-surface" cx="66" cy="104" r="50"/>
  <circle class="sg-f-agar" cx="66" cy="104" r="44"/>
  <circle class="sg-f-myc sg-fuzz" cx="60" cy="104" r="30"/>
  <g class="sg-ink sg-thin"><rect class="sg-f-myc" x="82" y="87" width="8" height="8"/><rect class="sg-f-myc" x="85" y="99" width="8" height="8"/><rect class="sg-f-myc" x="82" y="111" width="8" height="8"/></g>
  <line class="sg-ink" x1="124" y1="104" x2="206" y2="104" marker-end="url(#sgd-a1)"/>
  <text class="sg-t" x="165" y="88" text-anchor="middle">${R.bank.plugs} squares</text>
  <text class="sg-t" x="165" y="125" text-anchor="middle">from the edge</text>
  <path class="sg-f-water" d="M223 96h24v46a12 12 0 0 1-24 0z"/>
  <path class="sg-ink" d="M222 72h26v70a13 13 0 0 1-26 0z"/>
  <rect class="sg-ink sg-f-accent" x="219" y="58" width="32" height="14" rx="3"/>
  <g class="sg-ink sg-thin"><rect class="sg-f-myc" x="228" y="110" width="7" height="7"/><rect class="sg-f-myc" x="236" y="124" width="7" height="7"/><rect class="sg-f-myc" x="229" y="137" width="7" height="7"/></g>
  <text class="sg-t sg-t-b" x="235" y="26" text-anchor="middle">Water vial</text>
  <text class="sg-t" x="235" y="182" text-anchor="middle">${R.bank.vialMl} mL, sterile</text>
  <text class="sg-t" x="235" y="197" text-anchor="middle">distilled water</text>
  <line class="sg-ink" x1="262" y1="104" x2="316" y2="104" marker-end="url(#sgd-a1)"/>
  <text class="sg-t" x="289" y="94" text-anchor="middle">× ${R.bank.vials}</text>
  <rect class="sg-ink sg-f-soft" x="324" y="56" width="88" height="100" rx="10"/>
  ${[0, 1, 2].map(row => [0, 1, 2, 3].map(col => `<rect class="sg-ink sg-thin sg-f-water" x="${336 + col * 18}" y="${68 + row * 28}" width="9" height="20" rx="3"/>`).join('')).join('')}
  <text class="sg-t sg-t-b" x="368" y="26" text-anchor="middle">Fridge vault</text>
  <text class="sg-t" x="368" y="182" text-anchor="middle">plus ${R.bank.slants} slants</text>
</svg>`, 'Cutting the vault. Every vial is a separate backup, and all of them come from the same clean plate on the same day.');

const ladderRows = [
  ['Vault · water vials', `One vial per restart`, 'sg-f-water'],
  ['Plate', 'Proves the vial is clean', 'sg-f-agar'],
  ['Jar A · parent jar', `New every ${R.working.jarAMonths} months`, 'sg-f-soft'],
  ['Jar B · working jar', `New every ${R.working.jarBMonths} months`, 'sg-f-soft'],
  ['Grain jars → bucket', `About every ${R.timing.nextBucketWeeks} weeks`, 'sg-f-surface']
];
const ladderSteps = ['a plug', 'a wedge', 'a few mL', `${R.syringeDay.grainMl} mL`];
export const ladder = figure(`<svg viewBox="0 0 420 330" role="img" aria-label="The refresh ladder: one vault vial goes onto a plate, the plate starts Jar A every ${R.working.jarAMonths} months, Jar A starts Jar B every ${R.working.jarBMonths} months, and Jar B inoculates grain jars about every ${R.timing.nextBucketWeeks} weeks. Arrows only point down.">
  ${arrowDefs('sgd-a2')}
  ${ladderRows.map(([name, when, fill], i) => {
    const y = 10 + i * 66;
    return `<rect class="sg-ink ${fill}" x="10" y="${y}" width="178" height="42" rx="8"/>
    <text class="sg-t sg-t-b" x="24" y="${y + 26}">${name}</text>
    <text class="sg-t" x="206" y="${y + 26}">${when}</text>`;
  }).join('')}
  ${ladderSteps.map((label, i) => {
    const y = 52 + i * 66;
    return `<line class="sg-ink" x1="60" y1="${y + 2}" x2="60" y2="${y + 22}" marker-end="url(#sgd-a2)"/><text class="sg-t sg-t-m" x="72" y="${y + 17}">${label}</text>`;
  }).join('')}
</svg>`, 'The refresh ladder. Each level only ever starts the one below it, so every grow stays the same few copies from the original.');

const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const yearRows = [
  ['Grain + bucket', 'about monthly', months.map((_, i) => i), 'sg-f-accent'],
  ['New Jar B', `every ${R.working.jarBMonths} months`, [1, 3, 5, 7, 9, 11], 'sg-f-soft'],
  ['New Jar A', 'from a vault vial', [2, 5, 8, 11], 'sg-f-agar'],
  ['Spot check', 'one vial + new slants', [11], 'sg-f-warn']
];
export const year = figure(`<svg viewBox="0 0 420 196" role="img" aria-label="An example year: grain jars and a bucket about every month, a new Jar B every two months, a new Jar A from a vault vial four times, and one extra vial checked with fresh slants once.">
  ${months.map((m, i) => `<text class="sg-t sg-t-m" x="${161 + i * 21.5}" y="18" text-anchor="middle">${m}</text>`).join('')}
  ${months.map((_, i) => `<line class="sg-grid" x1="${150.5 + i * 21.5}" y1="28" x2="${150.5 + i * 21.5}" y2="186"/>`).join('')}
  <line class="sg-grid" x1="408.5" y1="28" x2="408.5" y2="186"/>
  ${yearRows.map(([name, note, marks, fill], r) => {
    const y = 48 + r * 40;
    return `<text class="sg-t sg-t-b" x="4" y="${y}">${name}</text><text class="sg-t sg-t-m" x="4" y="${y + 15}">${note}</text>
    ${marks.map(i => `<circle class="sg-ink sg-thin ${fill}" cx="${161 + i * 21.5}" cy="${y + 4}" r="7"/>`).join('')}`;
  }).join('')}
</svg>`, 'An example year. Production runs every month, the working jars turn over a few times, and the vault gives up about five vials.');

const yT = t => (350 - (t - 30) * (320 / 220)).toFixed(1);
const heatMarks = [
  [250, 250, `Canner at 15 psi, ${G.cannerMinutes} min`, 'sterilizes the grain jars', 'sg-f-warn', 34],
  [239, 244, `Instant Pot on High, ${R.pot.minutes} min`, 'sterilizes agar, broth and vials', 'sg-f-warn', 76],
  [212, 212, 'Water just off the boil', 'poured over the pellets', 'sg-f-warn', 116],
  [140, 160, 'Heat hold: pellets or straw', `${S.holdF} °F for about ${S.holdHours} hours`, 'sg-f-agar', 170],
  [65, 75, 'Grain and buckets colonize', `grain ${R.grain.colonizeF} °F, buckets ${S.colonizeF} °F`, 'sg-f-soft', 262],
  [62, 66, 'Both species fruit', `${S.fruitF} °F to start`, 'sg-f-water', 300],
  [41, 41, 'Fridge: the vault', 'water vials and slants', 'sg-f-water', 342]
];
export const heat = figure(`<svg viewBox="0 0 420 380" role="img" aria-label="Every temperature in the process, from the fridge vault at about 41 degrees Fahrenheit, through fruiting at ${S.fruitF} and colonizing at 65 to 75, a ${S.holdF} degree heat hold for pellets or straw and water just off the boil, up to 239 to 244 degrees inside the Instant Pot and 250 in the canner at 15 psi.">
  ${[50, 100, 150, 200, 250].map(t => `<line class="sg-grid" x1="44" y1="${yT(t)}" x2="58" y2="${yT(t)}"/><text class="sg-t sg-t-m" x="40" y="${(+yT(t) + 4).toFixed(1)}" text-anchor="end">${t}°F</text>`).join('')}
  <rect class="sg-ink sg-f-surface" x="58" y="24" width="20" height="330" rx="10"/>
  ${heatMarks.map(([lo, hi, , , fill]) => lo === hi
    ? `<rect class="${fill}" x="59" y="${(+yT(lo) - 2).toFixed(1)}" width="18" height="4"/>`
    : `<rect class="${fill}" x="59" y="${yT(hi)}" width="18" height="${(+yT(lo) - +yT(hi)).toFixed(1)}"/>`).join('')}
  <circle class="sg-ink sg-f-warn" cx="68" cy="360" r="14"/>
  ${heatMarks.map(([lo, hi, title, note, , labelY]) => {
    const mid = ((+yT(lo) + +yT(hi)) / 2).toFixed(1);
    return `<path class="sg-ink sg-thin" d="M80 ${mid}H92L100 ${labelY - 4}H106"/>
    <text class="sg-t sg-t-b" x="110" y="${labelY}">${title}</text><text class="sg-t sg-t-m" x="110" y="${labelY + 15}">${note}</text>`;
  }).join('')}
</svg>`, 'Every temperature in the process. Sterilizing agar and grain needs pressure; pasteurizing the mushrooms’ food needs only a measured hot hold.');

const fan = (x, y, s = 1) => `<g class="sg-ink sg-thin" transform="translate(${x} ${y}) scale(${s})"><path class="sg-f-myc" d="M0 0C8-14 28-15 34-3 22-7 12-3 0 0Z"/><path class="sg-f-myc" d="M0 2C10-6 30-2 36 8 24 4 12 6 0 2Z"/><path class="sg-f-myc" d="M0 4C8 4 24 11 28 22 18 14 8 10 0 4Z"/></g>`;
const bucketBody = 'M70 82H230L218 286H82Z';
export const bucket = figure(`<svg viewBox="0 0 420 330" role="img" aria-label="Cutaway of a fruiting bucket: a lidded ${S.gallons}-gallon bucket packed with hardwood and grain spawn, ${R.parent.name.toLowerCase()}’s ${S.oyster.holeIn}-inch side holes in two staggered rows with clusters growing out, a loose clear bag draped over it, and optional drain holes over a tray. ${R.second.name} buckets get ${S.lion.holes} larger holes instead.">
  <defs><clipPath id="sgd-clip"><path d="${bucketBody}"/></clipPath></defs>
  <path class="sg-dash" d="M58 300C52 220 50 120 60 64C80 30 220 30 240 64C252 120 250 220 244 300"/>
  <path class="sg-ink sg-f-surface" d="${bucketBody}"/>
  <g clip-path="url(#sgd-clip)">
    <rect class="sg-f-agar" x="70" y="82" width="80" height="204"/>
    ${[100, 136, 172, 208, 244, 276].map(y => [78, 88, 98, 108, 118, 128, 138].map(x => `<circle class="sg-f-myc" cx="${x}" cy="${y}" r="2.6"/>`).join('')).join('')}
  </g>
  <line class="sg-dash" x1="150" y1="82" x2="150" y2="286"/>
  <path class="sg-ink" d="${bucketBody}"/>
  <rect class="sg-ink sg-f-accent" x="64" y="70" width="172" height="12" rx="3"/>
  ${[[172, 150], [208, 150], [190, 214]].map(([x, y]) => `<circle class="sg-ink sg-thin sg-f-bg" cx="${x}" cy="${y}" r="5"/>`).join('')}
  ${fan(208, 150)}${fan(190, 214, 0.85)}
  <rect class="sg-ink sg-f-soft" x="60" y="296" width="180" height="10" rx="3"/>
  <path class="sg-ink sg-thin" d="M120 288v4M150 288v5M180 288v4"/>
  <g class="sg-ink sg-thin">
    <path d="M240 54L262 49"/><path d="M236 76L262 84"/><path d="M176 146L262 114"/><path d="M244 150L262 166"/><path d="M196 300L262 292"/>
  </g>
  <text class="sg-t sg-t-b" x="266" y="48">Loose clear bag</text><text class="sg-t sg-t-m" x="266" y="63">a few slits, no tape</text>
  <text class="sg-t sg-t-b" x="266" y="88">Lid on</text>
  <text class="sg-t sg-t-b" x="266" y="118">${R.parent.name}: ${S.oyster.holes} holes</text><text class="sg-t sg-t-m" x="266" y="133">${S.oyster.holeIn} inch, staggered rows</text>
  <text class="sg-t sg-t-b" x="266" y="170">Mushrooms grow</text><text class="sg-t sg-t-b" x="266" y="185">out of the holes</text>
  <text class="sg-t sg-t-b" x="266" y="222">${R.second.name}: ${S.lion.holes} holes</text><text class="sg-t sg-t-m" x="266" y="237">${S.lion.holeIn} inch, halfway up</text>
  <text class="sg-t sg-t-b" x="266" y="296">Optional drains</text><text class="sg-t sg-t-m" x="266" y="311">and a tray</text>
  <text class="sg-t sg-t-m" x="110" y="326" text-anchor="middle">Hardwood and grain spawn, mixed</text>
</svg>`, `The fruiting bucket, ${S.gallons} gallons. Everything lives inside one closed bucket, and the mushrooms come out through the side holes, where they get plenty of air.`);

/* ---------- Where to drill: each species' pail wall unrolled flat, to scale ---------- */
// 12 px to the inch. Heights are measured up from the base; positions along the wall from an arbitrary seam. The dashed
// line is the middle of the depth the batch should pack to (R.bucketPlan.wall.fillIn, an estimate), the shaded band
// the bottom that stays clear.
const W = { s: 12, x0: 46, top: 34 }, roundIn = inches(S.wall.roundIn), tallIn = inches(S.wall.tallIn), clearIn = inches(S.wall.keepClearIn);
const wx = d => +(W.x0 + d * W.s).toFixed(1);
const wy = h => +(W.top + (tallIn - h) * W.s).toFixed(1);
const idsOf = letter => S.buckets.filter(id => id.startsWith(letter)).join(', ');
// holes: [inches along the wall, inches up, diameter as printed]; heights: the row heights to label; span: the two holes
// whose spacing the dimension under the wall shows, and its label.
function wallPanel({ title, label, caption, holes, heights, span: [from, to, spanText] }) {
  const x1 = wx(roundIn), base = wy(0), fill = wy(inches(S.wall.fillIn)), width = x1 - W.x0;
  const tick = x => `<line class="sg-ink sg-thin" x1="${x}" x2="${x}" y1="${base + 4}" y2="${base + 16}"/>`;
  return figure(`<svg viewBox="0 0 420 196" role="img" aria-label="${label}">
  <text class="sg-t" x="4" y="18">${title}</text>
  <rect class="sg-f-surface" x="${W.x0}" y="${W.top}" width="${width}" height="${base - W.top}"/>
  <rect class="sg-f-agar" x="${W.x0}" y="${fill}" width="${width}" height="${base - fill}"/>
  <rect class="sg-f-soft" x="${W.x0}" y="${wy(clearIn)}" width="${width}" height="${base - wy(clearIn)}"/>
  <line class="sg-dash" x1="${W.x0}" x2="${x1}" y1="${fill}" y2="${fill}"/>
  <rect class="sg-ink" x="${W.x0}" y="${W.top}" width="${width}" height="${base - W.top}"/>
  <text class="sg-t sg-t-m" x="${W.x0 + 6}" y="${fill - 7}">Fill line, about ${S.wall.fillLowIn}–${S.wall.fillHighIn} in: no holes above it</text>
  <text class="sg-t" x="${wx(roundIn / 2)}" y="${wy(clearIn / 2) + 4}" text-anchor="middle">Bottom ${S.wall.keepClearIn} in: no holes</text>
  <text class="sg-t sg-t-m" x="${x1 + 6}" y="${W.top + 4}">Rim</text><text class="sg-t sg-t-m" x="${x1 + 6}" y="${base + 4}">Base</text>
  ${heights.map(h => `<line class="sg-ink sg-thin" x1="${W.x0 - 6}" x2="${W.x0}" y1="${wy(inches(h))}" y2="${wy(inches(h))}"/><text class="sg-t" x="${W.x0 - 9}" y="${wy(inches(h)) + 4}" text-anchor="end">${h} in</text>`).join('')}
  ${holes.map(([d, h, size]) => `<circle class="sg-ink sg-thin sg-f-bg" cx="${wx(d)}" cy="${wy(h)}" r="${(inches(size) * W.s / 2).toFixed(1)}"/>`).join('')}
  ${tick(wx(from))}${tick(wx(to))}<line class="sg-ink sg-thin" x1="${wx(from)}" x2="${wx(to)}" y1="${base + 10}" y2="${base + 10}"/>
  <text class="sg-t" x="${wx((from + to) / 2)}" y="${base + 31}" text-anchor="middle">${spanText}</text>
  <text class="sg-t sg-t-m" x="${wx(roundIn / 2)}" y="${base + 50}" text-anchor="middle">About ${S.wall.roundIn} in around and ${S.wall.tallIn} in tall, unrolled flat</text>
</svg>`, caption);
}
// Oyster: two rows a quarter-turn apart within the row, the upper row shifted half a space. Lion's mane: two holes half a
// turn apart. Every position is worked out from the route values, so the drawing follows any change there.
const O = S.oyster, L = S.lion, step = roundIn / O.perRow;
const oysterHoles = O.rowsIn.flatMap((h, row) => Array.from({ length: O.perRow }, (_, i) => [step * (i + 0.25 + row / 2), inches(h), O.holeIn]));
const lionHoles = Array.from({ length: Number(L.holes) }, (_, i) => [roundIn * (i + 0.5) / Number(L.holes), inches(L.atIn), L.holeIn]);
export const holeLayout = wallPanel({
  title: `<tspan class="sg-t-b">${R.parent.name}</tspan> · ${idsOf('O')} · ${O.holes} holes of ${O.holeIn} inch (${O.holeMm} mm)`,
  label: `${R.parent.name} pail wall, unrolled flat and drawn to scale: about ${S.wall.roundIn} inches around and ${S.wall.tallIn} inches tall. ${O.holes} holes of ${O.holeIn} inch in ${countWords(O.rows)} staggered rows of ${countWords(O.perRow)}, at ${O.rowsIn[0]} and ${O.rowsIn[1]} inches above the base. Holes in a row sit about ${O.apartIn} inches apart, and the upper row is shifted half a space. The dashed fill line, ${S.wall.fillLowIn} to ${S.wall.fillHighIn} inches up, is where the batch should sit. Nothing in the bottom ${S.wall.keepClearIn} inches or above the fill line.`,
  caption: `${R.parent.name}: lower row at ${O.rowsIn[0]} inches, upper row at ${O.rowsIn[1]}, shifted half a space. The dashed line is where your batch should sit, ${S.wall.fillLowIn} to ${S.wall.fillHighIn} inches deep; mark the real line after the first pack.`,
  holes: oysterHoles, heights: O.rowsIn, span: [oysterHoles[0][0], oysterHoles[1][0], `about ${O.apartIn} in`]
}) + wallPanel({
  title: `<tspan class="sg-t-b">${R.second.name}</tspan> · ${idsOf('L')} · ${L.holes} holes of ${L.holeIn} inch (${L.holeMm} mm)`,
  label: `${R.second.name} pail wall, at the same scale: ${L.holes} holes of ${L.holeIn} inch on opposite sides, half a turn apart, about ${L.atIn} inches above the base, level with the oyster top row. Nothing in the bottom ${S.wall.keepClearIn} inches or above the dashed fill line.`,
  caption: `${R.second.name}: ${countWords(L.holes)} ${L.holeIn}-inch holes on opposite sides, about ${L.atIn} inches up, level with the oyster top row. Pack firm behind each one.`,
  holes: lionHoles, heights: [L.atIn], span: [lionHoles[0][0], lionHoles.at(-1)[0], 'half a turn apart']
});

const weekX = w => (96 + w * (312 / 14)).toFixed(1);
const ganttRows = [['Bucket 1', 0], ['Bucket 2', 4], ['Bucket 3', 8]];
const bar = (from, to, y, fill) => `<rect class="sg-ink sg-thin ${fill}" x="${weekX(from)}" y="${y}" width="${(+weekX(Math.min(to, 14)) - +weekX(from)).toFixed(1)}" height="22" rx="4"/>`;
export const gantt = figure(`<svg viewBox="0 0 420 206" role="img" aria-label="Rolling harvests: each bucket takes about 3 weeks of grain, 2 and a half weeks of colonizing and 4 weeks of picking. Starting new grain jars every 4 weeks makes the picking windows run back to back.">
  <rect class="sg-ink sg-thin sg-f-soft" x="96" y="6" width="14" height="12" rx="3"/><text class="sg-t" x="114" y="16">Grain jars</text>
  <rect class="sg-ink sg-thin sg-f-agar" x="196" y="6" width="14" height="12" rx="3"/><text class="sg-t" x="214" y="16">Colonizing</text>
  <rect class="sg-ink sg-thin sg-f-accent" x="300" y="6" width="14" height="12" rx="3"/><text class="sg-t" x="318" y="16">Picking</text>
  ${[0, 2, 4, 6, 8, 10, 12, 14].map(w => `<line class="sg-grid" x1="${weekX(w)}" y1="34" x2="${weekX(w)}" y2="176"/><text class="sg-t sg-t-m" x="${weekX(w)}" y="194" text-anchor="middle">${w}</text>`).join('')}
  <text class="sg-t sg-t-m" x="4" y="194">Week</text>
  ${ganttRows.map(([name, start], i) => {
    const y = 44 + i * 44;
    return `<text class="sg-t sg-t-b" x="4" y="${y + 16}">${name}</text>${bar(start, start + 3, y, 'sg-f-soft')}${bar(start + 3, start + 5.5, y, 'sg-f-agar')}${start + 5.5 < 14 ? bar(start + 5.5, start + 9.5, y, 'sg-f-accent') : ''}`;
  }).join('')}
</svg>`, 'Rolling harvests. New grain jars about every four weeks mean one bucket starts producing as the last one winds down.');
