// My grows as a grow planner (#grows): every batch as a card with what it should weigh going in, what to expect and
// when, how it stands against that, and one button for its next move. The kit and the handbook's four buckets wait as
// not-started cards. The arithmetic is in planner-model.js; the saved record and its forms stay in journal.js.
import { R, fixStages } from './route.js';
import { harvestTotals } from './calc.js';
import { displayDate, escape, expectText, grams, gramsPerPound, growForm, localDate, numberInput, passageChart, spanText, usd, windowText, yieldOf } from './journal.js';
import { flushesOf, isClosed, kindOf, milestones, nextFlush, plannedBatches, recipeFor, stageLabel, standing, statusOf, targetsFor, targetsSnapshot } from './planner-model.js';
import { inWords } from './bucket-plan.js';
import { applyPlanAction } from './today.js';

const number = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);
const range = ([low, high]) => `${number(low)}–${grams(high)}`;
const isWeight = value => typeof value === 'number' && Number.isFinite(value);
const pill = (word, tone = '') => `<span class="status-pill${tone ? ' ' + tone : ''}">${word}</span>`;
const timingPills = { early: pill('Early'), 'on time': pill('On time', 'ok'), due: pill('Expected now', 'due'), late: pill('Late', 'late') };
const standingWords = { below: 'under target', within: 'on target', above: 'over target' };
// The Fix a problem stage for each milestone that runs late: the grain, colonizing, or else fruiting.
const fixStage = { grain: 'grain', colonized: 'colonizing' };
const fixLink = key => {
  const [id, title] = fixStages.find(([stage]) => stage === (fixStage[key] ?? 'fruiting'));
  return `<a href="#fix/${id}">Fix a problem: ${title}</a>`;
};
// Each move as its undo button names it.
const undoWords = { packed: 'packed today', pins: 'pins today', rest: 'flush over', finish: 'finished' };

// A planner button. Its accessible name adds the batch's name to the words on it.
const moveButton = (id, name, action, text, primary = false) =>
  `<button class="${primary ? 'button' : 'small-button'}" type="button" data-grow-action="${action}" data-id="${escape(id)}" aria-label="${escape(`${text}, ${name}`)}">${text}</button>`;

// The usual next move for a batch, if it has one: [action, the words on its button].
function nextMove(grow) {
  const kind = kindOf(grow);
  if (grow.stage === 'Grain bag' && (kind === 'oyster' || kind === 'lion')) return ['packed', 'Bucket packed today'];
  if (grow.stage === 'Colonizing' || (grow.stage === 'Pinning' && kind === 'kit' && !grow.pins)) return ['pins', 'Pins today'];
  if (grow.stage === 'Resting') return ['pins', 'New pins today'];
  if (grow.stage === 'Fruiting') return ['rest', 'This flush is over'];
  return null;
}

function moves(grow, today) {
  const buttons = [];
  const next = isClosed(grow) ? null : nextMove(grow);
  if (next) buttons.push(moveButton(grow.id, grow.name, ...next, true));
  if (!isClosed(grow)) buttons.push(moveButton(grow.id, grow.name, 'finish', 'Mark finished'));
  if (grow.undo?.date === today && undoWords[grow.undo.action]) buttons.push(moveButton(grow.id, grow.name, 'undo', `Undo: ${undoWords[grow.undo.action]}`));
  return buttons.length ? `<div class="planner-actions">${buttons.join('')}</div>` : '';
}

// A planner table: a caption, column names, and rows of [row heading, ...cells]. stack turns each row into a small card
// on a phone (the handbook's stack-table), for tables whose cells run long. A cell holding only a dash is marked empty,
// so a phone can leave it out, and one holding only a timing pill is marked, so a phone shows the pill without its label.
const barePills = new Set(Object.values(timingPills));
const cellMark = cell => cell === '—' ? ' data-empty' : barePills.has(cell) ? ' data-pill' : '';
function sheet(caption, columns, rows, stack = false) {
  return `<div class="table-wrap"><table class="oyster-table planner-table${stack ? ' stack-table' : ''}"><caption>${caption}</caption>
    <thead><tr>${columns.map(column => `<th scope="col">${column}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((cell, i) => `<td data-label="${columns[i + 1]}"${cellMark(cell)}><div>${cell}</div></td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}
// The batch's name, for screen readers only, on a card's table captions and fold buttons.
const forName = name => `<span class="visually-hidden"> for ${escape(name)}</span>`;
// A fold's id, from its batch's id or its plan's key, so app.js reopens the same folds after a reload. None starts with
// batch-, the prefix of a card's own id that #grows/<id> links to.
const foldId = (part, key) => `${part}-${escape(key)}`;

// The weigh-out fold's summary: what was weighed, in grams, or that nothing was.
function weighedText(grow) {
  const weighed = [['dry', 'pellets'], ['waterG', 'water'], ['spawnG', 'spawn'], ['packedG', 'packed']]
    .filter(([field]) => isWeight(grow[field])).map(([field, what]) => `${grams(grow[field])} ${what}`);
  return `Weigh-out${forName(grow.name)}: ${weighed.length ? weighed.join(', ') : 'nothing weighed'}`;
}

// The weigh-out sheet: the recipe's grams against what you weighed, which saves to the batch. targetsOnly leaves out
// the Actual column, for a bucket not started yet.
function weighSheet(grow, name, recipe, targetsOnly = false) {
  // [what, target grams, the batch field you weigh it into]; hydrated pellets are worked out, not weighed.
  const rows = [
    ['Dry pellets', recipe.plannedG, 'dry'],
    ['Boiling water', recipe.waterG, 'waterG'],
    ['Hydrated pellets', recipe.hydratedG, ''],
    [`Grain spawn (${recipe.spawnPercent}%)`, recipe.spawnG, 'spawnG'],
    ['Packed weight', recipe.packedG, 'packedG']
  ];
  const actual = (label, field) => field
    ? numberInput(field, grow[field] ?? '', `inputmode="decimal" aria-label="${label}, grams you weighed"`)
    : isWeight(grow.dry) && isWeight(grow.waterG) ? grams(grow.dry + grow.waterG) : '—';
  const grain = `<p class="help">Grain for this bucket: about ${grams(recipe.ryeG)} of dry rye in ${inWords(recipe.jars)} quart ${recipe.jars === 1 ? 'jar' : 'jars'}, plus a control jar.</p>`;
  if (targetsOnly) return `<div class="planner-sheet">${sheet('Weigh-out' + forName(name), ['Item', 'Target'], rows.map(([label, target]) => [label, grams(target)]))}${grain}</div>`;
  return `<form class="planner-sheet" data-form="weigh" data-id="${grow.id}">
    ${sheet('Weigh-out' + forName(name), ['Item', 'Target', 'Actual'], rows.map(([label, target, field]) => [label, grams(target), actual(label, field)]))}
    ${recipe.scaled ? `<p class="help">The targets after the pellets follow the ${grams(recipe.pelletsG)} you weighed.</p>` : ''}${grain}
    <div class="form-actions"><button class="button secondary" type="submit" aria-label="Save weights, ${escape(name)}">Save weights</button></div>
  </form>`;
}

function recordedCell(milestone) {
  const { recorded, timing, targetG } = milestone;
  if (!recorded) return timing ? timingPills[timing] : '—';
  const parts = [recorded.date ? displayDate(recorded.date) : 'Done'];
  if (recorded.grams !== undefined) parts.push(grams(recorded.grams) + (targetG ? `, ${standingWords[standing(recorded.grams, targetG)]}` : ''));
  return parts.join(' · ') + (timing ? ' ' + timingPills[timing] : '');
}

// What to expect: each milestone's window (or, before its date exists, how long after what), its gram target, and what
// was recorded with its timing word, then the total against the species' total target. withRecorded false leaves out
// what was recorded, for a batch not started yet.
function expectSheet(grow, name, list, withRecorded = true) {
  const t = targetsFor(grow);
  const total = yieldOf(grow);
  const heading = item => item.label + (item.optional ? ' <span class="planner-optional">(optional)</span>' : '');
  const rows = list.map(item => [heading(item), item.from ? windowText(item.from, item.to) : spanText(item), item.targetG ? range(item.targetG) : '—', ...(withRecorded ? [recordedCell(item)] : [])]);
  if (t.totalG) rows.push(['Total', `${t.flushes[0]}–${t.flushes[1]} flushes`, range(t.totalG), ...(withRecorded ? [total ? `${grams(total)}, ${standingWords[standing(total, t.totalG)]}${isClosed(grow) ? '' : ' so far'}` : '—'] : [])]);
  else if (withRecorded && total) rows.push(['Total', '—', '—', grams(total)]);
  if (!rows.length) return '';
  const figures = withRecorded ? [
    Number(grow.dry) > 0 && total > 0 ? `${(100 * total / grow.dry).toFixed(1)}% biological efficiency on ${grams(grow.dry)} of dry pellets` : '',
    total > 0 && grow.cost !== null && grow.cost !== undefined && grow.cost !== '' ? `${usd(grow.cost * gramsPerPound / total)}/lb` : ''
  ].filter(Boolean) : [];
  const notes = [figures.length ? figures.join(' · ') + '.' : '', withRecorded && t.saved ? `Targets saved with the batch ${displayDate(t.saved)}.` : ''].filter(Boolean);
  return `<div class="planner-sheet planner-expect">${sheet('What to expect' + forName(name), ['Expect', 'When', 'Target', ...(withRecorded ? ['Recorded'] : [])], rows, true)}${notes.length ? `<p class="help">${notes.join(' ')}</p>` : ''}</div>`;
}

// The status line: the stage, the day count, and the next thing to expect with its dates, what is late and where Fix a
// problem covers it, or, with nothing left to expect, what has been picked so far.
function statusLine(grow, status) {
  const stage = `<strong>${escape(stageLabel(grow))}</strong>`;
  const total = yieldOf(grow);
  if (isClosed(grow)) {
    const count = flushesOf(grow).length;
    return stage + (total ? ` · ${grams(total)} in ${count} ${count === 1 ? 'flush' : 'flushes'}` : '');
  }
  // A bucket counts from injecting its grain, then from packing; anything else from the day it started.
  const kind = kindOf(grow), counted = kind === 'oyster' || kind === 'lion' || kind === 'grain';
  const [since, done] = status.anchor === 'packed' ? ['packing', 'packed'] : counted ? ['injecting', 'injected'] : ['', 'started'];
  const parts = [stage];
  if (status.days === 0) parts.push(`${done} today`);
  else if (status.days > 0) parts.push(`day ${status.days}${since ? ' since ' + since : ''}`);
  const { next } = status;
  if (next?.timing === 'late') parts.push(`${timingPills.late} ${expectText(next)}. ${fixLink(next.key)}`);
  else if (next) parts.push(expectText(next) + (next.timing === 'due' ? ' ' + timingPills.due : ''));
  else if (total) parts.push(`${grams(total)} picked so far`);
  return parts.join(' · ');
}

// The harvest log and its form, open while the batch fruits or rests, or pins with a pins date, since a pick is what
// you log most then. A kit still waiting for pins has nothing to pick for a week.
function harvestLog(grow, today) {
  const open = grow.stage === 'Fruiting' || grow.stage === 'Resting' || (grow.stage === 'Pinning' && Boolean(grow.pins));
  const picks = flushesOf(grow).flatMap(({ flush, harvests }) => harvests.map(pick => `<li>Flush ${flush} · ${displayDate(pick.date)} · ${grams(pick.weight)}${pick.note ? ' · ' + escape(pick.note) : ''} <button class="small-button" type="button" data-remove-flush="${pick.id}" data-id="${grow.id}" aria-label="Remove the ${grams(pick.weight)} pick of ${displayDate(pick.date)}, ${escape(grow.name)}">Remove</button></li>`));
  return `<details class="planner-harvests" id="${foldId('harvests', grow.id)}"${open ? ' open' : ''}><summary>${picks.length ? `Harvest log (${picks.length})` : 'Log a harvest'}${forName(grow.name)}</summary>
      ${picks.length ? `<ul>${picks.join('')}</ul>` : ''}
      <form data-form="harvest" data-id="${grow.id}">
        <div class="fields"><label>Harvest date <input type="date" name="date" min="${grow.started ?? ''}" max="${today}" value="${today}" required></label><label>Fresh weight (g) <input type="number" name="weight" min="0.1" max="1000000" step="any" inputmode="decimal" required></label>
          <label>Flush <input type="number" name="flush" min="1" max="99" step="1" value="${nextFlush(grow, today)}"></label><label>Note (optional) <input name="note" maxlength="200"></label></div>
        <div class="form-actions"><button class="button" type="submit" aria-label="Save harvest, ${escape(grow.name)}">Save harvest</button></div>
      </form>
    </details>`;
}

function batchCard(state, grow, today) {
  const status = statusOf(grow, today);
  const recipe = recipeFor(grow);
  // A kit or an outdoor bed is started, not injected, and its P number isn't a grain's.
  const injected = grow.method !== 'Ready-to-fruit kit' && grow.method !== 'Outdoor bed or log';
  const dates = [[injected ? 'Injected' : 'Started', grow.started], ['Packed', grow.packed], ['First pins', grow.pins], ['Planned next harvest', grow.expected]].filter(([, date]) => date).map(([label, date]) => `${label} ${displayDate(date)}`).join(' · ');
  const lineage = [grow.culture ? 'From ' + escape(grow.culture) : '', grow.jarA ? 'via ' + escape(grow.jarA) : '', grow.jarB ? escape(grow.jarB) : '', grow.passage !== null && grow.passage !== undefined && grow.passage !== '' ? (injected ? 'grain at P' : 'P') + grow.passage : ''].filter(Boolean).join(', ');
  // Up to packing, the weigh-out sits beside what to expect; after it, in a fold below, named by what was weighed.
  const weighOpen = recipe && ['Grain bag', 'Colonizing'].includes(grow.stage);
  const sheets = (weighOpen ? weighSheet(grow, grow.name, recipe) : '') + expectSheet(grow, grow.name, status.milestones);
  const weighFold = recipe && !weighOpen ? `<details class="planner-weigh" id="${foldId('weigh', grow.id)}"><summary>${weighedText(grow)}</summary>${weighSheet(grow, grow.name, recipe)}</details>` : '';
  return `<article class="record planner-card${grow.stage === 'Lost' ? ' is-lost' : ''}" id="batch-${grow.id}">
    <h3 tabindex="-1">${escape(grow.name)}${grow.stage === 'Lost' ? ' <span class="status-pill late">Lost</span>' : ''}</h3>
    <p>${escape(grow.species)} · ${escape(grow.method)}</p>
    <p class="planner-status">${statusLine(grow, status)}</p>
    ${moves(grow, today)}
    ${sheets ? `<div class="planner-sheets">${sheets}</div>` : ''}
    ${weighFold}
    ${lineage ? `<p class="lineage">${lineage}</p>` : ''}
    ${dates ? `<p>${dates}</p>` : ''}
    ${grow.loss ? `<p class="loss">Lost to: ${escape(grow.loss)}. <a href="#fix">What to change next time</a></p>` : ''}
    ${grow.notes ? '<p>' + escape(grow.notes) + '</p>' : ''}
    ${harvestLog(grow, today)}
    <details id="${foldId('edit', grow.id)}"><summary>Edit batch${forName(grow.name)}</summary>${growForm(state, grow)}<div class="form-actions"><button class="small-button" type="button" data-remove-grow="${grow.id}" aria-label="Delete batch ${escape(grow.name)}">Delete batch</button></div></details>
  </article>`;
}

// The start button's words, and for the kit a line about the run sheet's clock, which the kit's start date shares.
function startWords(state, plan, today) {
  if (plan.kind !== 'kit') return ['Grain injected today', ''];
  const arrival = state.plan?.arrival ?? '';
  if (!arrival) return ['Start the kit today', 'This starts the run sheet’s clock from today too.'];
  if (arrival <= today) return [`Start the kit (arrived ${displayDate(arrival)})`, ''];
  return ['Start the kit today', `The run sheet expects it ${displayDate(arrival)} and keeps counting from then.`];
}

function planCard(state, plan, today) {
  // The batch the start button will make, before it has any dates.
  const draft = { method: plan.method, harvests: [] };
  const recipe = recipeFor(draft), t = targetsFor(draft);
  const title = plan.kind === 'kit' ? plan.name : `${plan.name} · ${plan.species} bucket`;
  const [text, help] = startWords(state, plan, today);
  const summary = recipe
    ? `${grams(recipe.pelletsG)} pellets, ${grams(recipe.waterG)} boiling water and ${grams(recipe.spawnG)} of grain spawn (${recipe.spawnPercent}%). Target ${range(t.totalG)} over ${t.flushes[0]}–${t.flushes[1]} flushes.`
    : `Soak it ${R.kit.soakHours} hours, then mist under the flaps twice a day. Pins in ${t.pinDays[0]}–${t.pinDays[1]} days and a first harvest in ${t.harvestDays[0]}–${t.harvestDays[1]}, with no gram target yet, so weigh every pick.`;
  return `<article class="record planner-card is-planned" id="batch-plan-${plan.key}">
    <h3>${escape(title)}</h3>
    <p>${pill('Not started')}</p>
    <p>${summary}</p>
    <div class="planner-actions">${moveButton(plan.key, plan.name, 'start', text, true)}</div>
    ${help ? `<p class="help">${help}</p>` : ''}
    <details id="${foldId('planned', plan.key)}"><summary>${recipe ? 'Recipe and what to expect' : 'What to expect'}${forName(plan.name)}</summary><div class="planner-sheets">${recipe ? weighSheet(draft, plan.name, recipe, true) : ''}${expectSheet(draft, plan.name, milestones(draft, today), false)}</div></details>
  </article>`;
}

// The soonest harvest window still open or ahead: each active batch's next flush (or a kit's first harvest), or the
// harvest date planned for it in the Edit form.
function nextHarvestWindow(active, today) {
  const windows = active.flatMap(grow => {
    const next = milestones(grow, today).find(item => item.pick && !item.recorded && item.to && item.to >= today);
    return [...(next ? [[next.from, next.to]] : []), ...(grow.expected && grow.expected >= today ? [[grow.expected, grow.expected]] : [])];
  });
  return windows.sort((a, b) => a[0].localeCompare(b[0]))[0];
}

export function growsPage(state) {
  const today = localDate();
  const active = state.grows.filter(grow => !isClosed(grow));
  const closed = state.grows.filter(isClosed);
  const planned = plannedBatches(state);
  const totals = harvestTotals(state.grows);
  const next = nextHarvestWindow(active, today);
  return `<dl class="metrics metrics-4"><div><dt>Active batches</dt><dd>${active.length}</dd></div><div><dt>Total harvested</dt><dd>${grams(totals.grams)}</dd></div><div><dt>Cost per pound</dt><dd>${totals.perPound ? usd(totals.perPound) : '—'}</dd></div><div><dt>Next harvest window</dt><dd>${next ? windowText(...next) : '—'}</dd></div></dl>
    <section class="planner-group" aria-labelledby="planner-active-title"><h2 id="planner-active-title">Active batches</h2>
      ${active.length ? `<div class="stack">${active.map(grow => batchCard(state, grow, today)).join('')}</div>` : `<p class="help">Nothing is growing now. ${planned.length ? 'Start the kit or a bucket from its card below on the day you begin it.' : 'Add your next batch below the day you start it.'}</p>`}
      <p class="help">Windows and gram targets come from your <a href="#bucket-plan/yield">bucket handbook</a> and the kit’s booklet. They’re planning figures, not promises.</p>
    </section>
    ${planned.length ? `<section class="planner-group" aria-labelledby="planner-plans-title"><h2 id="planner-plans-title">Not started</h2>
      <div class="planner-plans">${planned.map(plan => planCard(state, plan, today)).join('')}</div></section>` : ''}
    ${closed.length ? `<details class="panel planner-fold" id="planner-closed"><summary>Finished and lost (${closed.length})</summary><div class="stack">${closed.map(grow => batchCard(state, grow, today)).join('')}</div></details>` : ''}
    <details class="panel planner-fold" id="planner-add"><summary>Add another batch</summary>${growForm(state)}<p class="help">Saved in this browser. <a href="#records/backup">Save a backup file</a> · <a href="#today">Today’s tasks</a></p></details>
    <section class="lab-section" aria-labelledby="passage-title"><h2 id="passage-title">Harvest by transfer count</h2>${passageChart(state.grows)}</section>`;
}

// Starts a planned batch: a bucket the day its grain is injected, or the kit, from the run sheet's arrival date when
// that has come. With the clock stopped, starting the kit starts the clock too, so the day is entered once.
function startBatch(state, key, today) {
  const plan = plannedBatches(state).find(entry => entry.key === key);
  if (!plan) return ['', ''];
  const kit = plan.kind === 'kit';
  const arrival = state.plan?.arrival ?? '';
  const started = kit && arrival && arrival <= today ? arrival : today;
  const batch = {
    id: crypto.randomUUID(), harvests: [], name: plan.name, species: plan.species, method: plan.method,
    stage: kit ? 'Pinning' : 'Grain bag', started, packed: '', pins: '', expected: '',
    culture: kit ? `${R.parent.code} · P0 · kit` : '', jarA: '', jarB: '', passage: kit ? 0 : null, loss: '',
    cost: null, dry: null, notes: '', vendor: '', waterG: null, spawnG: null, packedG: null,
    targets: targetsSnapshot(plan.kind, today)
  };
  state.grows.unshift(batch);
  if (!kit) return [`${plan.name} started: grain injected today.`, batch.id];
  if (!arrival) {
    applyPlanAction(state, { arrival: started });
    return [`${plan.name} started today. The run sheet’s clock started too, counting from today.`, batch.id];
  }
  if (started === arrival) return [`${plan.name} started ${displayDate(arrival)}, the day it arrived.`, batch.id];
  return [`${plan.name} started today. The run sheet still counts from ${displayDate(arrival)}; move its start date on Today if the kit came early.`, batch.id];
}

// One tap on a planner card: start a planned batch, or move a batch on, stamping today's date. Returns [the status
// message, the batch's id]; an empty message means nothing changed, as on a page left open since the batch moved.
// Every move but start can be undone the same day: it first saves the stage and dates it replaces.
export function applyGrowAction(state, { id, action }) {
  const today = localDate();
  if (action === 'start') return startBatch(state, id, today);
  const grow = state.grows.find(batch => batch.id === id);
  if (!grow) return ['', ''];
  const name = grow.name;
  if (action === 'undo') {
    const undo = grow.undo;
    if (undo?.date !== today) return ['', ''];
    Object.assign(grow, { stage: undo.stage, packed: undo.packed, pins: undo.pins });
    delete grow.undo;
    return [`Undid “${undoWords[undo.action]}” on ${name}. It’s back to ${stageLabel(grow).toLowerCase()}.`, grow.id];
  }
  const before = { action, date: today, stage: grow.stage, packed: grow.packed ?? '', pins: grow.pins ?? '' };
  let message = '';
  if (action === 'packed' && grow.stage === 'Grain bag') {
    grow.packed ||= today;
    grow.stage = 'Colonizing';
    message = `${name}: packed ${grow.packed === today ? 'today' : displayDate(grow.packed)}. It’s colonizing now.`;
  } else if (action === 'pins' && (grow.stage === 'Colonizing' || grow.stage === 'Resting' || (grow.stage === 'Pinning' && !grow.pins))) {
    const first = grow.pins;
    grow.pins ||= today;
    const moved = grow.stage !== 'Pinning';
    grow.stage = 'Pinning';
    message = first ? `${name}: pinning again. Its first pins stay ${displayDate(first)}.` : `${name}: pins today.${moved ? ' It’s pinning now.' : ''}`;
  } else if (action === 'rest' && grow.stage === 'Fruiting') {
    grow.stage = 'Resting';
    message = `${name}: this flush is over. It’s resting now.`;
  } else if (action === 'finish' && !isClosed(grow)) {
    grow.stage = 'Finished';
    message = `${name}: finished.`;
  }
  if (!message) return ['', ''];
  grow.undo = before;
  return [message, grow.id];
}
