import { R } from './route.js';
import { grainPrepActive } from './grain-prep.js';
import { passageSeries } from './calc.js';
import { stages, methods, kindOf, isBucket, isClosed, kindRoles, methodText, stageLabel, stageName, stagesFor, statusOf, entryTubes, bankName, isBankEntry, pickedSource, routeStrain, sameStrain, secondCode, severalOf, sourceChain, sourceValue, strainOrParent, unitChoice, vesselOf } from './planner-model.js';

// The stored stage and method names live in planner-model.js, beside the kinds read from them.
export { stages, methods };
export const isBucketGrow = isBucket;
export const lossCauses = ['', 'Green mold', 'Bacteria or a sour smell', 'Never colonized', 'No pins', 'Dried out', 'Other'];
export const gramsPerPound = 453.59237;
export const usd = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
export const grams = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value) + ' g';
export const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const storageKey = 'mushroom-lab-v1';

export function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

export const displayDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

// Everything the site saves lives in one object. Older saves gain the newer fields with defaults.
export function withDefaults(saved = {}) {
  const state = { version: 1, grows: [], read: {}, shopping: {}, tasks: {}, purchaseQuantities: {}, bank: [], trials: [], backupAt: '', backupMark: '', have: {}, listVariant: '', listHideHave: false, storeStart: '', storeSort: '', ...saved };
  state.plan = { arrival: '', done: {}, loops: {}, skipped: {}, ...(saved.plan ?? {}) };
  state.plan.done ??= {};
  state.plan.loops ??= {};
  state.plan.skipped ??= {};
  // Until 2026-12-23 the date was saved even when an iPhone had only shown the file, so without its mark (backup.js) it
  // doesn't count.
  if (!state.backupMark) state.backupAt = '';
  return state;
}

export function initialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.version === 1 && Array.isArray(saved.grows)) return withDefaults(saved);
  } catch {
    // The guide remains usable when storage is unavailable.
  }
  return withDefaults();
}

export function saveState(state) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

// Daily care by stage, written for the drilled bucket.
export const stageTasks = {
  'Grain bag': [`Check the jars at ${R.grain.colonizeF} °F for white growth spreading from the injection points`, `Shake each jar once it is ${R.grain.massage}`],
  Colonizing: [`Check the bucket sits at ${R.bucket.colonizeF} °F under its loose clear bag, out of the sun`, 'Look into a few holes for white growth, and for any green'],
  Pinning: [`Mist under the bag ${R.bucket.mist} once pins show`, 'Give fresh air: if stems look long and caps small, open the bag more'],
  Fruiting: [`Mist ${R.bucket.mist}; aim for ${R.bucket.humidity} humidity`, 'Cut clusters at the bucket wall as cap edges start to flatten, then weigh them'],
  Resting: ['Keep misting under the bag between flushes', 'Watch the holes for the next pins'],
  Lost: ['Bag the contents and bin them outdoors; wash the bucket before reuse']
};
const lionBucketTasks = {
  ...stageTasks,
  Colonizing: [`Keep the bucket around ${R.bucketPlan.colonizeF} °F with the clear cover loose. Check the side holes for growth`],
  Pinning: ['Give the pins indirect light and fresh air, and mist the cover if it is drying'],
  Fruiting: ['Check under the cover morning and evening', 'Harvest when teeth have developed and the head is still firm and pale, then weigh it']
};
// The parent's ready-to-fruit kit, in the run sheet's words (today.js).
const kitTasks = {
  ...stageTasks,
  Pinning: [`Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`, 'Keep the kit in its box, in indirect light and out of direct sun'],
  Fruiting: [`Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`, `Twist clusters off at the base when the caps are ${R.kit.capIn} inches across, then weigh them`],
  Resting: ['For a bonus crop, repeat the set-up on the other side of the bag: cut, scratch, soak, mist', 'Watch where you scratched for new pins']
};
// The second culture's kit, in the plan's words for it (plan.js): the oyster kit's sprays and cap size are not its. Its
// own instructions carry it until pins show, and once it fruits, every pick is weighed. From its first pins until the
// board has clone plates of its strain, it also asks for the clone (secondKitCare).
const followKit = 'Fruit it as its instructions say';
const keepCool = `Keep it cool and humid: ${R.second.fruitF} °F and ${R.second.humidity} humidity`;
const secondKitTasks = { Pinning: [followKit, keepCool], Fruiting: [keepCool, 'Weigh every pick'], Resting: [followKit] };
const cloneHead = 'Clone a young, firm head before its spines lengthen';
// Grain jars, broth and plates have a daily job only while they grow, in the guide's words (the bench and methods
// page for broth, the clone day and clean-up cards for plates). Nothing on the board has one in prep or once ready.
const grainTasks = { 'Grain bag': stageTasks['Grain bag'], Colonizing: stageTasks['Grain bag'] };
const brothTasks = { Colonizing: [`Keep it at ${R.grain.colonizeF} °F and look for white clouds or strands of mycelium in clear broth`, 'Leave a new jar still until the first wisps show; after that, swirl it gently once a day without splashing the filter'] };
const plateTasks = {
  clone: { Colonizing: ['Look at the plates daily, without opening them: white, fuzzy growth leaving the tissue', 'Shiny, wet, colored or green on a plate means that plate or piece is contaminated: clean up from the best one'] },
  other: { Colonizing: ['Look at the plates daily, without opening them, for even white growth', 'Anything else growing: repeat the transfer from the cleanest edge'] }
};
// A grow bag of either species: the bucket's jobs, for a container with no holes until you cut them. The cuts are the ones
// the bucket handbook's sources make in a block's bag (nsLionSheet, ffLionBlocks, stages).
const bagTasks = {
  ...stageTasks,
  Colonizing: [`Keep the bag at ${R.bucketPlan.colonizeF} °F, out of the sun`, 'Look through the plastic for white growth, and for any green', 'Once it’s white all over, cut three or four X’s about an inch wide in its sides, for the mushrooms to come out of'],
  Pinning: [`Mist around the cuts ${R.bucket.mist} once pins show`, 'Give fresh air: long stems and small caps mean it needs more'],
  Resting: ['Keep misting around the cuts between flushes', 'Watch the cuts for the next pins'],
  Lost: ['Close the bag and bin it outdoors, unopened']
};
// The daily jobs for a batch at its stage: [the job's id for the day's ticks, its words]. A job's id is its batch, its
// stage and its place in the stage's list, so a tick made earlier in the day stays on its job.
export function careTasks(state, grow) {
  const kind = kindOf(grow);
  if (grow.stage === 'Prep') return [];
  if (kind === 'kit' && secondCode(grow)) return secondKitCare(state, grow);
  const bag = vesselOf(grow) === 'bag', words = task => bag && kind === 'grain' ? task.replace('the jars', 'the bags').replace('each jar', 'each bag') : task;
  if (bag && isBucket(grow)) {
    const byStage = kind === 'lion' ? { ...bagTasks, Pinning: lionBucketTasks.Pinning, Fruiting: lionBucketTasks.Fruiting } : bagTasks;
    return (byStage[grow.stage] ?? []).map((task, index) => [`${grow.id}-${grow.stage}-${index}`, task.replace('bucket wall', 'bag')]);
  }
  const byStage = kind === 'lion' ? lionBucketTasks : kind === 'kit' ? kitTasks : kind === 'grain' ? grainTasks : kind === 'lc' ? brothTasks
    : kind === 'plates' ? plateTasks[grow.role === 'clone' ? 'clone' : 'other'] : stageTasks;
  // Grain is shaken once, so that job goes with it: it is the last of the list, and the others keep their ids.
  const list = byStage[grow.stage] ?? [], tasks = kind === 'grain' && grow.shaken ? list.slice(0, 1) : list;
  return tasks.map((task, index) => [grow.id + '-' + grow.stage + '-' + index, words(task)]);
}

// The second culture's kit: its stage's jobs, without following its instructions once pins show, and from the day they
// do (or it fruits or rests) the clone, until the board has clone plates of its strain, open or closed. The clone's id
// is its own, not a place in the list, and the jobs keep their places as it or the instructions come and go.
function secondKitCare(state, grow) {
  const pinned = grow.stage === 'Pinning' ? Boolean(grow.pins) : grow.stage === 'Fruiting' || grow.stage === 'Resting';
  const jobs = (secondKitTasks[grow.stage] ?? []).map((task, index) => [grow.id + '-' + grow.stage + '-' + index, task])
    .filter(([, task]) => !(grow.stage === 'Pinning' && pinned && task === followKit));
  const cloned = (state.grows ?? []).some(other => kindOf(other) === 'plates' && other.role === 'clone' && sameStrain(strainOrParent(other), strainOrParent(grow)));
  return pinned && !cloned ? [...jobs, [grow.id + '-' + grow.stage + '-clone', cloneHead]] : jobs;
}

export const yieldOf = grow => grow.harvests.reduce((total, flush) => total + flush.weight, 0);

// A date window as text: one date, "Mar 5 to Mar 19, 2027" within a year, or "Dec 29, 2026 to Jan 12, 2027" across one.
export const monthDay = iso => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const windowText = (from, to) => from === to ? displayDate(from)
  : `${from.slice(0, 4) === to.slice(0, 4) ? monthDay(from) : displayDate(from)} to ${displayDate(to)}`;
// A milestone's window before the date it counts from exists: "1–3 weeks after packing", or "3 days after ..." for one
// day, in the singular when it is one: "1 day after ...". One due by a date reads "within 3 weeks of plating".
export const spanText = ({ span: [low, high], unit, after, by }) => `${by ? 'within ' : ''}${low === high ? low : `${low}–${high}`} ${low === high && low === 1 ? unit.replace(/s$/, '') : unit} ${by ? 'of' : 'after'} ${after}`;
// A milestone's window as dates: one date, about that date for one judged by eye, by that date for one due by it, or a
// window.
export const whenText = ({ from, to, byEye, by }) => by ? `by ${displayDate(to)}` : byEye ? `about ${displayDate(from)}` : windowText(from, to);

// The next thing a batch expects, in a few words, for Today's care list: "first flush expected
// Mar 5, 2027 to Mar 19, 2027", "ready for the clean-up transfer about Mar 5, 2027" or "grown clean for Jar A by Mar 5,
// 2027" for one judged by eye, or, once that window has passed with nothing recorded, when it was due. First pins are
// what record a bucket as colonized, so a late one says so. Only the label's first letter is lowered, so "New Jar B"
// reads "new Jar B".
export function expectText(next) {
  if (!next) return '';
  const what = next.key === 'colonized' ? 'fully colonized' : next.label.charAt(0).toLowerCase() + next.label.slice(1);
  if (next.timing === 'late') return `${what} expected by ${displayDate(next.to)}, ${next.key === 'colonized' ? 'and no pins' : 'nothing'} recorded yet`;
  if (next.byEye && next.from) return `${what} ${whenText(next)}`;
  return `${what} expected ${next.from ? windowText(next.from, next.to) : spanText(next)}`;
}

// A select's options. label gives the words shown for a value; a value shown in other words carries its own value.
function options(values, selected, label = value => value) {
  return values.map(value => '<option' + (label(value) !== value ? ' value="' + escape(value) + '"' : '') + (value === selected ? ' selected' : '') + '>' + escape(label(value)) + '</option>').join('');
}

export function numberInput(name, value = '', extra = '') {
  return '<input type="number" name="' + name + '" min="0" max="1000000" step="any" value="' + escape(value) + '" ' + extra + '>';
}

// Codes from the bank log, offered as suggestions in the culture field.
const cultureCodes = state => [...new Set([`${R.parent.code} · P0 · kit`, `${R.second.code} · P0 · kit`, ...state.bank.map(entry => [entry.code || entry.strain, 'P' + entry.generation, entry.type === 'water' ? 'W' : entry.type === 'slant' ? 'S' : entry.type.toUpperCase()].join(' · '))])];

// Under a batch in a Made from list, each of its dishes, jars or bags by its label, so you can say exactly which one it
// was: "Clone plates: PL2 · PO1 P1 12/21 B". Only for a batch of several. Ones already used up or gone bad are left out
// unless one of them is the choice, or `all` asks for them.
export const unitOptions = (grow, selected, { all = false, attrs = '' } = {}) => severalOf(grow)
  .map(unit => ({ ...unit, value: `${grow.id}:${unit.n}` })).filter(unit => all || !unit.state || unit.value === selected)
  .map(unit => `<option value="${escape(unit.value)}"${attrs}${unit.value === selected ? ' selected' : ''}>${escape(`${grow.name}: ${unitChoice(unit)}`)}</option>`).join('');

// The Made from select: nothing, every other batch, then every bank entry. A batch made from this one, at any remove,
// isn't offered, so a chain can't loop back on itself.
function sourceSelect(state, grow, selected = '') {
  const own = grow?.id, [source, n] = pickedSource(state, selected);
  const madeFromThis = other => own && sourceChain(state, other).some(item => item.id === own);
  const batches = state.grows.filter(other => other.id !== own && !madeFromThis(other));
  const broth = kindOf(grow) === 'lc';
  const units = source && (isBankEntry(source) ? (broth ? entryTubes(source) : []) : severalOf(source));
  const shown = units?.some(unit => unit.n === n) ? selected : source?.id ?? '';
  const option = (value, label) => `<option value="${escape(value)}"${value === shown ? ' selected' : ''}>${escape(label)}</option>`;
  const bankOptions = entry => {
    const label = `${bankName(entry)} · P${entry.generation} · banked ${displayDate(entry.banked)}`;
    return option(entry.id, label) + (broth ? entryTubes(entry).map(tube => option(`${entry.id}:${tube.n}`, `${label} · ${unitChoice(tube)}`)).join('') : '');
  };
  return `<select name="source">${option('', 'Nothing recorded')}
    ${batches.length ? `<optgroup label="Batches">${batches.map(other => option(other.id, `${other.name} · ${stageLabel(other)}${other.passage !== null && other.passage !== undefined && other.passage !== '' ? ' · P' + other.passage : ''}`) + unitOptions(other, shown, { all: true })).join('')}</optgroup>` : ''}
    ${state.bank.length ? `<optgroup label="Bank log">${state.bank.map(bankOptions).join('')}</optgroup>` : ''}
  </select>`;
}

// The fields a batch's Edit form shows besides the ones every batch has (name, strain, method, stage, started, made
// from, P number, cost, loss and notes), by its kind. 'older' is the older free-text lineage (the culture, and the
// Jar A and Jar B it came through), shown on a bucket only when it has them; a method the board has no cards for
// keeps every field it always had. A field a form doesn't show keeps what was saved in it.
const kindFields = {
  bucket: ['vessel', 'prepared', 'packed', 'pins', 'older', 'dry', 'expected'],
  kit: ['pins', 'expected'],
  grain: ['vessel', 'prepared', 'shaken', 'ready', 'bucket', 'count', 'control', 'dry'],
  lc: ['role', 'prepared', 'ready'],
  plates: ['role', 'ready', 'count'],
  other: ['prepared', 'packed', 'pins', 'culture', 'older', 'dry', 'expected']
};
const fieldsKind = kind => kind === 'oyster' || kind === 'lion' ? 'bucket' : kindFields[kind] ? kind : 'other';
// Each date's words by kind: what starting, prep and ready mean for it.
const startedWords = {
  kit: 'kit opened', grain: 'inoculated, or made if in Prep', lc: 'inoculated, or made if in Prep', plates: 'cloned, transferred or plated',
  other: 'inoculated, cloned, kit opened or pellets heated'
};
const preparedWords = { bucket: 'Pellets heated', lc: 'Broth made' };

// A batch's Edit form, or the Add form with no batch. draft holds what the form showed when its Method changed, so
// app.js can draw it again with the new kind's fields and what you had typed.
export function growForm(state, grow, draft = {}) {
  const today = localDate();
  const id = grow?.id ?? 'new';
  const shown = { ...grow, ...draft };
  const method = shown.method ?? 'Oyster bucket';
  const kind = kindOf({ method }), set = fieldsKind(kind);
  const has = field => kindFields[set].includes(field);
  const value = field => escape(shown[field] ?? '');
  const date = (field, label, limit = true) => `<label>${label} <input name="${field}" type="date"${limit ? ` max="${today}"` : ''} value="${value(field)}"></label>`;
  // The older free-text lineage fields show only on a batch that has them; Made from replaces them. A method the board
  // has no cards for keeps its culture field.
  const older = [['culture', 'Culture it came from', R.bank.label], ['jarA', 'Jar A it came through', 'Jar A · P4 · started date'], ['jarB', 'Jar B it came through', 'Jar B · P5 · started date']]
    .filter(([field]) => (field === 'culture' && has('culture')) || (has('older') && grow?.[field]));
  const stageList = stagesFor(kind, grow?.stage ?? '');
  const stage = stageList.includes(shown.stage) ? shown.stage : kind === 'kit' ? 'Pinning' : 'Colonizing';
  // A bucket starts the day its pellets are heated, which its own date field holds too; one saved before the board
  // started the day its grain was injected.
  const started = set === 'bucket' ? (!grow || grow.prepared || grow.stage === 'Prep' ? 'Started' : 'Started (grain injected)') : `Started (${startedWords[set]})`;
  const dry = set === 'grain' ? 'Dry rye (g)' : set === 'bucket' ? 'Dry pellets (g)' : 'Dry pellets or rye (g)';
  const fields = [
    `<label>Batch name <input name="name" required maxlength="80" placeholder="Bucket 1" value="${value('name')}"></label>`,
    `<label>Strain <input name="species" required maxlength="80" value="${escape(shown.species ?? R.parent.name)}"></label>`,
    `<label>Method <select name="method">${options(methods, method, methodText)}</select></label>`,
    has('vessel') ? `<label>In <select name="vessel">${options(['', 'bag'], shown.vessel ?? '', vessel => set === 'grain' ? (vessel ? 'Bags' : 'Quart jars') : vessel ? 'A bag' : 'A bucket')}</select></label>` : '',
    has('role') ? `<label>Role on the route <select name="role">${options(['', ...kindRoles[kind]], shown.role ?? '', role => roles[role] ?? 'None')}</select></label>` : '',
    `<label>Stage <select name="stage">${options(stageList, stage, item => stageName(item, kind))}</select></label>`,
    `<label>${started} <input name="started" type="date" required max="${today}" value="${escape(shown.started ?? today)}"></label>`,
    has('prepared') ? date('prepared', preparedWords[set] ?? 'Prep began') : '',
    has('packed') ? date('packed', 'Bucket packed') : '',
    has('pins') ? date('pins', 'First pins') : '',
    has('shaken') ? date('shaken', 'Shaken') : '',
    has('ready') ? date('ready', set === 'grain' ? 'Fully white' : 'Marked ready') : '',
    `<label>Made from ${sourceSelect(state, grow, draft.source ?? sourceValue(grow))}</label>`,
    set === 'lc' ? `<label>Outside source name <input name="culture" maxlength="120" value="${value('culture')}" placeholder="Purchased syringe or label on a jar"></label>` : '',
    ...older.map(([field, label, placeholder]) => field === 'culture'
      ? `<label>${label} <input name="culture" maxlength="60" list="culture-codes-${id}" placeholder="${placeholder}" value="${value('culture')}"><datalist id="culture-codes-${id}">${cultureCodes(state).map(code => `<option value="${escape(code)}">`).join('')}</datalist></label>`
      : `<label>${label} <input name="${field}" maxlength="40" placeholder="${placeholder}" value="${value(field)}"></label>`),
    `<label>P number (${set === 'bucket' ? 'its grain’s' : 'transfers from the mushroom you cloned'}) <input name="passage" type="number" min="0" max="99" step="1" value="${value('passage')}"></label>`,
    has('bucket') ? `<label>Grain for bucket <select name="bucket">${options(['', ...R.bucketPlan.buckets], shown.bucket ?? '', bucket => bucket || 'None')}</select></label>` : '',
    has('count') ? `<label>${set === 'grain' ? 'How many, without the control' : 'How many dishes'} <input name="count" type="number" min="1" max="99" step="1" value="${value('count')}"></label>` : '',
    has('control') ? `<label>Control, never inoculated <select name="control">${options(['', 'yes'], shown.control ? 'yes' : '', control => control ? 'One' : 'None')}</select></label>` : '',
    has('dry') ? `<label>${dry} ${numberInput('dry', shown.dry ?? '')}</label>` : '',
    `<label>Total batch cost ($) ${numberInput('cost', shown.cost ?? '')}</label>`,
    has('expected') ? date('expected', 'Planned next harvest', false) : '',
    `<label>If lost, the cause <select name="loss">${options(lossCauses, shown.loss ?? '')}</select></label>`,
    `<label>Notes <textarea name="notes" maxlength="1500" rows="2" placeholder="Water added, room temperature, anything unusual">${value('notes')}</textarea></label>`
  ];
  return `<form data-form="grow" ${grow ? 'data-id="' + grow.id + '"' : ''}>
    <div class="fields">
      ${fields.filter(Boolean).join('\n      ')}
    </div>
    <p class="help">The P number counts transfers from the mushroom you cloned, which is P0 like the kit it grew on: the clone plates P1, the clean-up plates and the vault P2, the first Jar A P3, Jar B P4 and its grain P5. After a restart the plate is one more than its vial, P3, then Jar A P4, Jar B P5 and their grain P6. A bucket takes its grain’s number.${has('role') ? ' Role on the route tells the board which jar (Jar A or Jar B) or which plates (clone, clean-up or restart) this is.' : ''} The board fills in Made from, the strain and the P number when you clone, plate, inoculate, pack or bank; change them here if it guessed wrong.</p>
    <div class="form-actions"><button class="button" type="submit"${grow ? ` aria-label="Save changes to ${escape(grow.name)}"` : ''}>${grow ? 'Save changes' : 'Add batch'}</button></div>
  </form>`;
}

// Grams per kilogram of dry pellets for each bucket, labeled with its transfer count, so a
// culture losing vigor shows as a falling line.
export function passageChart(grows) {
  const points = passageSeries(grows).filter(point => point.perKg !== null || point.grams > 0);
  if (points.length < 1) return `<p class="help">Once a bucket has a harvest and its dry pellet weight, each one appears here with its transfer count. A falling line across buckets from the same culture is the first sign the working line needs a restart from the vault.</p>`;
  const value = point => point.perKg ?? point.grams;
  const unit = points.every(point => point.perKg !== null) ? 'g per kg dry pellets' : 'grams harvested';
  const max = Math.max(...points.map(value)) || 1;
  const w = 640, h = 220, left = 48, bottom = 180, barW = Math.min(56, (w - left - 16) / points.length - 12);
  const x = i => left + 12 + i * ((w - left - 16) / points.length);
  const y = v => bottom - (v / max) * 150;
  return `<figure class="passage-chart"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Harvest per bucket, ${unit}, labeled with transfer count">
    <line x1="${left}" y1="${bottom}" x2="${w - 8}" y2="${bottom}" class="pc-axis"/>
    ${points.map((point, i) => `<g><rect x="${x(i).toFixed(1)}" y="${y(value(point)).toFixed(1)}" width="${barW.toFixed(1)}" height="${(bottom - y(value(point))).toFixed(1)}" rx="4" class="pc-bar"/>
      <text x="${(x(i) + barW / 2).toFixed(1)}" y="${(y(value(point)) - 6).toFixed(1)}" text-anchor="middle" class="pc-value">${Math.round(value(point))}</text>
      <text x="${(x(i) + barW / 2).toFixed(1)}" y="${bottom + 16}" text-anchor="middle" class="pc-label">${point.passage !== null && point.passage !== '' ? 'P' + point.passage : '—'}</text>
      <text x="${(x(i) + barW / 2).toFixed(1)}" y="${bottom + 31}" text-anchor="middle" class="pc-name">${escape(point.name).slice(0, 12)}</text></g>`).join('')}
  </svg><figcaption>Harvest per bucket in ${unit}, oldest first, with the transfer count of each bucket’s grain underneath.</figcaption></figure>
  <div class="table-wrap"><table class="oyster-table"><caption>The same numbers as a table</caption><thead><tr><th scope="col">Batch</th><th scope="col">Started</th><th scope="col">Transfers</th><th scope="col">Harvest</th><th scope="col">g per kg dry</th></tr></thead>
  <tbody>${points.map(point => `<tr><th scope="row">${escape(point.name)}</th><td>${displayDate(point.started)}</td><td>${point.passage !== null && point.passage !== '' ? 'P' + point.passage : '—'}</td><td>${grams(point.grams)}</td><td>${point.perKg !== null ? Math.round(point.perKg) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
}

// Daily care for each active batch with a daily job or something expected now or late, by stage, under the next thing
// it expects. A batch with neither, such as broth cooling or a jar ready in the fridge, is left off. Shown on Today.
export function renderCare(state) {
  const today = localDate();
  const active = state.grows.filter(grow => !isClosed(grow));
  if (!active.length) return '<div class="panel"><p>Add your kit, dishes, jars or bucket to the <a href="#grows">grow planner</a> to see their daily care here.</p></div>';
  const checked = state.tasks[today] ?? {};
  const listed = active.map(grow => ({ grow, tasks: careTasks(state, grow), next: statusOf(grow, today).next }))
    .filter(({ tasks, next }) => tasks.length || next?.timing === 'due' || next?.timing === 'late');
  if (!listed.length) return '<div class="panel"><p>Nothing in the <a href="#grows">grow planner</a> has a daily job or anything expected today.</p></div>';
  const all = listed.flatMap(({ tasks }) => tasks);
  const completed = all.filter(([id]) => checked[id]).length;
  return `<section class="stack"><div class="panel"><h3>${displayDate(today)}</h3><p id="task-count">${completed} of ${all.length} tasks complete</p><progress id="task-progress" aria-label="Daily care progress" value="${completed}" max="${all.length}"></progress></div>
    ${listed.map(({ grow, tasks, next }) => {
      const planned = grow.expected && grow.expected >= today ? `harvest planned ${displayDate(grow.expected)}` : '';
      const line = [escape(stageLabel(grow)), expectText(next), planned].filter(Boolean).join(' · ');
      return `<article class="record"><h3><a href="#grows/${grow.id}">${escape(grow.name)}</a></h3>
        <p>${line}</p>
        ${tasks.map(([id, label]) => `<label class="inline"><input type="checkbox" data-task="${id}" ${checked[id] ? 'checked' : ''}> ${label}</label>`).join('')}</article>`;
    }).join('')}</section>`;
}

// The weigh-out sheet's fields: grams actually used, each a number or null. A grain card's prep list weighs only the
// dry rye, into dry; a form saves just the fields it has.
const weighFields = ['dry', 'waterG', 'spawnG', 'packedG'];
// The Edit form's newer fields, each optional: a blank one is removed from the batch, and one the form doesn't send
// (one its kind doesn't show, or an older copy of the page) is left as it was.
const optionalFields = ['prepared', 'shaken', 'ready', 'source', 'sourceUnit', 'role', 'bucket', 'count', 'vessel', 'control'];
// Each role on the route by name (the roles each kind can take are in planner-model.js).
export const roles = { jarA: 'Jar A', jarB: 'Jar B', clone: 'Clone plates', cleanup: 'Clean-up plates', restart: 'Restart plate' };

// Every journal form, on plain values, so tests can run it in Node: a batch ('grow'), a harvest ('harvest') or a
// bucket's weigh-out sheet ('weigh'). Returns the status message; app.js re-renders the page on one ending in
// "saved.", "added." or "updated.".
export function saveJournal(state, { form, id, values }) {
  const existing = state.grows.find(grow => grow.id === id);
  if (form === 'weigh') {
    if (!existing) return 'That batch is no longer saved here. Reload the page.';
    const sent = weighFields.filter(name => name in values);
    const weights = sent.map(name => values[name] === '' || values[name] === null ? null : Number(values[name]));
    if (weights.some(weight => weight !== null && !(weight >= 0))) return 'A weight can’t be negative. Leave a box blank if you haven’t weighed it.';
    sent.forEach((name, i) => { existing[name] = weights[i]; });
    return 'Weights saved.';
  }
  if (form === 'harvest') {
    if (!existing || !values.date || values.date < existing.started || values.date > localDate() || !(Number(values.weight) > 0)) return 'Check the harvest date and enter a positive weight.';
    const flush = values.flush === '' || values.flush === undefined ? null : Number(values.flush);
    if (flush !== null && !(Number.isInteger(flush) && flush >= 1)) return 'Enter the flush as a whole number, 1 or more.';
    const note = String(values.note ?? '').trim().slice(0, 200);
    existing.harvests.push({ id: crypto.randomUUID(), date: values.date, weight: Number(values.weight), ...(flush ? { flush } : {}), ...(note ? { note } : {}) });
    existing.harvests.sort((a, b) => a.date.localeCompare(b.date));
    if (existing.expected && values.date >= existing.expected) existing.expected = '';
    if (existing.stage === 'Pinning' || existing.stage === 'Colonizing' || existing.stage === 'Resting') {
      existing.stage = 'Fruiting';
      // The planner's undo would put back the stage before this pick, so it goes.
      delete existing.undo;
    }
    return 'Harvest saved.';
  }
  if (existing?.grainPrep && values.method !== existing.method) return 'The timed grain log belongs to a grain batch. Add a different batch for another method.';
  if (existing && grainPrepActive(existing) && !values.loss && values.stage !== 'Prep' && !['Lost', 'Finished'].includes(values.stage)) return 'Use the timed grain preparation steps to record inoculation after cooling.';
  if (existing?.grainPrep && values.method === existing.method && (('dry' in values && Number(values.dry) !== existing.grainPrep.dryG) || (values.prepared && values.prepared !== existing.prepared) || (values.started && values.started !== existing.started))) return 'Dry weight and prep start are part of the timed grain log; use its undo if a step needs correcting.';
  const name = values.name.trim();
  // One of the two cultures, however it was typed, is saved in the route's spelling.
  const species = routeStrain(values.species);
  if (!name || !species) return 'Enter a batch name and strain.';
  if (values.expected && values.expected < values.started) return 'The planned harvest must be on or after the start date.';
  if (values.prepared && values.prepared > values.started) return 'Prep can’t begin after the start date.';
  if (values.packed && values.packed < values.started) return 'The bucket can’t be packed before its start date.';
  if (values.ready && values.ready < values.started) return 'It can’t be ready before its start date.';
  if (values.shaken && values.shaken < values.started) return 'Grain can’t be shaken before it was inoculated.';
  if (values.pins && values.packed && values.pins < values.packed) return 'Pins can’t appear before the bucket was packed.';
  if (existing?.harvests.some(flush => flush.date < values.started)) return 'The start date must be on or before the first logged harvest.';
  if (values.count && !(Number.isInteger(Number(values.count)) && Number(values.count) >= 1)) return 'Enter how many as a whole number, 1 or more.';
  if ('source' in values) {
    const [source, n] = pickedSource(state, values.source);
    if (values.source && (!source || source.id === id || (existing && sourceChain(state, source).some(item => item.id === id)))) return 'Choose what it was made from again: that one can’t be its source.';
    // Older forms send the entry alone. Keep its tube number while that entry is still selected.
    const tube = isBankEntry(source) && source.id === existing?.source ? existing.sourceUnit : null;
    values = { ...values, source: source?.id ?? '', sourceUnit: n ?? tube ?? '' };
  }
  const number = value => value === '' || value === undefined ? null : Number(value);
  // A field the form didn't send, because the batch's kind doesn't show it, keeps what was saved, or for a new batch
  // starts empty, so a field hidden when the Method changed carries nothing into the save.
  const sent = (field, read, empty) => field in values ? read(values[field]) : existing?.[field] ?? empty;
  const text = value => String(value ?? '').trim();
  const grow = {
    id: existing?.id ?? crypto.randomUUID(),
    harvests: existing?.harvests ?? [],
    name, species, method: values.method, stage: values.loss ? 'Lost' : values.stage,
    started: values.started, packed: sent('packed', value => value ?? '', ''), pins: sent('pins', value => value ?? '', ''), expected: sent('expected', value => value ?? '', ''),
    culture: sent('culture', text, ''), jarA: sent('jarA', text, ''), jarB: sent('jarB', text, ''), passage: number(values.passage), loss: values.loss ?? '',
    cost: number(values.cost), dry: sent('dry', number, null), notes: values.notes.trim(),
    vendor: existing?.vendor ?? ''
  };
  const target = existing ?? grow;
  // The planner's undo puts back a stage, dates and whatever else its move changed, so an edit that changes any of them
  // makes it stale.
  const watched = ['stage', 'packed', 'pins', ...Object.keys(existing?.undo?.before ?? {}), ...(existing?.undo?.added ?? [])];
  const after = { ...target, ...grow };
  // A role is one its kind can take: a jar is Jar A or Jar B, plates the clone, clean-up or restart plates. A batch moved
  // to another kind drops a role its new kind can't take.
  const rolesHere = kindRoles[kindOf({ method: values.method })] ?? [];
  for (const field of optionalFields) {
    const value = values[field];
    if (value === undefined) continue;
    if (value === '' || (field === 'role' && !rolesHere.includes(value)) || (field === 'bucket' && !R.bucketPlan.buckets.includes(value)) || (field === 'vessel' && value !== 'bag')) delete after[field];
    else after[field] = field === 'count' || field === 'sourceUnit' ? Number(value) : field === 'control' ? true : value;
  }
  if ('role' in after && !rolesHere.includes(after.role)) delete after.role;
  const moved = existing && watched.some(field => (after[field] ?? '') !== (existing[field] ?? ''));
  if (existing) {
    for (const field of optionalFields) if (!(field in after)) delete existing[field];
    Object.assign(existing, after);
  } else state.grows.unshift(after);
  if (moved) delete existing.undo;
  return existing ? 'Batch updated.' : 'Batch added.';
}

// A journal form on the page: its data-form, its batch's id and its fields.
export function submitJournal(form, state) {
  return saveJournal(state, { form: form.dataset.form, id: form.dataset.id, values: Object.fromEntries(new FormData(form)) });
}
