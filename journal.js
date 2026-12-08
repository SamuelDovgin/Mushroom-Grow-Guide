import { R } from './route.js';
import { passageSeries, harvestTotals, addDays } from './calc.js';

export const stages = ['Grain bag', 'Colonizing', 'Pinning', 'Fruiting', 'Resting', 'Finished', 'Lost'];
const lionBucketMethod = 'Lion’s mane bucket';
export const methods = ['Oyster bucket', lionBucketMethod, 'Grain bag', 'Small test bag', 'Ready-to-fruit kit', 'Outdoor bed or log'];
export const isBucketGrow = grow => grow.method === 'Oyster bucket' || grow.method === lionBucketMethod;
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

export const yieldOf = grow => grow.harvests.reduce((total, flush) => total + flush.weight, 0);

// When pins and picking are expected for a bucket, from its packing date.
function windows(grow) {
  if (grow.stage === 'Finished' || grow.stage === 'Lost') return null;
  if (grow.expected) return [grow.expected, grow.expected];
  if (grow.method === lionBucketMethod) return null;
  if (grow.method === 'Ready-to-fruit kit' && !grow.harvests.length) return [addDays(grow.started, 7), addDays(grow.started, 21)];
  if (grow.packed) return [addDays(grow.packed, R.bucket.pinsWeeks * 7), addDays(grow.packed, (R.bucket.pinsWeeks + R.bucket.pickWeeks) * 7)];
  return null;
}

function windowLabel(window) {
  if (window[0] === window[1]) return displayDate(window[0]);
  return displayDate(window[0]) + ' to ' + displayDate(window[1]);
}

function options(values, selected) {
  return values.map(value => '<option' + (value === selected ? ' selected' : '') + '>' + escape(value) + '</option>').join('');
}

function numberInput(name, value = '', extra = '') {
  return '<input type="number" name="' + name + '" min="0" max="1000000" step="any" value="' + escape(value) + '" ' + extra + '>';
}

// Codes from the bank log, offered as suggestions in the culture field.
const cultureCodes = state => [...new Set([`${R.parent.code} · P0 · kit`, `${R.second.code} · P0 · kit`, ...state.bank.map(entry => [entry.code || entry.strain, 'P' + entry.generation, entry.type === 'water' ? 'W' : entry.type === 'slant' ? 'S' : entry.type.toUpperCase()].join(' · '))])];

function growForm(state, grow) {
  const today = localDate();
  const id = grow?.id ?? 'new';
  return `<form data-form="grow" ${grow ? 'data-id="' + grow.id + '"' : ''}>
    <div class="fields">
      <label>Batch name <input name="name" required maxlength="80" placeholder="Bucket 1" value="${escape(grow?.name)}"></label>
      <label>Strain <input name="species" required maxlength="80" value="${escape(grow?.species ?? R.parent.name)}"></label>
      <label>Method <select name="method">${options(methods, grow?.method ?? 'Oyster bucket')}</select></label>
      <label>Stage <select name="stage">${options(stages, grow?.stage ?? 'Grain bag')}</select></label>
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
    <div class="form-actions"><button class="button" type="submit">${grow ? 'Save changes' : 'Add batch'}</button></div>
  </form>`;
}

function growRecord(state, grow) {
  const weight = yieldOf(grow);
  const window = windows(grow);
  // A kit or an outdoor bed is started, not injected, and its P number isn't a grain's.
  const injected = grow.method !== 'Ready-to-fruit kit' && grow.method !== 'Outdoor bed or log';
  const metrics = [
    grams(weight),
    weight > 0 && grow.cost !== null && grow.cost !== undefined ? usd(grow.cost * gramsPerPound / weight) + '/lb' : '',
    grow.dry > 0 && weight > 0 ? (100 * weight / grow.dry).toFixed(1) + '% biological efficiency' : ''
  ].filter(Boolean).join(' · ');
  const dates = [[injected ? 'Injected' : 'Started', grow.started], ['Packed', grow.packed], ['First pins', grow.pins]].filter(([, date]) => date).map(([label, date]) => `${label} ${displayDate(date)}`).join(' · ');
  const lineage = [grow.culture ? 'From ' + escape(grow.culture) : '', grow.jarA ? 'via ' + escape(grow.jarA) : '', grow.jarB ? escape(grow.jarB) : '', grow.passage !== null && grow.passage !== undefined && grow.passage !== '' ? (injected ? 'grain at P' : 'P') + grow.passage : ''].filter(Boolean).join(', ');
  return `<article class="record${grow.stage === 'Lost' ? ' is-lost' : ''}" id="batch-${grow.id}">
    <h3>${escape(grow.name)}${grow.stage === 'Lost' ? ' <span class="status-pill late">Lost</span>' : ''}</h3>
    <p>${escape(grow.species)} · ${escape(grow.method)} · ${escape(grow.stage)}</p>
    ${lineage ? `<p class="lineage">${lineage}</p>` : ''}
    <p>${dates}</p>
    <p>${metrics}${window ? ' · Expected ' + windowLabel(window) : ''}</p>
    ${grow.loss ? `<p class="loss">Lost to: ${escape(grow.loss)}. <a href="#fix">What to change next time</a></p>` : ''}
    ${grow.notes ? '<p>' + escape(grow.notes) + '</p>' : ''}
    <details><summary>${grow.harvests.length ? 'Harvest log (' + grow.harvests.length + ')' : 'Log a harvest'}</summary>
      ${grow.harvests.length ? '<ul>' + grow.harvests.map(flush => `<li>${displayDate(flush.date)} · ${grams(flush.weight)} <button class="small-button" type="button" data-remove-flush="${flush.id}" data-id="${grow.id}" aria-label="Remove ${grams(flush.weight)} harvest from ${displayDate(flush.date)}">Remove</button></li>`).join('') + '</ul>' : ''}
      <form data-form="harvest" data-id="${grow.id}">
        <div class="fields"><label>Harvest date <input type="date" name="date" min="${grow.started}" max="${localDate()}" value="${localDate()}" required></label><label>Fresh weight (g) <input type="number" name="weight" min="0.1" max="1000000" step="any" required></label></div>
        <div class="form-actions"><button class="button" type="submit">Save harvest</button></div>
      </form>
    </details>
    <details><summary>Edit batch</summary>${growForm(state, grow)}<div class="form-actions"><button class="small-button" type="button" data-remove-grow="${grow.id}">Delete batch</button></div></details>
  </article>`;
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

export function renderGrows(state) {
  const active = state.grows.filter(grow => grow.stage !== 'Finished' && grow.stage !== 'Lost');
  const totals = harvestTotals(state.grows);
  const today = localDate();
  const next = active.map(windows).filter(window => window && window[1] >= today).sort((a, b) => a[0].localeCompare(b[0]))[0];
  return `<dl class="metrics metrics-4"><div><dt>Active batches</dt><dd>${active.length}</dd></div><div><dt>Total harvested</dt><dd>${grams(totals.grams)}</dd></div><div><dt>Cost per pound</dt><dd>${totals.perPound ? usd(totals.perPound) : '—'}</dd></div><div><dt>Next harvest window</dt><dd>${next ? windowLabel(next) : '—'}</dd></div></dl>
    <div class="two"><section class="panel"><h2>Add a batch</h2>${growForm(state)}<p class="help">Saved in this browser. <a href="#records/backup">Save a backup file</a> · <a href="#today">Today’s tasks</a></p></section>
    <section class="stack" aria-label="Your batches">${state.grows.length ? state.grows.map(grow => growRecord(state, grow)).join('') : '<div class="panel"><h2>No batches yet</h2><p>Add the kit the day you open it, and each load of grain jars the day you inoculate it. Update a batch when you pack the bucket and each time you pick.</p></div>'}</section></div>
    <section class="lab-section" aria-labelledby="passage-title"><h2 id="passage-title">Harvest by transfer count</h2>${passageChart(state.grows)}</section>`;
}

// Daily care for every active batch, by stage. Shown on the Today page.
export function renderCare(state) {
  const today = localDate();
  const active = state.grows.filter(grow => grow.stage !== 'Finished' && grow.stage !== 'Lost');
  if (!active.length) return '<div class="panel"><p>Add a batch in <a href="#grows">My grows</a> to see its daily care here.</p></div>';
  const checked = state.tasks[today] ?? {};
  const tasks = grow => {
    const byStage = grow.method === lionBucketMethod ? lionBucketTasks : stageTasks;
    return (byStage[grow.stage] ?? []).map((task, index) => [grow.id + '-' + grow.stage + '-' + index, task]);
  };
  const all = active.flatMap(tasks);
  const completed = all.filter(([id]) => checked[id]).length;
  return `<section class="stack"><div class="panel"><h3>${displayDate(today)}</h3><p id="task-count">${completed} of ${all.length} tasks complete</p><progress id="task-progress" aria-label="Daily care progress" value="${completed}" max="${all.length}"></progress></div>
    ${active.map(grow => {
      const window = windows(grow);
      return `<article class="record"><h3><a href="#grows/${grow.id}">${escape(grow.name)}</a></h3>
        <p>${escape(grow.stage)}${window ? ' · Expected ' + windowLabel(window) : ''}</p>
        ${tasks(grow).map(([id, label]) => `<label class="inline"><input type="checkbox" data-task="${id}" ${checked[id] ? 'checked' : ''}> ${label}</label>`).join('')}</article>`;
    }).join('')}</section>`;
}

export function submitJournal(form, state) {
  const values = Object.fromEntries(new FormData(form));
  const existing = state.grows.find(grow => grow.id === form.dataset.id);
  if (form.dataset.form === 'harvest') {
    if (!existing || values.date < existing.started || values.date > localDate() || Number(values.weight) <= 0) return 'Check the harvest date and enter a positive weight.';
    existing.harvests.push({ id: crypto.randomUUID(), date: values.date, weight: Number(values.weight) });
    existing.harvests.sort((a, b) => a.date.localeCompare(b.date));
    if (existing.expected && values.date >= existing.expected) existing.expected = '';
    if (existing.stage === 'Pinning' || existing.stage === 'Colonizing') existing.stage = 'Fruiting';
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
  if (existing) Object.assign(existing, grow);
  else state.grows.unshift(grow);
  return existing ? 'Batch updated.' : 'Batch added.';
}
