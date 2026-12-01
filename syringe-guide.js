import { usd } from './journal.js';
import { purchaseCatalog } from './purchase-catalog.js';
import { link } from './tools.js';
import { starterKitTotal } from './starter-lab.js';
import { growKitRows } from './grow-methods.js';

// A casual, picture-first walkthrough of the whole plan, from one syringe to a fridge vault,
// a working culture line and buckets of mushrooms. Rendered inside the site and exported as a
// standalone page, so every color comes from --sg-* tokens the host stylesheet defines.

const catalog = new Map(purchaseCatalog.flatMap(([, items]) => items).map(item => [item[0], item]));
const price = id => catalog.has(id) ? usd(catalog.get(id)[3] / 100) : '';

/* ---------- Small illustrations (64 × 64) ---------- */
const icon = (label, body) => `<svg class="sg-icon" viewBox="0 0 64 64" role="img" aria-label="${label}"><g class="sg-i">${body}</g></svg>`;
const tube = '<path d="M24 18h16v34a8 8 0 0 1-16 0z"/><rect class="sg-f-accent" x="21" y="8" width="22" height="10" rx="2"/>';
const icons = {
  box: icon('Still-air box: a clear tote with two arm holes', '<path class="sg-f-surface" d="M8 22h48v28a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><rect class="sg-f-accent" x="6" y="17" width="52" height="5" rx="1.5"/><circle class="sg-f-bg" cx="22" cy="40" r="6.5"/><circle class="sg-f-bg" cx="42" cy="40" r="6.5"/>'),
  pot: icon('Instant Pot', '<path class="sg-f-surface" d="M14 27h36v23a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z"/><rect class="sg-f-accent" x="12" y="21" width="40" height="6" rx="2"/><path d="M26 15c0-3 3-3 3-6M35 15c0-3 3-3 3-6"/><rect x="26" y="36" width="12" height="8" rx="1.5"/>'),
  syringe: icon('Liquid culture syringe', '<path class="sg-f-water" d="M17 28h17v8H17z" stroke="none"/><rect x="14" y="25" width="30" height="14" rx="2"/><path d="M44 32h14M8 32h6M8 25v14M22 25v5M28 25v5M34 25v5"/>'),
  plate: icon('Agar plate with white mycelium growing outward', '<circle class="sg-f-surface" cx="32" cy="32" r="26"/><circle class="sg-f-agar" cx="32" cy="32" r="21" stroke="none"/><circle class="sg-f-myc sg-fuzz" cx="30" cy="31" r="12"/>'),
  wedge: icon('Agar plate with a wedge cut from the growing edge', '<circle class="sg-f-surface" cx="32" cy="32" r="26"/><circle class="sg-f-agar" cx="32" cy="32" r="21" stroke="none"/><circle class="sg-f-myc sg-fuzz" cx="29" cy="32" r="14"/><path class="sg-f-myc" d="M41 27l6 3-1 6-6-1z" stroke-width="1.8"/>'),
  vial: icon('Water vial with agar plugs in sterile water', `<path class="sg-f-water" d="M25 27h14v25a7 7 0 0 1-14 0z" stroke="none"/>${tube}<rect class="sg-f-myc" x="28" y="36" width="5" height="5" stroke-width="1.5"/><rect class="sg-f-myc" x="31" y="45" width="5" height="5" stroke-width="1.5"/>`),
  slant: icon('Agar slant tube', `<path class="sg-f-agar" d="M25 44l14-14v22a7 7 0 0 1-14 0z" stroke="none"/><path class="sg-myc-line" d="M28 43l9-9"/>${tube}`),
  jar: icon('Liquid culture jar with an injection port', '<rect class="sg-f-water" x="19" y="30" width="26" height="23" rx="3" stroke="none"/><circle class="sg-f-myc" cx="28" cy="42" r="4" stroke="none"/><circle class="sg-f-myc" cx="37" cy="46" r="3" stroke="none"/><path d="M18 20h28v32a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z"/><rect class="sg-f-accent" x="16" y="12" width="32" height="8" rx="2"/><circle class="sg-f-surface" cx="32" cy="16" r="2" stroke-width="1.5"/>'),
  grain: icon('Grain bag fully grown through with white mycelium', '<path class="sg-f-myc" d="M16 24h32l-2 30a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z"/><path d="M17 24l4-15h22l4 15"/><rect class="sg-f-surface" x="27" y="13" width="10" height="7" stroke-width="1.5"/><g class="sg-dots"><circle cx="25" cy="33" r="1.8"/><circle cx="33" cy="31" r="1.8"/><circle cx="40" cy="36" r="1.8"/><circle cx="27" cy="43" r="1.8"/><circle cx="36" cy="46" r="1.8"/><circle cx="30" cy="52" r="1.8"/></g>'),
  bucket: icon('Bucket with holes and mushrooms growing out', '<path class="sg-f-surface" d="M14 19h34l-4 37H18z"/><rect class="sg-f-accent" x="12" y="14" width="38" height="5" rx="1.5"/><circle cx="22" cy="29" r="1.6"/><circle cx="31" cy="29" r="1.6"/><circle cx="22" cy="42" r="1.6"/><circle cx="31" cy="42" r="1.6"/><path class="sg-f-myc" d="M40 35c6-6 14-6 18-1-6-1-11 1-14 5z" stroke-width="1.8"/><path class="sg-f-myc" d="M40 38c7-1 13 2 15 7-5-3-10-4-14-3z" stroke-width="1.8"/>'),
  mushrooms: icon('A cluster of oyster mushrooms', '<path class="sg-f-myc" d="M10 38c6-14 22-19 34-14-9 3-16 9-20 17z"/><path class="sg-f-myc" d="M20 46c8-12 24-15 34-8-9 1-16 6-19 13z"/><path d="M21 42l7 13M33 50l3 7"/>'),
  vault: icon('Fridge holding the vault of vials', '<rect class="sg-f-surface" x="16" y="5" width="32" height="54" rx="4"/><path d="M16 24h32M42 11v7M42 30v9"/><rect class="sg-f-water" x="21" y="36" width="5" height="14" rx="2" stroke-width="1.5"/><rect class="sg-f-water" x="29" y="36" width="5" height="14" rx="2" stroke-width="1.5"/>')
};

/* ---------- Diagrams (sized for phone width) ---------- */
const arrowDefs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="sg-arrowhead" d="M0 0L10 5L0 10z"/></marker></defs>`;
const figure = (svg, caption, extra = '') => `<figure class="sg-figure${extra}">${svg}<figcaption>${caption}</figcaption></figure>`;

const plateToVault = figure(`<svg viewBox="0 0 420 200" role="img" aria-label="Cut three or four small squares from the growing edge of a clean plate, drop them into a 2 mL vial of sterile water, and make 10 to 15 vials plus 3 slants for the fridge vault.">
  ${arrowDefs('sgd-a1')}
  <text class="sg-t sg-t-b" x="66" y="26" text-anchor="middle">Clean plate</text>
  <circle class="sg-ink sg-f-surface" cx="66" cy="104" r="50"/>
  <circle class="sg-f-agar" cx="66" cy="104" r="44"/>
  <circle class="sg-f-myc sg-fuzz" cx="60" cy="104" r="30"/>
  <g class="sg-ink sg-thin"><rect class="sg-f-myc" x="82" y="87" width="8" height="8"/><rect class="sg-f-myc" x="85" y="99" width="8" height="8"/><rect class="sg-f-myc" x="82" y="111" width="8" height="8"/></g>
  <line class="sg-ink" x1="124" y1="104" x2="206" y2="104" marker-end="url(#sgd-a1)"/>
  <text class="sg-t" x="165" y="88" text-anchor="middle">3–4 squares</text>
  <text class="sg-t" x="165" y="125" text-anchor="middle">from the edge</text>
  <path class="sg-f-water" d="M223 96h24v46a12 12 0 0 1-24 0z"/>
  <path class="sg-ink" d="M222 72h26v70a13 13 0 0 1-26 0z"/>
  <rect class="sg-ink sg-f-accent" x="219" y="58" width="32" height="14" rx="3"/>
  <g class="sg-ink sg-thin"><rect class="sg-f-myc" x="228" y="110" width="7" height="7"/><rect class="sg-f-myc" x="236" y="124" width="7" height="7"/><rect class="sg-f-myc" x="229" y="137" width="7" height="7"/></g>
  <text class="sg-t sg-t-b" x="235" y="26" text-anchor="middle">Water vial</text>
  <text class="sg-t" x="235" y="182" text-anchor="middle">2 mL, sterile</text>
  <text class="sg-t" x="235" y="197" text-anchor="middle">distilled water</text>
  <line class="sg-ink" x1="262" y1="104" x2="316" y2="104" marker-end="url(#sgd-a1)"/>
  <text class="sg-t" x="289" y="94" text-anchor="middle">× 10–15</text>
  <rect class="sg-ink sg-f-soft" x="324" y="56" width="88" height="100" rx="10"/>
  ${[0, 1, 2].map(row => [0, 1, 2, 3].map(col => `<rect class="sg-ink sg-thin sg-f-water" x="${336 + col * 18}" y="${68 + row * 28}" width="9" height="20" rx="3"/>`).join('')).join('')}
  <text class="sg-t sg-t-b" x="368" y="26" text-anchor="middle">Fridge vault</text>
  <text class="sg-t" x="368" y="182" text-anchor="middle">plus 3 slants</text>
</svg>`, 'Cutting the vault. Every vial is a separate backup, and all of them come from the same clean plate on the same day.');

const ladderRows = [
  ['Vault · water vials', 'Open about once a year', 'sg-f-water'],
  ['Slants', 'Use one every 2–4 months', 'sg-f-agar'],
  ['Jar A · mom jar', 'Replace every 2–4 months', 'sg-f-soft'],
  ['Jar B · daily driver', 'Replace every 1–2 months', 'sg-f-soft'],
  ['Grain bag → bucket', 'Every 3–4 weeks', 'sg-f-surface']
];
const ladderSteps = ['via a plate', 'via a plate', 'a few mL', '3–5 mL'];
const ladder = figure(`<svg viewBox="0 0 420 330" role="img" aria-label="The refresh ladder: the vault is opened about once a year to make slants, a slant restarts Jar A every 2 to 4 months, Jar A starts Jar B every 1 to 2 months, and Jar B inoculates a grain bag every 3 to 4 weeks. Arrows only point down.">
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
</svg>`, 'The refresh ladder. Each level only ever starts the one below it, so the vault stays closed and every grow stays a few copies from the original.');

const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const yearRows = [
  ['Grain bag + bucket', 'about monthly', months.map((_, i) => i), 'sg-f-accent'],
  ['New Jar B', 'every 1–2 months', [1, 3, 5, 7, 9, 11], 'sg-f-soft'],
  ['New Jar A', 'from a slant', [2, 5, 8, 11], 'sg-f-agar'],
  ['Vault vial', 'check + new slants', [11], 'sg-f-warn']
];
const year = figure(`<svg viewBox="0 0 420 196" role="img" aria-label="An example year: a grain bag and bucket about every month, a new Jar B every two months, a new Jar A from a slant four times, and one vault vial opened once.">
  ${months.map((m, i) => `<text class="sg-t sg-t-m" x="${161 + i * 21.5}" y="18" text-anchor="middle">${m}</text>`).join('')}
  ${months.map((_, i) => `<line class="sg-grid" x1="${150.5 + i * 21.5}" y1="28" x2="${150.5 + i * 21.5}" y2="186"/>`).join('')}
  <line class="sg-grid" x1="408.5" y1="28" x2="408.5" y2="186"/>
  ${yearRows.map(([name, note, marks, fill], r) => {
    const y = 48 + r * 40;
    return `<text class="sg-t sg-t-b" x="4" y="${y}">${name}</text><text class="sg-t sg-t-m" x="4" y="${y + 15}">${note}</text>
    ${marks.map(i => `<circle class="sg-ink sg-thin ${fill}" cx="${161 + i * 21.5}" cy="${y + 4}" r="7"/>`).join('')}`;
  }).join('')}
</svg>`, 'An example year. Production runs every month, the working jars turn over a few times, and the vault itself is opened once.');

const yT = t => (350 - (t - 30) * (320 / 220)).toFixed(1);
const heatMarks = [
  [239, 244, 'Instant Pot on High, 150 min', 'sterilizes agar, broth and vials', 'sg-f-warn', 34],
  [212, 212, 'Boiling water over pellets', 'pasteurizes, then cools overnight', 'sg-f-warn', 86],
  [165, 165, 'Hot-water bath for straw', '1–2 hours to pasteurize', 'sg-f-agar', 150],
  [65, 75, 'Grain and buckets colonize', '65–75 °F', 'sg-f-soft', 262],
  [55, 65, 'Blue oyster fruits best', '55–65 °F, seller’s range', 'sg-f-water', 300],
  [41, 41, 'Fridge: the vault', 'water vials and slants', 'sg-f-water', 342]
];
const heat = figure(`<svg viewBox="0 0 420 380" role="img" aria-label="Every temperature in the process, from the fridge vault at about 41 degrees Fahrenheit, through growing at 55 to 75, a 165 degree hot-water bath for straw and boiling water over pellets, up to 239 to 244 degrees inside the Instant Pot.">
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
</svg>`, 'Every temperature in the process. Sterilizing needs pressure-cooker heat; pasteurizing the mushrooms’ food only needs hot or boiling water.');

const fan = (x, y, s = 1) => `<g class="sg-ink sg-thin" transform="translate(${x} ${y}) scale(${s})"><path class="sg-f-myc" d="M0 0C8-14 28-15 34-3 22-7 12-3 0 0Z"/><path class="sg-f-myc" d="M0 2C10-6 30-2 36 8 24 4 12 6 0 2Z"/><path class="sg-f-myc" d="M0 4C8 4 24 11 28 22 18 14 8 10 0 4Z"/></g>`;
const bucketBody = 'M70 82H230L218 286H82Z';
const bucket = figure(`<svg viewBox="0 0 420 330" role="img" aria-label="Cutaway of the fruiting bucket: a lidded 5-gallon bucket packed with layers of sawdust and grain under a plain top layer, quarter-inch holes in the side with oyster clusters growing out, a loose clear bag draped over it, drain holes and a tray underneath.">
  <defs><clipPath id="sgd-clip"><path d="${bucketBody}"/></clipPath></defs>
  <path class="sg-dash" d="M58 300C52 220 50 120 60 64C80 30 220 30 240 64C252 120 250 220 244 300"/>
  <path class="sg-ink sg-f-surface" d="${bucketBody}"/>
  <g clip-path="url(#sgd-clip)">
    <rect class="sg-f-agar" x="70" y="82" width="80" height="204"/>
    <rect class="sg-f-soft" x="70" y="82" width="80" height="20"/>
    ${[124, 160, 196, 232, 266].map(y => [78, 88, 98, 108, 118, 128, 138].map(x => `<circle class="sg-f-myc" cx="${x}" cy="${y}" r="2.6"/>`).join('')).join('')}
  </g>
  <line class="sg-dash" x1="150" y1="82" x2="150" y2="286"/>
  <path class="sg-ink" d="${bucketBody}"/>
  <rect class="sg-ink sg-f-accent" x="64" y="70" width="172" height="12" rx="3"/>
  ${[[166, 110], [186, 110], [204, 110], [166, 146], [186, 146], [204, 146], [166, 182], [186, 182], [204, 182], [166, 218], [186, 218], [202, 218], [166, 254], [186, 254]].map(([x, y]) => `<circle class="sg-ink sg-thin sg-f-bg" cx="${x}" cy="${y}" r="3.2"/>`).join('')}
  ${fan(204, 146)}${fan(186, 218, 0.8)}${fan(166, 110, 0.7)}
  <rect class="sg-ink sg-f-soft" x="60" y="296" width="180" height="10" rx="3"/>
  <path class="sg-ink sg-thin" d="M120 288v4M150 288v5M180 288v4"/>
  <g class="sg-ink sg-thin">
    <path d="M240 54L262 49"/><path d="M236 76L262 84"/><path d="M208 110L262 118"/><path d="M240 142L262 166"/><path d="M196 300L262 292"/>
  </g>
  <text class="sg-t sg-t-b" x="266" y="48">Loose clear bag</text><text class="sg-t sg-t-m" x="266" y="63">a few slits for air</text>
  <text class="sg-t sg-t-b" x="266" y="88">Lid on</text>
  <text class="sg-t sg-t-b" x="266" y="122">¼-inch holes</text><text class="sg-t sg-t-m" x="266" y="137">about 3 inches apart</text>
  <text class="sg-t sg-t-b" x="266" y="170">Mushrooms grow</text><text class="sg-t sg-t-b" x="266" y="185">out of the holes</text>
  <text class="sg-t sg-t-b" x="266" y="296">Drain holes</text><text class="sg-t sg-t-m" x="266" y="311">and a tray</text>
  <text class="sg-t sg-t-m" x="110" y="326" text-anchor="middle">Sawdust and grain, layered</text>
</svg>`, 'The fruiting bucket. Everything lives inside one container, and the mushrooms come out through small holes where they get plenty of air.');

const weekX = w => (96 + w * (312 / 14)).toFixed(1);
const ganttRows = [['Bucket 1', 0], ['Bucket 2', 4], ['Bucket 3', 8]];
const bar = (from, to, y, fill) => `<rect class="sg-ink sg-thin ${fill}" x="${weekX(from)}" y="${y}" width="${(+weekX(Math.min(to, 14)) - +weekX(from)).toFixed(1)}" height="22" rx="4"/>`;
const gantt = figure(`<svg viewBox="0 0 420 206" role="img" aria-label="Rolling harvests: each bucket takes about 3 weeks of grain, 2 and a half weeks of colonizing and 4 weeks of picking. Starting a new grain bag every 4 weeks makes the picking windows run back to back.">
  <rect class="sg-ink sg-thin sg-f-soft" x="96" y="6" width="14" height="12" rx="3"/><text class="sg-t" x="114" y="16">Grain bag</text>
  <rect class="sg-ink sg-thin sg-f-agar" x="196" y="6" width="14" height="12" rx="3"/><text class="sg-t" x="214" y="16">Colonizing</text>
  <rect class="sg-ink sg-thin sg-f-accent" x="300" y="6" width="14" height="12" rx="3"/><text class="sg-t" x="318" y="16">Picking</text>
  ${[0, 2, 4, 6, 8, 10, 12, 14].map(w => `<line class="sg-grid" x1="${weekX(w)}" y1="34" x2="${weekX(w)}" y2="176"/><text class="sg-t sg-t-m" x="${weekX(w)}" y="194" text-anchor="middle">${w}</text>`).join('')}
  <text class="sg-t sg-t-m" x="4" y="194">Week</text>
  ${ganttRows.map(([name, start], i) => {
    const y = 44 + i * 44;
    return `<text class="sg-t sg-t-b" x="4" y="${y + 16}">${name}</text>${bar(start, start + 3, y, 'sg-f-soft')}${bar(start + 3, start + 5.5, y, 'sg-f-agar')}${start + 5.5 < 14 ? bar(start + 5.5, start + 9.5, y, 'sg-f-accent') : ''}`;
  }).join('')}
</svg>`, 'Rolling harvests. A new grain bag about every four weeks means one bucket starts producing as the last one winds down.');

/* ---------- Content ---------- */
const terms = [
  ['syringe', 'Liquid culture syringe', 'Living mycelium in sugary broth. This is how you buy the strain: ‘Harbor Blue’ blue oyster from North Spore.'],
  ['plate', 'Agar plate', 'A dish of jelly food. The culture grows out as a white circle, and mold or bacteria show up as a different color or texture, so a plate is how you check it’s clean.'],
  ['vial', 'Water vial', 'A 2 mL screw-cap tube of sterile distilled water holding a few tiny squares of agar with mycelium on them. In the fridge it nearly stops growing and keeps for years.'],
  ['slant', 'Slant', 'A small tube of agar set at an angle with the culture growing on it. A quicker backup that lasts about 6–12 months in the fridge.'],
  ['jar', 'Liquid culture jar', 'Mycelium growing in malt broth, in a jar with a needle port so you can draw it out without opening it. Jar A is the mom jar; Jar B is the one you use.'],
  ['grain', 'Grain spawn', 'Sterilized grain the mycelium has grown all the way through. It’s the starter you mix into the bulk food.'],
  ['bucket', 'Substrate', 'The bulk food the mushrooms fruit from. Ours is plain hardwood fuel pellets, packed into a bucket with holes.'],
  ['pot', 'Sterilize or pasteurize', 'Sterilizing kills everything and needs the pressure cooker. Pasteurizing only knocks the competition down, which is enough for fast-growing oysters.']
];

const parts = [
  { id: 'bank', eyebrow: 'Part 1 · once, in the first month', title: 'Build the vault',
    intro: 'The vault is a set of identical backup copies of the strain, made from one clean plate while the syringe is fresh. Everything later comes from it.',
    steps: [
      { icon: 'box', when: 'Week 1', title: 'Set up the bench',
        what: 'A still-air box is a clear tote with two arm holes. Still air means fewer floating spores land on your plates. The Instant Pot is your sterilizer.',
        todo: ['Build the box from a clear tote and wipe it down with 70% isopropyl alcohol.',
          'Run one Instant Pot cycle with 500 mL of water in the pot: agar for plates, two jars of broth and a jar of water vials, 150 minutes on High, then let it release on its own.',
          'Pour the plates inside the box, then leave everything closed: plates and broth for three days, vials for a week. Anything that grows or turns cloudy gets thrown out.'],
        more: 'starter-lab' },
      { icon: 'syringe', when: 'Day 5', title: 'Put the syringe on agar',
        what: 'Agar shows you whether the syringe is clean before you copy it a dozen times.',
        todo: ['In the box, put a drop from the syringe on two or three bought agar plates. Bought plates keep the vault from depending on your first homemade batch.',
          'While you’re there, inject a few mL into Jar A. If you want mushrooms sooner, inject 3–5 mL into a grain bag too.'],
        more: 'culture-bank/build' },
      { icon: 'wedge', when: 'Weeks 1–2', title: 'Pick the cleanest copy',
        what: 'Not every plate comes out perfect. You want even, white growth with nothing else on it.',
        todo: ['Choose the best-looking plate.',
          'With a sterile scalpel, cut a small wedge from its outer edge, where growth is newest, and move it to a fresh plate.',
          'This clean copy is the one you bank.'] },
      { icon: 'vial', when: 'Weeks 3–4', title: 'Fill the vault', figure: plateToVault,
        what: 'Water vials are the long-term archive. Slants are the quick-grab copies.',
        todo: ['When the clean plate is about two-thirds covered, cut everything in one sitting so every copy is identical.',
          'Make 10–15 vials, each with 3–4 small squares cut from the growing edge, plus 3 slants.',
          'Label every tube with the strain, copy number, tube number and date, for example BO1 · P2 · W07 · 2026-12-14.',
          'Put them in the fridge, with a few kept somewhere else in case one place fails.'],
        more: 'culture-bank/build' },
      { icon: 'plate', when: 'Weeks 5–8', title: 'Prove the vault works',
        what: 'A backup you’ve never tested isn’t a backup yet.',
        todo: ['Wake one vial and one slant by putting a square or a scraping on a fresh plate.',
          'Give it up to three weeks. Plugs from storage can be slow to start.',
          'When both grow normally, the vault works and you can retire the syringe.'],
        fact: 'In a long-term study, 57 of 69 mushroom cultures stored this way at 5 °C revived after 20 years, and all three oyster cultures checked at 30 years were alive.',
        more: 'culture-bank/revive' }
    ] },
  { id: 'working', eyebrow: 'Part 2 · repeat for years', title: 'Keep a working line going',
    intro: 'You don’t grow from the vault directly. You grow from a working line that you refresh from it, so the vault stays closed most of the time.',
    steps: [
      { icon: 'jar', when: 'Each restart', title: 'Jar A, the mom jar',
        what: 'Liquid culture is the easy way to move the strain into grain with a needle.',
        todo: ['From a clean plate, drop a small wedge of the growing edge into a jar of sterile broth.',
          'It grows in 1–2 weeks. After that it lives in the fridge.',
          'Jar A’s only job is to start Jar B. You don’t inject grain from it.'],
        more: 'lab/liquid-only' },
      { icon: 'jar', when: 'Every 1–2 months', title: 'Jar B, the daily driver',
        what: 'Jar B is the one you draw from, so it gets replaced most often.',
        todo: ['With a sterile syringe, move a few mL from Jar A into a fresh jar of broth.',
          'Jar B is what you inject into grain bags.',
          'Before trusting a new Jar B with a full grain bag, try it on one small grain jar first.'] },
      { icon: 'vault', when: 'Every 2–4 months, and once a year', title: 'Go back to the vault, rarely', figure: ladder + year,
        what: 'Each copy of a copy is another chance for contamination, liquid culture can hide bacteria, and oyster strains can lose vigor after many transfers. Restarting from the bank keeps every grow a few copies from the original.',
        todo: ['Every 2–4 months, retire Jar A and start a new one from a slant: slant, then a plate, then Jar A.',
          'About once a year, open one vault vial. Check that it still grows, and use that plate to make fresh slants.',
          'Every 2–3 years, re-bank: revive your best early copy, clean it up on one plate and cut a new batch of vials.',
          'Never refill Jar A from Jar B, and never put anything back into the vault.'],
        more: 'culture-bank/schedule' }
    ] },
  { id: 'grow', eyebrow: 'Part 3 · every few weeks', title: 'Grow mushrooms',
    intro: 'Jar B goes into grain, the grain goes into a bucket of heat-treated wood, and the bucket fruits out of its holes.',
    steps: [
      { icon: 'grain', when: 'Weeks 0–3', title: 'Make grain spawn',
        what: 'We buy the grain already sterilized, in a bag with an injection port, so the Instant Pot never has to handle dense grain.',
        todo: ['Wipe the bag’s port with alcohol and inject 3–5 mL of Jar B (the syringe, the very first time).',
          'Keep it at 65–75 °F. Heat stress makes green mold more likely.',
          'When about a third of the grain is white, massage the bag to spread it. It’s ready when it’s fully white.'] },
      { icon: 'pot', when: 'The evening before', title: 'Heat-treat the food', figure: heat, options: true,
        what: 'This is pasteurizing, not sterilizing. It knocks back the molds and bacteria already in the wood, and the oyster grows fast enough to take over before they recover.',
        todo: ['Our way: in the undrilled bucket, pour about 15 lb (1¾ gallons) of boiling water over about 10 lb of plain hardwood pellets, cover it and leave it overnight.',
          'The pellets fall apart into damp sawdust and soak up all the water, so there’s nothing to drain.',
          'The 10 lb is an estimate of what fills the bucket. Write down what yours actually takes the first time.'] },
      { icon: 'bucket', when: 'Next day', title: 'Pack the bucket', figure: bucket,
        what: 'The bucket is your one box. Everything goes inside, and the mushrooms come out through small holes in the side.',
        todo: ['Drill it once: ¼-inch holes about 3 inches apart all around, 30–40 in all, plus about ten ⅛-inch drain holes in the bottom.',
          'With washed hands, layer double handfuls of the cooled sawdust with scatters of grain, pressing each layer down, until it’s full. Use the whole 3 lb grain bag.',
          'Finish with a thin plain layer so it fruits from the holes, not under the lid. Snap the lid on.',
          'Stand it on a tray at 65–75 °F, out of the sun, with a loose clear bag draped over it.'],
        more: 'grow-methods/plan' },
      { icon: 'mushrooms', when: 'About weeks 5–9', title: 'Fruit and pick',
        what: 'Pins are the tiny first mushrooms. They show up in the holes about two weeks after packing.',
        todo: ['Once pins show, lift the bag and mist the outside of the bucket at least twice a day, in indirect light.',
          'Long stems and small caps mean they want more air, so open the bag more. Crispy, cracked edges mean they want more moisture.',
          'Cut each cluster off at the bucket wall as the cap edges start to flatten.',
          'Keep misting for more flushes over about four weeks, then compost what’s inside and reuse the bucket.'],
        more: 'grow-methods/fruiting' },
      { icon: 'grain', when: 'Every 3–4 weeks', title: 'Keep it rolling', figure: gantt,
        what: 'Staggering buckets gives you mushrooms most weeks instead of all at once.',
        todo: ['Start a new grain bag about every four weeks, so a fresh bucket is ready as the last one winds down.',
          'Log each bucket: pellet weight, dates and grams per flush. After a few rounds, your own numbers become the plan.'],
        more: 'grows' }
    ] }
];

const pasteurizeOptions = [
  ['Pellets + boiling water', 'Our pick', 'Boiling water over plain pellets, 3 parts water to 2 parts pellets by weight, covered overnight.', 'Nothing to drain, no thermometer, easy to weigh.', 'The method itself hasn’t been tested in a controlled study.'],
  ['Straw in a hot-water bath', 'UF/IFAS', 'Soak chopped straw overnight, drain, then hold it in water at 165 °F for 1–2 hours and drain again.', 'The classic, well-documented home method.', 'Needs a big pot and a thermometer. Soaking straw in hot water cost at least 20% of the yield in one study.'],
  ['Straw in a lime soak', 'Cornell', 'Soak straw overnight in hydrated-lime water at pH 10–11, then drain and neutralize it.', 'No heat at all, and the best yield of four straw treatments on one farm.', 'Lime is caustic: gloves, eye protection and pH strips.'],
  ['Wood chips, hot soak', 'UW–Madison', 'Hot tap water plus 2 gallons of boiling water over 5–6 lb of chips, soaked 12–24 hours, then drained.', 'The extension’s own bucket recipe.', 'More to soak and drain than pellets.']
];

const safety = [
  ['Spores', 'Oyster spores are a documented allergen for people who grow them. Keep the clear bag on, pick on time and don’t fruit a bucket in a bedroom.'],
  ['Alcohol', '70% isopropyl alcohol is flammable. No flames or hot tools near the still-air box.'],
  ['Sharps', 'Needles and scalpels go straight into a sharps container.'],
  ['Pressure and lime', 'Let the Instant Pot release on its own and open it away from your face. If you use lime, wear gloves and eye protection.']
];

const sourceKeys = ['harborBlue', 'richter2008', 'richter2016', 'oysterStorage', 'degenerationReview', 'ipstudy', 'ipagar', 'cdcAlcohol', 'greenMoldHeat', 'bucket', 'bucketBags', 'strawhtml', 'substrate', 'limeStraw', 'hotWaterStraw', 'ffBlueGrain', 'sporeAllergy', 'sharps'];

export function syringeGuide({ site = true } = {}) {
  const href = id => site ? `#syringe/${id}` : `#syringe-${id}`;
  const more = target => site && target ? `<p class="sg-more"><a href="#${target}">The full details</a></p>` : '';
  const bench = starterKitTotal();
  const rows = growKitRows();
  const growTotal = rows.reduce((sum, [item, qty]) => sum + item[3] * qty, 0);
  let n = 0;

  const step = s => {
    n += 1;
    return `<li class="sg-step">
      <div class="sg-step-side"><span class="sg-num">${n}</span>${icons[s.icon]}</div>
      <div class="sg-step-body">
        <p class="sg-when">${s.when}</p>
        <h3>${s.title}</h3>
        <p class="sg-what"><strong>What this is:</strong> ${s.what}</p>
        <ul class="sg-todo">${s.todo.map(item => `<li>${item}</li>`).join('')}</ul>
        ${s.fact ? `<p class="sg-fact">${s.fact}</p>` : ''}
        ${s.figure ? `<div class="sg-figures">${s.figure}</div>` : ''}
        ${s.options ? `<div class="sg-options-wrap" tabindex="0" role="region" aria-label="Ways to pasteurize the food"><table class="sg-options"><caption>Four ways to pasteurize the mushrooms’ food</caption>
          <thead><tr><th scope="col">Method</th><th scope="col">How</th><th scope="col">Good</th><th scope="col">Watch out</th></tr></thead>
          <tbody>${pasteurizeOptions.map(([name, by, how, good, watch], i) => `<tr${i === 0 ? ' class="sg-pick"' : ''}><th scope="row">${name}<small>${by}</small></th><td data-label="How">${how}</td><td data-label="Good">${good}</td><td data-label="Watch out">${watch}</td></tr>`).join('')}</tbody>
        </table></div>` : ''}
        ${more(s.more)}
      </div>
    </li>`;
  };

  return `<div class="sg">
  <section class="sg-lead" aria-label="The plan in one paragraph">
    <figure class="sg-photo"><img src="${site ? './assets/oyster.jpg' : 'oyster.jpg'}" alt="A fan-shaped cluster of oyster mushrooms"><figcaption>Oyster mushrooms. Photo: Bernard Spragg, CC0.</figcaption></figure>
    <div class="sg-lead-copy">
      <p class="sg-lede">We buy one ${price('harbor-lc')} syringe of ‘Harbor Blue’ blue oyster, once. From it we make a fridge vault of backup copies, keep a working culture going from the vault, and grow buckets of mushrooms from the working culture. The goal is years of harvests without buying the strain again.</p>
      <dl class="sg-facts">
        <div><dt>First mushrooms</dt><dd>About 5–8 weeks after the syringe</dd></div>
        <div><dt>Opening the vault</dt><dd>About once a year</dd></div>
        <div><dt>Lab bench, once</dt><dd>${usd(bench.cents / 100)}</dd></div>
        <div><dt>First grow kit</dt><dd>${usd(growTotal / 100)}</dd></div>
      </dl>
      <nav class="sg-jump" aria-label="Walkthrough parts"><a href="${href('picture')}">The big picture</a><a href="${href('terms')}">What each thing is</a><a href="${href('bank')}">1 · Build the vault</a><a href="${href('working')}">2 · Working line</a><a href="${href('grow')}">3 · Grow</a><a href="${href('safety')}">Safety</a></nav>
    </div>
  </section>

  <section class="sg-section" id="syringe-picture">
    <h2>The big picture</h2>
    <p class="sg-intro">Three loops, from slowest to fastest. The vault is made once, the working line is refreshed from it every few months, and buckets go every few weeks.</p>
    <div class="sg-flow">
      ${[['1', 'Build the vault', 'once', [['syringe', 'Syringe', 'bought once'], ['plate', 'Agar plates', 'check it’s clean'], ['wedge', 'Clean plate', 'the copy you bank'], ['vault', 'Vault', '10–15 vials + 3 slants']]],
        ['2', 'Working line', 'every 1–4 months', [['slant', 'Slant', 'from the vault'], ['plate', 'Plate', 'proves it’s clean'], ['jar', 'Jar A', 'mom jar'], ['jar', 'Jar B', 'daily driver']]],
        ['3', 'Grow', 'every 3–4 weeks', [['grain', 'Grain bag', '2–3 weeks'], ['bucket', 'Bucket', '2–3 weeks'], ['mushrooms', 'Mushrooms', 'about 4 weeks of picking']]]]
        .map(([num, name, cadence, nodes]) => `<div class="sg-band"><p class="sg-band-title"><span>${num}</span>${name}<em>${cadence}</em></p><ol class="sg-chain">${nodes.map(([ic, label, note]) => `<li>${icons[ic]}<strong>${label}</strong><small>${note}</small></li>`).join('')}</ol></div>`).join('<p class="sg-link-note">feeds</p>')}
    </div>
  </section>

  <section class="sg-section" id="syringe-terms">
    <h2>What each thing is</h2>
    <ul class="sg-terms">${terms.map(([ic, name, text]) => `<li>${icons[ic]}<div><strong>${name}</strong><p>${text}</p></div></li>`).join('')}</ul>
  </section>

  ${parts.map(part => `<section class="sg-section" id="syringe-${part.id}">
    <p class="sg-eyebrow">${part.eyebrow}</p>
    <h2>${part.title}</h2>
    <p class="sg-intro">${part.intro}</p>
    <ol class="sg-steps">${part.steps.map(step).join('')}</ol>
  </section>`).join('')}

  <section class="sg-section" id="syringe-safety">
    <h2>Four safety notes</h2>
    <dl class="sg-safety">${safety.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>
  </section>

  <section class="sg-section" id="syringe-cost">
    <h2>What it costs</h2>
    <div class="sg-cost">
      <div><h3>Lab bench, bought once</h3><p><strong>${usd(bench.cents / 100)}</strong> for ${bench.count} items: the tote for the still-air box, alcohol and gloves, scalpels, syringes, needles and a sharps container, bought plates and slants, agar ingredients and dishes, distilled water and the vials.${site ? ' <a href="#starter-lab/buy">See the list</a>' : ''}</p></div>
      <div><h3>First grow kit</h3><ul>${rows.map(([item, qty]) => `<li><span>${item[1]}${qty > 1 ? ` × ${qty}` : ''}</span><b>${usd(item[3] * qty / 100)}</b></li>`).join('')}</ul><p class="sg-total"><span>Total before shipping and tax</span><strong>${usd(growTotal / 100)}</strong></p></div>
    </div>
    <p class="sg-note">Prices from the guide’s shopping list, checked November 30 and December 1, 2026. After the first round, each bucket costs a grain bag plus about $2 of pellets.</p>
  </section>

  <section class="sg-section sg-sources">
    <h2>Where the numbers come from</h2>
    <p>${sourceKeys.map(link).join(' · ')}</p>
  </section>
</div>`;
}
