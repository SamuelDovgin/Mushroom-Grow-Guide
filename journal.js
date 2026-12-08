import { R } from './route.js';
import { passageSeries } from './calc.js';
import { stages, methods, kindOf, isBucket, isClosed, stageLabel, stageText, statusOf } from './planner-model.js';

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
  const state = { version: 1, grows: [], read: {}, shopping: {}, tasks: {}, purchaseQuantities: {}, bank: [], trials: [], backupAt: '', have: {}, listVariant: '', listHideHave: false, storeStart: '', storeSort: '', ...saved };
  state.plan = { arrival: '', done: {}, loops: {}, skipped: {}, ...(saved.plan ?? {}) };
  state.plan.done ??= {};
  state.plan.loops ??= {};
  state.plan.skipped ??= {};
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
// A ready-to-fruit kit, in the run sheet's words (today.js).
const kitTasks = {
  ...stageTasks,
  Pinning: [`Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`, 'Keep the kit in its box, in indirect light and out of direct sun'],
  Fruiting: [`Mist under the flaps twice a day, ${R.kit.sprays} sprays each time`, `Twist clusters off at the base when the caps are ${R.kit.capIn} inches across, then weigh them`],
  Resting: ['For a bonus crop, repeat the set-up on the other side of the bag: cut, scratch, soak, mist', 'Watch where you scratched for new pins']
};

export const yieldOf = grow => grow.harvests.reduce((total, flush) => total + flush.weight, 0);

// A date window as text: one date, "Mar 5 to Mar 19, 2027" within a year, or "Dec 29, 2026 to Jan 12, 2027" across one.
const monthDay = iso => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
export const windowText = (from, to) => from === to ? displayDate(from)
  : `${from.slice(0, 4) === to.slice(0, 4) ? monthDay(from) : displayDate(from)} to ${displayDate(to)}`;
// A milestone's window before the date it counts from exists: "1–3 weeks after packing".
export const spanText = ({ span: [low, high], unit, after }) => `${low === high ? low : `${low}–${high}`} ${unit} after ${after}`;

// The next thing a batch expects, in a few words, for its card in My grows and Today's care list: "first flush expected
// Mar 5, 2027 to Mar 19, 2027", or, once that window has passed with nothing recorded, when it was due. First pins
// are what record a bucket as colonized, so a late one says so.
export function expectText(next) {
  if (!next) return '';
  const what = next.key === 'colonized' ? 'fully colonized' : next.label.toLowerCase();
  if (next.timing === 'late') return `${what} expected by ${displayDate(next.to)}, ${next.key === 'colonized' ? 'and no pins' : 'nothing'} recorded yet`;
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

export function growForm(state, grow) {
  const today = localDate();
  const id = grow?.id ?? 'new';
  return `<form data-form="grow" ${grow ? 'data-id="' + grow.id + '"' : ''}>
    <div class="fields">
      <label>Batch name <input name="name" required maxlength="80" placeholder="Bucket 1" value="${escape(grow?.name)}"></label>
      <label>Strain <input name="species" required maxlength="80" value="${escape(grow?.species ?? R.parent.name)}"></label>
      <label>Method <select name="method">${options(methods, grow?.method ?? 'Oyster bucket')}</select></label>
      <label>Stage <select name="stage">${options(stages, grow?.stage ?? 'Grain bag', stageText)}</select></label>
      <label>Started (grain injected or kit opened) <input name="started" type="date" required max="${today}" value="${grow?.started ?? today}"></label>
      <label>Bucket packed <input name="packed" type="date" max="${today}" value="${grow?.packed ?? ''}"></label>
      <label>First pins <input name="pins" type="date" max="${today}" value="${grow?.pins ?? ''}"></label>
      <label>Culture it came from <input name="culture" maxlength="60" list="culture-codes-${id}" placeholder="${R.bank.label}" value="${escape(grow?.culture)}"><datalist id="culture-codes-${id}">${cultureCodes(state).map(code => `<option value="${escape(code)}">`).join('')}</datalist></label>
      <label>Jar A it came through <input name="jarA" maxlength="40" placeholder="Jar A · P4 · started date" value="${escape(grow?.jarA)}"></label>
      <label>Jar B it came through <input name="jarB" maxlength="40" placeholder="Jar B · P5 · started date" value="${escape(grow?.jarB)}"></label>
      <label>Transfers from the mushroom you cloned (P number of the grain) <input name="passage" type="number" min="0" max="99" step="1" value="${grow?.passage ?? ''}"></label>
      <label>Dry pellets (g) ${numberInput('dry', grow?.dry)}</label>
      <label>Total batch cost ($) ${numberInput('cost', grow?.cost)}</label>
      <label>Planned next harvest <input name="expected" type="date" value="${grow?.expected ?? ''}"></label>
      <label>If lost, the cause <select name="loss">${options(lossCauses, grow?.loss ?? '')}</select></label>
      <label>Notes <textarea name="notes" maxlength="1500" rows="2" placeholder="Water added, room temperature, anything unusual">${escape(grow?.notes)}</textarea></label>
    </div>
    <p class="help">The P number counts transfers: the mushroom you cloned P0, the clone plates P1, the clean-up plate and the vault P2. The first Jar A, from the clean-up plate, is P3, Jar B P4 and its grain P5; after a restart, plate P3, Jar A P4, Jar B P5, grain P6. A kit you fruit is the P0 mushroom itself.</p>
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

// Daily care for every active batch, by stage, under the next thing it expects. Shown on the Today page.
export function renderCare(state) {
  const today = localDate();
  const active = state.grows.filter(grow => !isClosed(grow));
  if (!active.length) return '<div class="panel"><p>Start the kit or a bucket from its card in <a href="#grows">My grows</a> to see its daily care here.</p></div>';
  const checked = state.tasks[today] ?? {};
  const tasks = grow => {
    const kind = kindOf(grow);
    const byStage = kind === 'lion' ? lionBucketTasks : kind === 'kit' ? kitTasks : stageTasks;
    return (byStage[grow.stage] ?? []).map((task, index) => [grow.id + '-' + grow.stage + '-' + index, task]);
  };
  const all = active.flatMap(tasks);
  const completed = all.filter(([id]) => checked[id]).length;
  return `<section class="stack"><div class="panel"><h3>${displayDate(today)}</h3><p id="task-count">${completed} of ${all.length} tasks complete</p><progress id="task-progress" aria-label="Daily care progress" value="${completed}" max="${all.length}"></progress></div>
    ${active.map(grow => {
      const planned = grow.expected && grow.expected >= today ? `harvest planned ${displayDate(grow.expected)}` : '';
      const line = [escape(stageLabel(grow)), expectText(statusOf(grow, today).next), planned].filter(Boolean).join(' · ');
      return `<article class="record"><h3><a href="#grows/${grow.id}">${escape(grow.name)}</a></h3>
        <p>${line}</p>
        ${tasks(grow).map(([id, label]) => `<label class="inline"><input type="checkbox" data-task="${id}" ${checked[id] ? 'checked' : ''}> ${label}</label>`).join('')}</article>`;
    }).join('')}</section>`;
}

// The weigh-out sheet's fields: grams actually used, each a number or null.
const weighFields = ['dry', 'waterG', 'spawnG', 'packedG'];

// Every journal form, on plain values, so tests can run it in Node: a batch ('grow'), a harvest ('harvest') or a
// bucket's weigh-out sheet ('weigh'). Returns the status message; app.js re-renders the page on one ending in
// "saved.", "added." or "updated.".
export function saveJournal(state, { form, id, values }) {
  const existing = state.grows.find(grow => grow.id === id);
  if (form === 'weigh') {
    if (!existing) return 'That batch is no longer saved here. Reload the page.';
    const weights = weighFields.map(name => values[name] === '' || values[name] === undefined || values[name] === null ? null : Number(values[name]));
    if (weights.some(weight => weight !== null && !(weight >= 0))) return 'A weight can’t be negative. Leave a box blank if you haven’t weighed it.';
    weighFields.forEach((name, i) => { existing[name] = weights[i]; });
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
      // My grows' undo would put back the stage before this pick, so it goes.
      delete existing.undo;
    }
    return 'Harvest saved.';
  }
  const name = values.name.trim();
  const species = values.species.trim();
  if (!name || !species) return 'Enter a batch name and strain.';
  if (values.expected && values.expected < values.started) return 'The planned harvest must be on or after the start date.';
  if (values.packed && values.packed < values.started) return 'The bucket can’t be packed before the grain was injected.';
  if (values.pins && values.packed && values.pins < values.packed) return 'Pins can’t appear before the bucket was packed.';
  if (existing?.harvests.some(flush => flush.date < values.started)) return 'The start date must be on or before the first logged harvest.';
  const number = value => value === '' || value === undefined ? null : Number(value);
  const grow = {
    id: existing?.id ?? crypto.randomUUID(),
    harvests: existing?.harvests ?? [],
    name, species, method: values.method, stage: values.loss ? 'Lost' : values.stage,
    started: values.started, packed: values.packed ?? '', pins: values.pins ?? '', expected: values.expected,
    culture: (values.culture ?? '').trim(), jarA: (values.jarA ?? '').trim(), jarB: (values.jarB ?? '').trim(), passage: number(values.passage), loss: values.loss ?? '',
    cost: number(values.cost), dry: number(values.dry), notes: values.notes.trim(),
    vendor: existing?.vendor ?? ''
  };
  // My grows' undo puts back a stage and dates, so an edit that changes any of them makes it stale.
  const moved = existing && (grow.stage !== existing.stage || grow.packed !== (existing.packed ?? '') || grow.pins !== (existing.pins ?? ''));
  if (existing) Object.assign(existing, grow);
  else state.grows.unshift(grow);
  if (moved) delete existing.undo;
  return existing ? 'Batch updated.' : 'Batch added.';
}

// A journal form on the page: its data-form, its batch's id and its fields.
export function submitJournal(form, state) {
  return saveJournal(state, { form: form.dataset.form, id: form.dataset.id, values: Object.fromEntries(new FormData(form)) });
}
