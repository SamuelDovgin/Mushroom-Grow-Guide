// Pictures for the grow planner (planner.js): each container of a batch at the stage it is at, under its label; the
// tubes of a vault; each lane's icon; and a sun for Today. They are 64 × 64 drawings in the plan's style
// (plan-art.js), and decorative: the words beside them say what a batch is and where it stands. Colors come only from
// the sg-* classes over the --sg-* tokens in style.css, and no picture has an id, since one appears many times on a page.
// Each kind is drawn from one container (the jar, the pail, the plate, the kit's box), so a batch looks the same from
// stage to stage and only what is in it changes: tan for grain, pellets, cardboard and agar; white, with its kernels
// still showing, for what has grown through; blue for broth and water. The two cultures' mushrooms look nothing alike:
// pearl oyster's are caps on stems, out of a pail's sides or in a bunch from a kit, and lion's mane's a shaggy white
// ball. Each one's pins are its fruit, small. The step a batch is at comes from journeyOf in planner-model.js.
import { parts } from './plan-art.js';
import { isBucket, journeyOf, kindOf, secondCode, vesselOf } from './planner-model.js';

const picture = body => `<svg class="sg-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g class="sg-i">${body}</g></svg>`;
const r1 = n => Math.round(n * 10) / 10;
const pt = ([x, y]) => `${r1(x)} ${r1(y)}`;
const fill = (color, d) => `<path class="${color}" d="${d}" stroke="none"/>`;
const dots = points => `<g class="sg-dots">${points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>`;
const halo = (x, y, r) => `<circle class="sg-f-myc sg-fuzz" cx="${x}" cy="${y}" r="${r}"/>`;
// Mycelium grown into grain or pellets: plain white, a few overlapping circles with no edge, the kernels or pellets
// drawn over them.
const white = spots => spots.map(([x, y, r]) => `<circle class="sg-f-myc" cx="${x}" cy="${y}" r="${r}" stroke="none"/>`).join('');
// A cloud of mycelium in broth, with a thin edge, since white on pale blue is faint: a rounded, uneven shape around
// (cx, cy), through six points at r times each of `shape`, joined smoothly.
function cloud(cx, cy, r, shape = [1, 0.86, 1.05, 0.9, 1.08, 0.88]) {
  const n = shape.length;
  const at = i => { const k = shape[(i + n) % n], a = 2 * Math.PI * i / n + 0.4; return [cx + r * k * Math.cos(a), cy + r * k * Math.sin(a)]; };
  let d = `M${pt(at(0))}`;
  for (let i = 0; i < n; i += 1) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`;
  }
  return `<path class="sg-f-myc" d="${d}z" stroke-width="1.2"/>`;
}
// A drawing and the same turned to face left, about the middle of the box: mushrooms out of the holes on both sides.
const bothSides = body => `${body}<g transform="matrix(-1 0 0 1 64 0)">${body}</g>`;

/* ---------- The mushrooms ---------- */
// One mushroom growing from (x, y): a white stem `len` long, a little narrower at the top, and a domed cap reaching w to
// each side of it and h above it, the whole turned `turn` degrees from upright and drawn with lines `width` wide.
function shroom(x, y, { w, h, len, stem, turn = 0, width = 1.8 }) {
  const top = r1(-len), crown = r1(-len - h * 4 / 3);
  return `<g transform="translate(${r1(x)} ${r1(y)})${turn ? ` rotate(${turn})` : ''}">`
    + `<path class="sg-f-myc" d="M${r1(-stem)} 0L${r1(-stem * 0.8)} ${top}H${r1(stem * 0.8)}L${r1(stem)} 0z" stroke-width="${width}"/>`
    + `<path class="sg-f-myc" d="M${r1(-w)} ${top}C${r1(-w)} ${crown} ${r1(w)} ${crown} ${r1(w)} ${top}z" stroke-width="${width}"/></g>`;
}
// A baby mushroom, for pearl oyster's pins: a short thin stem and a small cap about as high as it is wide each side.
const baby = (x, y, w, len, turn = 0) => shroom(x, y, { w, h: w * 0.94, len, stem: 1.5, turn, width: 1.5 });
// Pearl oyster from the front, out of a kit's X: a bunch from one spot, two smaller mushrooms leaning out and a bigger
// one upright in front of them. Its pins are the same three as babies, closer together and leaning less, so that they
// stay inside the kit's window.
const oysterBunch = (x, y, k = 1) => shroom(x - 1.5 * k, y, { w: 6 * k, h: 4.6 * k, len: 9 * k, stem: 2.2 * k, turn: -38 })
  + shroom(x + 1.5 * k, y, { w: 6 * k, h: 4.6 * k, len: 9 * k, stem: 2.2 * k, turn: 38 }) + shroom(x, y, { w: 9.5 * k, h: 7 * k, len: 12.5 * k, stem: 2.8 * k });
const oysterBabies = (x, y, k = 1) => baby(x - 0.6 * k, y, 3.2 * k, 6 * k, -30) + baby(x + 0.6 * k, y, 3.2 * k, 6 * k, 30) + baby(x, y, 3.8 * k, 8.5 * k);
// Lion's mane: a white ball, smooth over the top, with a ragged lower edge of small rounded teeth pulled a little
// downward and short spines inside it, nothing hanging below. Grown, it has seven teeth and ten spines in three
// staggered rows; a pin is the same ball small, with five teeth and five spines in two rows.
function ragged(cx, cy, r, teeth, reach, pull, width) {
  let d = `M${r1(cx - r)} ${r1(cy)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(cx + r)} ${r1(cy)}`;
  for (let i = 1; i <= teeth; i += 1) {
    const mid = Math.PI * (i - 0.5) / teeth, end = Math.PI * i / teeth;
    d += `Q${pt([cx + r * reach * Math.cos(mid), cy + r * reach * Math.sin(mid) + r * pull])} ${pt([cx + r * Math.cos(end), cy + r * Math.sin(end)])}`;
  }
  return `<path class="sg-f-myc" d="${d}z" stroke-width="${width}"/>`;
}
const grownBall = { teeth: 7, reach: 1.1, pull: 0.22, width: 1.8, spines: [[-0.5, -0.45], [0, -0.55], [0.5, -0.45], [-0.72, 0], [-0.25, -0.05], [0.25, -0.05], [0.72, 0], [-0.48, 0.42, 0.26], [0, 0.45, 0.28], [0.48, 0.42, 0.26]] };
const pinBall = { teeth: 5, reach: 1.12, pull: 0.24, width: 1.7, spines: [[-0.5, -0.38, 0.36], [0, -0.5, 0.36], [0.5, -0.38, 0.36], [-0.26, 0.18, 0.3], [0.26, 0.18, 0.3]] };
function lionBall(cx, cy, r, { teeth, reach, pull, width, spines } = grownBall) {
  const lines = spines.map(([fx, fy, length = 0.32]) => `M${r1(cx + fx * r)} ${r1(cy + fy * r)}v${r1(length * r)}`).join('');
  return `${ragged(cx, cy, r, teeth, reach, pull, width)}<path d="${lines}" stroke-width="1.2"/>`;
}
// Mushrooms of no kind in particular, for the Fruiting lane and any other method: three, each a domed cap on a white
// stem, a big one between two small.
const trio = '<path class="sg-f-myc" d="M28.5 37h9l1.5 19h-12z"/><path class="sg-f-myc" d="M14 37c0-12 8-20 19-20s19 8 19 20z"/>'
  + '<path class="sg-f-myc" d="M12.5 48h4.5l.8 8h-6.1z"/><path class="sg-f-myc" d="M7 48c0-5.5 3.4-9 7.8-9s7.8 3.5 7.8 9z"/>'
  + '<path class="sg-f-myc" d="M49.6 50h3.6l.6 6h-4.8z"/><path class="sg-f-myc" d="M45 50c0-4.4 2.8-7.2 6.4-7.2s6.4 2.8 6.4 7.2z"/>';

/* ---------- Jars: grain and broth ---------- */
// The plan's jar: glass, what is in it, its outline, and its lid with the port, or the foil over the lid in prep.
const jar = (inside = '', lid = parts.jarLid) => `${fill('sg-f-surface', parts.jar)}${inside}<path d="${parts.jar}"/>${lid}`;
// The grain, with its lumpy top drawn, since grain grown white is the color of the glass above it.
const grainTop = 'M19 27.5q3.25-1.6 6.5 0t6.5 0 6.5 0 6.5 0';
const grainIn = color => fill(color, `${grainTop}v24.5a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z`);
const grainEdge = `<path d="${grainTop}" stroke-width="1.5"/>`;
const grain = {
  planned: jar(),
  prep: jar(grainIn('sg-f-agar') + parts.kernels + grainEdge),
  colonizing: jar(grainIn('sg-f-agar') + white([[26, 34.5, 6.2], [30.5, 38.5, 4.2], [38.5, 45, 6], [41, 39.5, 3.2], [26.5, 50, 4.4]]) + parts.kernels + grainEdge),
  ready: jar(grainIn('sg-f-myc') + parts.kernels + grainEdge)
};
const broth = fill('sg-f-water', 'M19 30h26v22a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z');
const brothTop = '<path d="M19 30h26" stroke-width="1.5"/>';
// Foil over the filtered lid while the broth is made: a cap a little wider than the lid, crimped at its lower edge.
const foil = `<path class="sg-f-soft" d="M14.5 22.5V12a3 3 0 0 1 3-3h29a3 3 0 0 1 3 3v10.5${'l-2.5 2.2-2.5-2.2'.repeat(7)}z"/><path d="M23 12.5l2 4M39 12l-1.5 4.5" stroke-width="1.2"/>`;
// Growing, two small clouds; ready, four, one of them much the largest.
const lc = {
  planned: jar(),
  prep: jar(broth + brothTop, foil),
  colonizing: jar(broth + brothTop + cloud(28, 43, 3.6) + cloud(37.5, 48.5, 2.8, [1, 0.9, 1.1, 0.95, 1, 0.9])),
  ready: jar(broth + brothTop + cloud(30, 41.5, 5.6) + cloud(39.5, 35.5, 3.1, [1, 0.9, 1.1, 0.95, 1, 0.9]) + cloud(39, 48.5, 3.4, [0.95, 1.05, 0.9, 1.08, 0.9, 1])
    + cloud(25, 50.5, 2.9))
};

/* ---------- Plates ---------- */
// The plan's plate: the dish and its agar. Clone plates grow from three pieces of tissue, the clean-up plates from a
// wedge cut near one edge, and a restart plate from one square plug from a vault vial.
const plate = (inside = '') => parts.plate + inside;
const tissue = [[32, 23], [39.8, 36.5], [24.2, 36.5]];
const pieces = tissue.map(([x, y]) => `<path class="sg-f-myc" d="M${r1(x - 1.8)} ${r1(y - 1.2)}l3-1 .8 2.6-2.6 1.4z" stroke-width="1.5"/>`).join('');
const wedge = `<path class="sg-f-myc" d="${parts.wedge}" stroke-width="1.8"/>`;
const plug = '<rect class="sg-f-myc" x="29" y="29" width="6" height="6" stroke-width="1.5"/>';
const plates = {
  planned: plate(),
  clone: {
    colonizing: plate(tissue.map(([x, y]) => halo(x, y, 5)).join('') + pieces),
    // The three halos grown into one another: the outline of three circles of radius 10 around the pieces.
    ready: plate('<path class="sg-f-myc sg-fuzz" d="M22.7 26.6A10 10 0 1 1 41.3 26.6A10 10 0 1 1 32 42.8A10 10 0 1 1 22.7 26.6z"/>' + pieces)
  },
  cleanup: {
    colonizing: plate('<ellipse class="sg-f-myc sg-fuzz" cx="41" cy="31.5" rx="8.5" ry="7"/>' + wedge),
    ready: plate(halo(32, 32, 17.5) + wedge)
  },
  restart: { colonizing: plate(halo(32, 32, 6.5) + plug), ready: plate(halo(32, 32, 17) + plug) }
};

/* ---------- Buckets ---------- */
// The fruiting pail with its lid, the ring under its rim and its handle, narrow enough to leave room at its sides for
// what grows out of it. Its holes are dark: pearl oyster's small ones are in two staggered rows (R.bucketPlan.oyster),
// so from the front three show in the upper row and two in the lower; lion's mane's two large ones are on opposite
// sides (R.bucketPlan.lion), so from the front one shows, in the middle, and the other is behind. In prep the pellets
// hydrate in the bucket, not yet drilled, steaming under its lid.
const PAIL = 'M18 25h28l-3.5 31h-21z';
const wall = y => 46 - 3.5 * (y - 25) / 31;
const handle = '<path d="M18.6 28.5C13 0 51 0 45.4 28.5" stroke-width="2"/>';
const pailTop = '<path d="M18.5 29h27" stroke-width="1.5"/><rect class="sg-f-accent" x="16" y="20" width="32" height="5" rx="1.5"/>';
const hole = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const holes = {
  oyster: [[24.5, 44], [32, 44], [39.5, 44], [28.2, 50], [35.8, 50]].map(([x, y]) => hole(x, y, 1.7)).join(''),
  lion: hole(32, 44, 3.6)
};
const pellets = [[23.5, 33.5], [30, 33], [36.5, 33.5], [41.5, 34.5], [26, 38.5], [33.5, 38.5], [39.8, 39], [25, 52.5], [32, 53], [39, 52.5]];
const steam = '<path d="M28.6 18.5c-2-2.4 2-4.2 0-6.8M35.4 18.5c-2-2.4 2-4.2 0-6.8" stroke-width="1.8"/>';
const pail = (kind, { contents = 'sg-f-surface', inside = '', drilled = true, top = '', outside = '' } = {}) =>
  `${handle}${fill(contents, PAIL)}${inside}${drilled ? holes[kind] : ''}<path d="${PAIL}"/>${pailTop}${top}${outside}`;
// What grows out of it. Pearl oyster's mushrooms are, on each side, a bigger one angled up and out of the upper row and a
// smaller one, nearly level, out of the lower: drawn on the right, from the pail's wall, and turned to face left; its
// pins are two baby mushrooms the same way. Lion's mane's ball is on the front hole, and its pin the same ball small.
const oysterSide = k => shroom(wall(41), 41, { w: 5.8 * k, h: 4.6 * k, len: 6.2 * k, stem: 2.2 * k, turn: 58 })
  + shroom(wall(48.5), 48.5, { w: 4.4 * k, h: 3.6 * k, len: 4.6 * k, stem: 1.9 * k, turn: 84 });
const pins = { oyster: bothSides(baby(wall(42), 42, 3.3, 4.8, 62) + baby(wall(48.5), 48.5, 3.3, 4.8, 84)), lion: lionBall(32, 43, 7, pinBall) };
const fruit = { oyster: bothSides(oysterSide(1.15)), lion: lionBall(32, 42, 10.5) };
const grown = (kind, outside = '') => pail(kind, { contents: 'sg-f-myc', inside: dots(pellets), outside });
const pailPictures = kind => ({
  planned: pail(kind),
  prep: pail(kind, { contents: 'sg-f-agar', inside: dots([...pellets, [24.5, 44], [32, 44.5], [39.5, 44], [28.2, 49], [35.8, 49]]), drilled: false, top: steam }),
  colonizing: pail(kind, { contents: 'sg-f-agar', inside: white([[25.5, 35, 6], [30, 39, 4], [38.5, 41.5, 5.6], [29.5, 51, 4.2]]) + dots(pellets) }),
  pinning: grown(kind, pins[kind]),
  fruiting: grown(kind, fruit[kind]),
  resting: grown(kind)
});
const pails = { oyster: pailPictures('oyster'), lion: pailPictures('lion') };

/* ---------- Bags ---------- */
// The grow bag that grain is sterilized in and a block is fruited from: gathered at the neck under a tie, its open end
// flaring above it, a filter patch over the headspace, and what is in it as in the jar and the pail. A block's fruit
// comes out of a slit in its front.
const BAG = 'M24.5 17.5C24.5 23 13.5 23.5 13.5 32.5V51a5 5 0 0 0 5 5h27a5 5 0 0 0 5-5V32.5C50.5 23.5 39.5 23 39.5 17.5z';
const bagTop = '<path class="sg-f-surface" d="M25.5 15L20.5 6.5q2.9 2 5.8 0t5.7 0 5.7 0 5.8 0L38.5 15z" stroke-width="2"/><rect class="sg-f-accent" x="22.5" y="14" width="19" height="4.5" rx="1.5"/><rect class="sg-f-bg" x="27" y="23.5" width="10" height="6.5" rx="1" stroke-width="1.5"/>';
const bagFill = color => fill(color, 'M13.5 34.5h37V51a5 5 0 0 1-5 5h-27a5 5 0 0 1-5-5z');
const bag = (contents = '', inside = '', outside = '') => `${fill('sg-f-surface', BAG)}${contents ? bagFill(contents) + inside + '<path d="M13.5 34.5h37" stroke-width="1.5"/>' : ''}<path d="${BAG}"/>${bagTop}${outside}`;
const bagDots = dots([[19.5, 39.5], [26, 38.5], [33, 39], [40, 38.8], [45.8, 41.5], [22, 45.5], [29.5, 44.5], [37, 45.5], [43.5, 48], [19.5, 51], [26.5, 51], [34, 51.5], [40.5, 52.5]]);
const bagWhite = white([[21, 41, 5], [27.5, 45, 4.2], [41, 47.5, 5.6], [36, 42.5, 3.4], [23.5, 51.5, 3.4]]);
const slit = '<path d="M26 45h12" stroke-width="2"/>';
const bags = {
  grain: { planned: bag(), prep: bag('sg-f-agar', bagDots), colonizing: bag('sg-f-agar', bagWhite + bagDots), ready: bag('sg-f-myc', bagDots) },
  ...Object.fromEntries(['oyster', 'lion'].map(kind => [kind, {
    planned: bag(), prep: bag('sg-f-agar', bagDots), colonizing: bag('sg-f-agar', bagWhite + bagDots),
    pinning: bag('sg-f-myc', bagDots, kind === 'lion' ? lionBall(32, 45, 6.8, pinBall) : slit + oysterBabies(32, 48.5, 1.1)),
    fruiting: bag('sg-f-myc', bagDots, kind === 'lion' ? lionBall(32, 43, 11.5) : oysterBunch(32, 51, 1.2)),
    resting: bag('sg-f-myc', bagDots, slit)
  }]))
};

/* ---------- Kits ---------- */
// The kit: a cardboard box with its front panel. Sealed, the panel is a dashed outline; opened, its window shows the
// white block with an X cut in its bag, misted while it waits for pins. Pearl oyster's pins are three baby mushrooms
// from the bottom of the window, inside it, and its fruit a bunch from the same spot, spilling over it; lion's mane's pin
// is a small ball in the window and its fruit a big one over it. Pins and fruit hide the X they grow from.
const box = '<rect class="sg-f-agar" x="14" y="14" width="36" height="42" rx="2.5"/><path d="M14 21h36" stroke-width="1.5"/>';
const pane = '<rect class="sg-f-myc" x="22" y="28" width="20" height="20" rx="2"/>';
const cut = '<path d="M28.5 34.5l7 7M35.5 34.5l-7 7" stroke-width="2"/>';
const mist = [[54.5, 26], [56.5, 34], [54, 41.5]].map(([x, y]) => `<path class="sg-f-water" d="M${x} ${y - 3.5}c1.6 2.2 2.4 3.4 2.4 4.6a2.4 2.4 0 0 1-4.8 0c0-1.2.8-2.4 2.4-4.6z" stroke-width="1.5"/>`).join('');
const kitPictures = lion => ({
  planned: box + '<rect class="sg-dash" x="22" y="28" width="20" height="20" rx="2"/>',
  waiting: box + pane + cut + mist,
  pinning: box + pane + (lion ? lionBall(32, 37.5, 7, pinBall) : oysterBabies(32, 46, 1.1)),
  fruiting: box + pane + (lion ? lionBall(32, 35.5, 11.5) : oysterBunch(32, 47.5, 1.15)),
  resting: box + pane + cut
});
const kits = { oyster: kitPictures(false), lion: kitPictures(true) };

/* ---------- Other methods: one picture whatever the stage ---------- */
const others = {
  'Small test bag': bags.oyster.colonizing,
  'Outdoor bed or log': '<path class="sg-f-agar" d="M13 39h35a6 8 0 0 1 0 16H13z"/><ellipse class="sg-f-surface" cx="13" cy="47" rx="5" ry="8"/><ellipse cx="13" cy="47" rx="2.2" ry="3.6" stroke-width="1.5"/><path d="M24 44h9M37 50h8" stroke-width="1.5"/>'
    + '<path class="sg-f-myc" d="M26.5 31.5h5l.5 7.5h-6z"/><path class="sg-f-warn" d="M20 31.5c0-6.5 4-9.5 9-9.5s9 3 9 9.5z"/><path class="sg-f-myc" d="M43.5 35h3l.3 4h-3.6z"/><path class="sg-f-warn" d="M40 35c0-4 2.2-6 5-6s5 2 5 6z"/>'
};

/* ---------- Pictures by kind and step ---------- */
// The picture of a batch of a kind ('grain', 'lc', 'plates', 'oyster', 'lion', 'kit' or 'other', as kindOf names
// them) at a step of its journey ('prep', 'colonizing', 'ready', 'waiting', 'pinning', 'fruiting' or 'resting'), or
// at 'planned', its empty container before anything is made. role picks the plates' picture (clone, cleanup, or a
// restart plate for any other), lion the second culture's kit, vessel 'bag' the grow bag for grain or a block, and method
// the picture of any other method, mushrooms of no kind in particular for one without its own.
export function stepArt(kind, step, { role = '', lion = false, method = '', vessel = '' } = {}) {
  if (vessel === 'bag' && bags[kind]) return picture(bags[kind][step] ?? bags[kind].planned);
  if (kind === 'grain' || kind === 'lc') return picture((kind === 'grain' ? grain : lc)[step] ?? jar());
  if (kind === 'plates') return picture(step === 'planned' || step === 'prep' ? plates.planned : (plates[role] ?? plates.restart)[step] ?? plates.planned);
  if (kind === 'oyster' || kind === 'lion') return picture(pails[kind][step] ?? pails[kind].planned);
  if (kind === 'kit') return picture(kits[lion ? 'lion' : 'oyster'][step] ?? kits.oyster.planned);
  return picture(others[method] ?? trio);
}

// A saved batch's picture: the step of its journey it is at; else, once finished, its last step, and its empty
// container when it is lost or at none (a plate still in prep). A bucket saved at 'Grain bag' was its own grain then,
// so it shows the grain jar growing.
export function batchArt(grow) {
  const kind = kindOf(grow), options = { role: grow.role, lion: Boolean(secondCode(grow)), method: grow.method, vessel: vesselOf(grow) };
  if (isBucket(grow) && grow.stage === 'Grain bag') return stepArt('grain', 'colonizing');
  const journey = journeyOf(grow);
  if (!journey) return stepArt(kind, '', options);
  const step = journey.at ? journey.steps[journey.at - 1].key : grow.stage === 'Finished' ? journey.steps.at(-1).key : 'planned';
  return stepArt(kind, step, options);
}

// The picture on a lane's dashed row, the next thing the route starts there: its container still empty (the sealed kit,
// the drilled pail, an empty jar, a blank plate), or the fridge for a culture's vault.
export const planArt = plan => plan.kind === 'vault' ? picture(parts.fridge) : stepArt(plan.kind, 'planned', { role: plan.role, lion: Boolean(secondCode(plan)) });

// A bank entry's picture: the slant tube, or a water vial for water or any other type.
export const bankArt = entry => picture(entry?.type === 'slant' ? parts.slant : parts.vial);
// The choice in the Add sheet for anything the planner has no lane of its own for.
export const otherArt = () => picture(others['Outdoor bed or log']);

// One tube of a vault: filled with water, or with agar on a slant, or a dashed outline once it has been used.
export function tubeArt(type, used = false) {
  const body = 'M9 9h10v23a5 5 0 0 1-10 0z', cap = '<rect x="7.5" y="3" width="13" height="6.5" rx="1.5"';
  if (used) return `<svg class="sg-icon" viewBox="0 0 28 40" aria-hidden="true" focusable="false"><g class="sg-i" stroke-width="1.6" stroke-dasharray="3 2.4" opacity=".55"><path d="${body}"/>${cap}/></g></svg>`;
  const slant = type === 'slant';
  const inside = slant ? 'M9 27l10-10v15a5 5 0 0 1-10 0z' : 'M9 17h10v15a5 5 0 0 1-10 0z';
  const culture = slant ? '<path class="sg-f-myc" d="M10.5 25.6l7-7 1.4 3.2-6.4 6z" stroke="none"/>' : '<circle class="sg-f-myc" cx="12.6" cy="31.5" r="1.9" stroke-width="1"/><circle class="sg-f-myc" cx="15.8" cy="28.6" r="1.7" stroke-width="1"/>';
  return `<svg class="sg-icon" viewBox="0 0 28 40" aria-hidden="true" focusable="false"><g class="sg-i" stroke-width="2">${fill(slant ? 'sg-f-agar' : 'sg-f-water', inside)}${culture}<path d="${body}"/>${cap.replace('<rect', '<rect class="sg-f-accent"')}/></g></svg>`;
}

// Each lane's icon: the fridge, a plate half grown over, a jar of broth, a jar of grain half grown through, the pail and
// mushrooms.
const lanePictures = {
  vault: parts.fridge,
  dishes: plates.cleanup.colonizing,
  broth: lc.ready,
  grain: grain.colonizing,
  blocks: pails.oyster.colonizing,
  fruiting: trio
};
export const laneArt = key => lanePictures[key] ? picture(lanePictures[key]) : '';

// The backup: an open box, with an arrow out of it for an export and into it for a restore.
export const backupArt = (into = false) => picture(`<path class="sg-f-surface" d="M23 27h-7a3 3 0 0 0-3 3v23a3 3 0 0 0 3 3h32a3 3 0 0 0 3-3V30a3 3 0 0 0-3-3h-7"/><path d="M32 9v32${into ? 'M22 31l10 10 10-10' : 'M22 19l10-10 10 10'}"/>`);

// Today: the sun.
export const sunArt = () => picture('<circle class="sg-f-warn" cx="32" cy="32" r="10.5"/><path d="M32 11v6M32 47v6M11 32h6M47 32h6M17.2 17.2l4.2 4.2M42.6 42.6l4.2 4.2M17.2 46.8l4.2-4.2M42.6 21.4l4.2-4.2"/>');
