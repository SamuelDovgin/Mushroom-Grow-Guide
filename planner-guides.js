// The way from each stage of the grow planner to the page that explains it: its step by step, its recipe, the bench card
// to print, the research behind it, and where to look when it isn't going to plan. Links only: the words and the numbers
// stay on the pages they lead to. The board shows each lane's steps, a drawer the links for its own stage, and the Add
// sheet those for what you are about to add. tests/planner-guides.test.mjs follows every one of them.
import { R, fixStages, sessions } from './route.js';
import { grainPrepActive } from './grain-prep.js';
import { isBucket, isClosed, kindOf, secondCode } from './planner-model.js';
import { fixFor, together } from './planner-words.js';

/* ---------- Where each thing is explained ---------- */
// The steps: [its name on the board, what you do there, where it is explained, and, for a part of a step or a kit's own
// version of one, the step it counts as on the board].
const steps = {
  clone: ['Clone', 'Clone a young mushroom', 'plan/clone'],
  cleanup: ['Clean up', 'Move a clean piece to new dishes', 'plan/cleanup'],
  bank: ['Bank', 'Fill the vault and start Jar A', 'plan/bank'],
  prove: ['Prove', 'Prove the copies grow', 'plan/prove'],
  restart: ['Restart', 'Restart Jar A from a vial', 'plan/restart'],
  year: ['Re-bank', 'Check it each year, then re-bank', 'plan/year'],

  broth: ['Make it', 'Make the broth', 'starter-lab/broth'],
  dose: ['Inoculate', 'Inoculate it in the still-air box', 'starter-lab/broth-inoculate'],
  grow: ['Grow', 'Grow it out', 'starter-lab/broth-grow'],
  store: ['Store', 'Store it, and check Jar B', 'starter-lab/broth-store'],
  renew: ['Replace', 'Make a fresh Jar B', 'plan/working-renew'],

  soak: ['Soak', 'Soak, simmer and drain the rye', 'plan/grain-soak'],
  weigh: ['', 'Check it took up enough water', 'calculators/grain-range', 'soak'],
  cook: ['Cook', 'Pressure cook the grain', 'plan/grain-cook'],
  cool: ['Cool', 'Cool it, and keep a control', 'plan/grain-cool'],
  inject: ['Inoculate', 'Inject Jar B into the grain', 'plan/grain-inoculate'],
  shake: ['Shake', 'Keep it warm, and shake it once', 'plan/grain-shake'],

  drill: ['Drill', 'Drill the holes', 'bucket-plan/holes'],
  heat: ['Heat', 'Heat-treat the pellets', 'bucket-plan/prep'],
  mix: ['Mix in', 'Mix in the grain and pack it', 'bucket-plan/mix'],
  colonize: ['Colonize', 'Cover it and let it colonize', 'bucket-plan/fruit'],

  open: ['Open a kit', 'Open the kit and soak it', 'plan/kit-open'],
  mist: ['', 'Mist it twice a day', 'plan/kit-mist', 'open'],
  lionKit: ['', 'Fruit and clone a lion’s mane kit', 'plan/lion', 'open'],
  kitPins: ['', 'What to do once pins show', 'plan/kit-pins', 'fruit'],
  kitPick: ['', 'When and how to pick', 'plan/kit-pick', 'pick'],
  again: ['', 'Set it up for a second crop', 'plan/kit-again', 'rest'],
  fruit: ['Pins', 'Open the cover and keep it humid', 'plan/harvest'],
  pick: ['Pick', 'When and how to pick', 'bucket-plan/harvest'],
  rest: ['Rest', 'Rest it, and soak it only if it’s dry', 'bucket-plan/reuse'],
  empty: ['Empty', 'Empty it, scrub it and sanitize it', 'bucket-plan/routine'],
  spent: ['', 'What to do with what’s left', 'after-harvest/spent', 'empty'],
  bed: ['', 'Outdoor beds and logs', 'grow-methods/method-outdoor']
};
// Everything else a stage can point to, by what it is: [its words, where].
const pages = {
  also: {
    soakOnly: ['Soak only, with no simmer', 'calculators/grain'],
    pro: ['In the Instant Pot Pro', 'calculators/grain-pressure'],
    conditions: ['Humidity, air and light', 'bucket-plan/conditions'],
    fridge: ['Store what you pick', 'after-harvest/store']
  },
  recipe: {
    agar: ['Agar for dishes', 'grows/recipe-agar'],
    vault: ['Vault vials', 'grows/recipe-vault'],
    broth: ['Broth for Jar A and Jar B', 'grows/recipe-broth'],
    grain: ['Grain spawn', 'grows/recipe-grain'],
    oyster: ['Pearl oyster mix', 'grows/recipe-oyster'],
    lion: ['Lion’s mane mix', 'grows/recipe-lion'],
    skillet: ['Cook what you pick', 'after-harvest/cook']
  },
  card: Object.fromEntries(sessions.map(([id, title]) => [id, [title, `cards/${id}`]])),
  why: {
    clone: ['What a clone carries with it', 'culture-bank/method-clone'],
    wear: ['How cultures wear out', 'culture-bank/wearout'],
    vials: ['Why water vials last', 'culture-bank/method-water'],
    slants: ['How long slants last', 'culture-bank/method-slant'],
    dishes: ['Why dishes aren’t storage', 'culture-bank/method-plates'],
    pot: [`Why ${R.pot.minutes} minutes`, 'starter-lab/pot-why'],
    broth: ['What broth can hide', 'culture-bank/method-lc'],
    moisture: [`Why ${R.grainJar.moistureMin}–${R.grainJar.moistureMax}% moisture`, 'calculators/grain-range'],
    grain: ['Where these steps come from', 'plan/grain-why'],
    heat: ['What backs the heat step', 'plan/food-why'],
    bucket: ['What bucket trials found', 'plan/bucket-why'],
    fruit: ['What each species needs', 'fruiting-chamber/targets'],
    yield: ['What the farm studies picked', 'bucket-plan/yield'],
    kit: ['How long kits take', 'kits/expect']
  },
  fix: {
    ...Object.fromEntries(fixStages.map(([id, title]) => [id, [title, `fix/${id}`]])),
    revive: [fixFor('revive')[1], `fix/${fixFor('revive')[0]}`],
    cracked: ['A cracked jar', 'fix/jars-cracked'],
    kit: ['No pins, dry caps, long stems', 'fix/fruiting']
  }
};
const kindNames = { do: 'Step by step', also: 'Also', recipe: 'Recipe', card: 'Bench card', why: 'Research', fix: 'Fix a problem' };

/* ---------- Each stage ---------- */
// For each thing you keep, by its stage: [the step its picture stands for, the step to do from there, and what goes
// beside it]. A step can say it in that stage's own words, as [step, words]. The recipe 'mix' is its species' own.
const plate = { recipe: 'agar', card: 'cleanup', fix: 'plate' };
const vault = { recipe: 'vault', card: 'bank', why: 'vials', fix: 'plate' };
const jar = { recipe: 'broth', card: 'pot', why: 'broth', fix: 'jars' };
const making = { ...jar, why: 'pot' };
const grain = { recipe: 'grain', card: 'grain', why: 'grain', fix: 'grain' };
const stages = {
  clone: { colonizing: ['clone', 'cleanup', { ...plate, why: 'clone' }], ready: ['cleanup', 'cleanup', { ...plate, why: 'clone' }] },
  cleanup: { colonizing: ['cleanup', 'bank', vault], ready: ['bank', 'bank', vault] },
  restart: {
    colonizing: ['restart', 'restart', { recipe: 'broth', why: 'wear', fix: 'revive' }],
    ready: ['dose', ['dose', 'Start Jar A from this dish'], { recipe: 'broth', why: 'wear', fix: 'plate' }]
  },
  dish: { colonizing: ['cleanup', 'cleanup', { ...plate, why: 'dishes' }], ready: ['cleanup', 'cleanup', { ...plate, why: 'dishes' }] },
  jarA: {
    prep: ['broth', 'broth', making],
    clear: ['broth', ['dose', 'Drop in a clean square of culture'], { ...jar, card: 'bank' }],
    colonizing: ['grow', 'grow', jar],
    ready: ['store', ['dose', 'Start Jar B from Jar A'], { also: 'store', ...jar }],
    old: ['store', 'restart', { ...jar, why: 'wear' }]
  },
  jarB: {
    prep: ['broth', 'broth', making],
    clear: ['broth', ['dose', 'Start it from Jar A'], jar],
    colonizing: ['grow', 'grow', { ...jar, recipe: 'grain', card: 'grain' }],
    ready: ['store', 'inject', { also: 'store', ...jar, recipe: 'grain', card: 'grain' }],
    old: ['store', 'renew', { ...jar, why: 'wear' }]
  },
  grain: {
    prep: ['soak', 'cook', { also: 'inject', ...grain }],
    soaking: ['soak', 'soak', { also: 'soakOnly', ...grain, why: 'moisture' }],
    drained: ['weigh', 'cook', { also: 'pro', ...grain, why: 'moisture' }],
    cooking: ['cook', 'cook', { also: 'pro', ...grain, fix: 'cracked' }],
    cooling: ['cool', 'cool', { also: 'inject', ...grain }],
    cooled: ['inject', 'inject', { ...grain, why: 'broth' }],
    colonizing: ['shake', 'shake', grain],
    ready: ['mix', 'mix', { also: 'heat', recipe: 'mix', card: 'pack', why: 'bucket', fix: 'grain' }]
  },
  bucket: {
    prep: ['heat', 'mix', { also: 'heat', recipe: 'mix', card: 'pack', why: 'heat', fix: 'colonizing' }],
    colonizing: ['colonize', 'colonize', { recipe: 'mix', card: 'pack', why: 'bucket', fix: 'colonizing' }],
    pinning: ['fruit', 'fruit', { also: 'conditions', why: 'fruit', fix: 'fruiting' }],
    fruiting: ['pick', 'pick', { also: 'fridge', recipe: 'skillet', why: 'yield', fix: 'fruiting' }],
    resting: ['rest', 'rest', { also: 'conditions', recipe: 'skillet', why: 'yield', fix: 'fruiting' }],
    finished: ['empty', 'empty', { also: 'spent' }]
  },
  kit: {
    waiting: ['open', 'mist', { card: 'clone', why: 'kit', fix: 'kit' }],
    pinning: ['kitPins', 'kitPins', { also: 'clone', card: 'clone', why: 'clone', fix: 'kit' }],
    fruiting: ['kitPick', 'kitPick', { also: 'fridge', recipe: 'skillet', why: 'fruit', fix: 'kit' }],
    resting: ['again', 'again', { also: 'fridge', recipe: 'skillet', why: 'kit', fix: 'kit' }],
    finished: ['spent', 'spent', {}]
  },
  bed: { any: ['bed', 'bed', { recipe: 'skillet', fix: 'kit' }] }
};
// The second culture's kit comes with its own instructions, and the plan gives it a step of its own.
stages.lionKit = { ...stages.kit, waiting: ['lionKit', 'lionKit', stages.kit.waiting[2]], resting: ['again', 'rest', stages.kit.resting[2]] };

// What a batch is here, and the stage it is at. Broth waits out its clear days before it can be inoculated, and a jar
// past its date is due for a fresh one: both are in what it expects next (nextUp).
const partOf = grow => {
  const kind = kindOf(grow);
  if (kind === 'plates') return ['clone', 'cleanup', 'restart'].includes(grow.role) ? grow.role : 'dish';
  if (kind === 'lc') return grow.role === 'jarA' ? 'jarA' : 'jarB';
  if (kind === 'kit') return secondCode(grow) ? 'lionKit' : 'kit';
  return kind === 'grain' ? 'grain' : isBucket(grow) || grow.method === 'Small test bag' ? 'bucket' : 'bed';
};
function stageOf(grow, up) {
  const kind = kindOf(grow), { stage } = grow;
  if (isClosed(grow)) return stage.toLowerCase();
  if (grainPrepActive(grow)) return grow.grainPrep.phase;
  if (kind === 'lc' && up?.key === 'replace') return 'old';
  if (kind === 'lc' && stage === 'Prep') return up?.key === 'control' && !up.tone ? 'prep' : 'clear';
  if (kind === 'kit' && stage === 'Pinning' && !grow.pins && !(grow.harvests ?? []).length) return 'waiting';
  return stage === 'Grain bag' || (kind === 'plates' && stage === 'Prep') ? 'colonizing' : stage.toLowerCase();
}

const stepOf = step => { const [id, words] = [step].flat(); return [id, words ?? steps[id][1], steps[id][2]]; };
// A page beside the step: one of its own kind, or another step.
const pageOf = (kind, id) => pages[kind][id] ?? steps[id].slice(1, 3);
const mixOf = grow => kindOf(grow) === 'lion' || secondCode(grow) ? 'lion' : 'oyster';
// { step: the board's step it is at, rows: [[kind, words, where]] }, in the order of kindNames.
function guideOf([, next, beside], mix) {
  const [id, words, where] = stepOf(next);
  const rows = Object.keys(kindNames).filter(kind => beside[kind]).map(kind => [kind, ...pageOf(kind, beside[kind] === 'mix' ? mix : beside[kind])]);
  return { step: steps[id][3] ?? id, rows: [['do', words, where], ...rows] };
}

// The links for a batch's stage, or null for one that is over with nothing left to do. Something running late points to
// its own row of Fix a problem, and says so.
export function batchGuide(grow, up = null) {
  const byStage = stages[partOf(grow)], stage = byStage[stageOf(grow, up)] ?? byStage.any;
  if (!stage) return null;
  const guide = guideOf(stage, mixOf(grow));
  if (!up?.tone || !up.key || up.key === 'replace') return guide;
  const [id, title] = fixFor(up.key), own = kindOf(grow) === 'kit';
  return { ...guide, late: up.tone === 'late', rows: guide.rows.map(row => row[0] === 'fix' && !own ? ['fix', title, `fix/${id}`] : row) };
}
// The page for one stage of a batch's journey, as its picture in the drawer links to: '' when it has none.
export function stagePage(grow, { key, phase }) {
  const byStage = stages[partOf(grow)], stage = byStage[phase ?? key];
  return stage ? stepOf(stage[0])[2] : '';
}
// The links for a vault entry: what it asks for next, or how to use one while it asks for nothing.
export const vaultGuide = (entry, up) => guideOf(['', { rebank: 'year', check: 'prove', prove: 'prove' }[up.key] ?? 'restart',
  { also: up.key && up.key !== 'rebank' ? 'restart' : 'prove', recipe: 'vault', card: 'bank', why: entry.type === 'slant' ? 'slants' : 'vials', fix: 'vault' }]);

// The links for what an Add form is about to put on the board, by what you have chosen in it so far. The broth form has
// its amounts in it already.
const adding = {
  dishes: v => [{ clone: 'clone', restart: 'restart' }[v.role] ?? 'cleanup', { recipe: 'agar', card: { clone: 'clone', restart: '' }[v.role] ?? 'cleanup' }],
  vault: () => ['bank', { recipe: 'vault', card: 'bank' }],
  broth: v => v.step === 'inoculated' ? ['dose', {}] : ['broth', { card: 'pot', why: 'pot' }],
  grain: v => [{ soaking: 'soak', inoculated: 'inject' }[v.step] ?? 'cook', { recipe: 'grain', card: 'grain' }],
  block: v => [v.step === 'packed' ? 'mix' : 'heat', { recipe: 'mix', card: 'pack' }],
  kit: v => secondCode({ strain: v.strain }) ? ['lionKit', { card: 'clone' }] : ['open', { card: 'clone' }]
};
export const addGuide = (what, v) => adding[what] ? guideOf(['', ...adding[what](v)], secondCode({ strain: v.strain }) ? 'lion' : 'oyster') : null;

/* ---------- On the page ---------- */
// A stage's links: its step by step across the top, then the rest a pair to a row.
export const guideBlock = guide => guide ? `<ul class="gp-guide" aria-label="How to do it">${guide.rows.map(([kind, words, where]) => {
  const late = kind === 'fix' && guide.late;
  return `<li class="is-${kind}${late ? ' is-late' : ''}"><a href="#${where}"><small>${late ? 'Not going to plan?' : kindNames[kind]}</small>${together(words)}</a></li>`;
}).join('')}</ul>` : '';

// Each lane's steps in order, and the recipes and research beside them: [step ids], [[its words, kind, page]].
const lanes = {
  vault: [['bank', 'prove', 'restart', 'year'], [['Recipe', 'recipe', 'vault'], ['Research', 'why', 'vials']]],
  dishes: [['clone', 'cleanup', 'bank', 'restart'], [['Recipe', 'recipe', 'agar'], ['Research', 'why', 'wear']]],
  broth: [['broth', 'dose', 'grow', 'store', 'renew'], [['Research', 'why', 'broth']]],
  grain: [['soak', 'cook', 'cool', 'inject', 'shake', 'mix'], [['Recipe', 'recipe', 'grain'], ['Research', 'why', 'moisture']]],
  blocks: [['drill', 'heat', 'mix', 'colonize'], [['Oyster recipe', 'recipe', 'oyster'], ['Lion’s mane recipe', 'recipe', 'lion'], ['Research', 'why', 'bucket']]],
  fruiting: [['open', 'fruit', 'pick', 'rest', 'empty'], [['Cook it', 'recipe', 'skillet'], ['Research', 'why', 'fruit']]]
};
// A lane's steps on the board, each a link, with the ones waiting on you marked: next holds their ids.
export function laneGuide(key, name, next = new Set()) {
  const [own, more] = lanes[key];
  const step = (id, i) => `<li><a href="#${steps[id][2]}"${next.has(id) ? ' class="is-next"' : ''}><b>${i + 1}</b> ${steps[id][0]}${next.has(id) ? '<span class="visually-hidden">, your next step here</span>' : ''}</a></li>`;
  return `<ul class="gp-ways" aria-label="${name}, step by step">${own.map(step).join('')}${more.map(([words, kind, id]) => `<li><a class="is-more" href="#${pageOf(kind, id)[1]}">${words}</a></li>`).join('')}</ul>`;
}

// Every stage and everything it can show, for the tests to walk: { stages, lanes, every address }.
export const guideMap = {
  stages, lanes,
  pages: [...new Set([...Object.values(steps).map(step => step[2]), ...Object.values(pages).flatMap(group => Object.values(group).map(page => page[1]))])]
};
