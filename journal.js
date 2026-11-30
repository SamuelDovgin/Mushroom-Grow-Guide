export const stages = ['Colonizing', 'Fruiting', 'Pinning', 'Resting', 'Finished'];
export const methods = ['Ready-to-fruit kit', 'Oyster bucket', 'DIY block', 'Outdoor bed or log'];
export const gramsPerPound = 453.59237;
export const usd = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
export const grams = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value) + ' g';
export const escape = value => String(value ?? '').replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const key = 'mushroom-lab-v1';

export function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
}

function shiftDate(iso, days) {
  const date = new Date(iso + 'T12:00:00');
  date.setDate(date.getDate() + days);
  return localDate(date);
}

export const displayDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export function initialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.version === 1 && Array.isArray(saved.grows)) return saved;
  } catch {
    // The guide remains usable when storage is unavailable.
  }
  return { version: 1, grows: [], read: {}, shopping: {}, tasks: {} };
}

export function saveState(state) {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

const stageTasks = {
  Colonizing: ['Check visible colonization through the bag or container', 'Record any change in temperature or appearance'],
  Fruiting: ['Check the fruiting opening for moisture and follow kit misting directions', 'Check fresh-air exchange and look for pins'],
  Pinning: ['Check moisture and fresh-air exchange', 'Check cap development and harvest when ready'],
  Resting: ['Check the supplier’s rest or rehydration schedule', 'Inspect the resting block before restarting']
};

export const yieldOf = grow => grow.harvests.reduce((total, flush) => total + flush.weight, 0);

function estimate(grow) {
  if (grow.stage === 'Finished') return null;
  if (grow.expected) return [grow.expected, grow.expected];
  if (grow.method !== methods[0] || grow.harvests.length || grow.stage === 'Resting') return null;
  return [shiftDate(grow.started, 7), shiftDate(grow.started, 21)];
}

function estimateLabel(window) {
  if (window[0] === window[1]) return displayDate(window[0]);
  return displayDate(window[0]) + ' to ' + displayDate(window[1]);
}

function options(values, selected) {
  return values.map(value => '<option' + (value === selected ? ' selected' : '') + '>' + escape(value) + '</option>').join('');
}

function numberInput(name, value = '', extra = '') {
  return '<input type="number" name="' + name + '" min="0" max="1000000" step="any" value="' + escape(value) + '" ' + extra + '>';
}

function growForm(grow) {
  return `<form data-form="grow" ${grow ? 'data-id="' + grow.id + '"' : ''}>
    <div class="fields">
      <label>Batch name <input name="name" required maxlength="80" placeholder="Blue Oyster #001" value="${escape(grow?.name)}"></label>
      <label>Species or strain <input name="species" required maxlength="80" placeholder="Blue oyster" value="${escape(grow?.species)}"></label>
      <label>Method <select name="method">${options(methods, grow?.method)}</select></label>
      <label>Stage <select name="stage">${options(stages, grow?.stage ?? 'Fruiting')}</select></label>
      <label>Start date <input name="started" type="date" required max="${localDate()}" value="${grow?.started ?? localDate()}"></label>
      <label>Planned next harvest <input name="expected" type="date" value="${grow?.expected ?? ''}"></label>
      <label>Supplier <input name="vendor" maxlength="100" value="${escape(grow?.vendor)}"></label>
      <label>Total batch cost ($) ${numberInput('cost', grow?.cost)}</label>
      <label>Initial dry substrate (g) ${numberInput('dry', grow?.dry)}</label>
      <label>Notes <textarea name="notes" maxlength="1500" rows="2" placeholder="Substrate, spawn, conditions, or observations">${escape(grow?.notes)}</textarea></label>
    </div>
    <div class="form-actions"><button class="button" type="submit">${grow ? 'Save changes' : 'Add batch'}</button></div>
  </form>`;
}

function growRecord(grow) {
  const weight = yieldOf(grow);
  const window = estimate(grow);
  const metrics = [
    grams(weight),
    weight > 0 && grow.cost !== null ? usd(grow.cost * gramsPerPound / weight) + '/lb' : '',
    grow.dry > 0 && weight > 0 ? (100 * weight / grow.dry).toFixed(1) + '% biological efficiency' : ''
  ].filter(Boolean).join(' · ');
  return `<article class="record" id="batch-${grow.id}">
    <h3>${escape(grow.name)}</h3>
    <p>${escape(grow.species)} · ${escape(grow.stage)} · Started ${displayDate(grow.started)}</p>
    <p>${metrics}${window ? ' · Harvest ' + estimateLabel(window) : ''}</p>
    ${grow.notes ? '<p>' + escape(grow.notes) + '</p>' : ''}
    <details><summary>${grow.harvests.length ? 'Harvest log (' + grow.harvests.length + ')' : 'Log a harvest'}</summary>
      ${grow.harvests.length ? '<ul>' + grow.harvests.map(flush => `<li>${displayDate(flush.date)} · ${grams(flush.weight)} <button class="small-button" type="button" data-remove-flush="${flush.id}" data-id="${grow.id}" aria-label="Remove ${grams(flush.weight)} harvest from ${displayDate(flush.date)}">Remove</button></li>`).join('') + '</ul>' : ''}
      <form data-form="harvest" data-id="${grow.id}">
        <div class="fields"><label>Harvest date <input type="date" name="date" min="${grow.started}" max="${localDate()}" value="${localDate()}" required></label><label>Fresh weight (g) <input type="number" name="weight" min="0.1" max="1000000" step="any" required></label></div>
        <div class="form-actions"><button class="button" type="submit">Save harvest</button></div>
      </form>
    </details>
    <details><summary>Edit batch</summary>${growForm(grow)}<div class="form-actions"><button class="small-button" type="button" data-remove-grow="${grow.id}">Delete batch</button></div></details>
  </article>`;
}

export function renderGrows(state) {
  const active = state.grows.filter(grow => grow.stage !== 'Finished');
  const today = localDate();
  const next = active.map(estimate).filter(window => window && window[1] >= today).sort((a, b) => a[0].localeCompare(b[0]))[0];
  return `<dl class="metrics"><div><dt>Active batches</dt><dd>${active.length}</dd></div><div><dt>Total harvested</dt><dd>${grams(state.grows.reduce((sum, grow) => sum + yieldOf(grow), 0))}</dd></div><div><dt>Next harvest window</dt><dd>${next ? estimateLabel(next) : '—'}</dd></div></dl>
    <div class="two"><section class="panel"><h2>Add a batch</h2>${growForm()}<p class="help">Your journal is saved in this browser. <a href="#calendar">Open today’s care checklist.</a></p></section>
    <section class="stack" aria-label="Your batches">${state.grows.length ? state.grows.map(growRecord).join('') : '<div class="panel"><h2>No batches yet</h2><p>Add a kit or DIY batch to track it here.</p></div>'}</section></div>`;
}

export function renderCalendar(state) {
  const today = localDate();
  const active = state.grows.filter(grow => grow.stage !== 'Finished');
  if (!active.length) return '<div class="panel"><p>Add an active batch to see its daily tasks and harvest window.</p><p><a href="#grows">Open my grows</a></p></div>';
  const checked = state.tasks[today] ?? {};
  const tasks = grow => stageTasks[grow.stage].map((task, index) => [grow.id + '-' + grow.stage + '-' + index, task]);
  const all = active.flatMap(tasks);
  const completed = all.filter(([id]) => checked[id]).length;
  return `<section class="stack"><div class="panel"><h2>${displayDate(today)}</h2><p id="task-count">${completed} of ${all.length} tasks complete</p><progress id="task-progress" aria-label="Daily care progress" value="${completed}" max="${all.length}"></progress></div>
    ${active.map(grow => {
      const window = estimate(grow);
      return `<article class="record"><h3><a href="#grows/${grow.id}">${escape(grow.name)}</a></h3>
        <p>${grow.stage}${window ? ' · Estimated harvest ' + estimateLabel(window) : ''}</p>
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
    return 'Harvest saved.';
  }
  const name = values.name.trim();
  const species = values.species.trim();
  if (!name || !species) return 'Enter a batch name and species.';
  if (values.expected && values.expected < values.started) return 'The planned harvest must be on or after the start date.';
  if (existing?.harvests.some(flush => flush.date < values.started)) return 'The start date must be on or before the first logged harvest.';
  const grow = {
    id: existing?.id ?? crypto.randomUUID(),
    harvests: existing?.harvests ?? [],
    name, species, method: values.method, stage: values.stage,
    started: values.started, expected: values.expected, vendor: values.vendor.trim(),
    cost: values.cost === '' ? null : Number(values.cost),
    dry: values.dry === '' ? null : Number(values.dry), notes: values.notes.trim()
  };
  if (existing) Object.assign(existing, grow);
  else state.grows.unshift(grow);
  return existing ? 'Batch updated.' : 'Batch added.';
}
