// Home trials: small side-by-side tests that turn buckets into evidence.
// Each trial changes one thing against a control and reads its numbers from the grow planner.
import { R } from './route.js';
import { escape, displayDate, grams, localDate } from './journal.js';
import { daysBetween, biologicalEfficiency } from './calc.js';
import { sourcesLine } from './ui.js';
import { countWords } from './bucket-holes.js';
import { fruits } from './planner-model.js';

const { oyster, lion, holeTest } = R.bucketPlan;

// [id, title, question, what changes, control, measure, plan step, sources]
export const trialTemplates = [
  ['baseline', 'Bucket one as the baseline', 'What does this route yield in your room?', 'Nothing: this is the reference every later trial compares with.', 'None', 'Dry pellet weight, water added, days from packing to pins and to the first pick, every flush weighed, losses.', 'bucket', ['bucket', 'pelletTrial']],
  ['pot', 'Validate your Instant Pot Pro', `Does the ${R.pot.minutes}-minute cycle sterilize a full load in your own Pro?`, 'Sealed spore-test ampoules inside a jar of water in a full load, run through one normal cycle.', 'One ampoule from the same box, not heated.', 'Indicator color after the incubation its maker specifies. Check the incubation needs before buying.', 'bench', ['ipstudy', 'ipagar']],
  ['vault', 'A vault check with a harvest', 'Does a revived vault vial still fruit as well as the working line?', 'The culture: a bucket from a fresh vault vial.', 'A bucket started the same week from the current Jar B.', 'Grams per kilogram of dry pellets, days to pins, cap shape.', 'year', ['richter2008', 'degenerationWang']],
  ['lcage', 'Liquid culture age', 'Does the age of Jar B when you draw from it change the grain bag or the harvest?', 'Jar B’s age at injection, for example 2 weeks against 6 weeks.', 'The younger jar.', 'Days to a fully white grain bag, then harvest per bucket.', 'working', ['lcAge2026']],
  ['light', 'Light', 'Does a cheap LED on a timer change pins or caps?', 'Light: a daylight LED on a 12-hour timer.', 'Window light only, same room and bag.', 'Days to pins, cap color and shape, harvest per bucket.', 'harvest', ['blueLight2026', 'lightRegime2026']],
  ['holes', 'Hole count', 'Do more holes change the harvest from your pails?', `A spare pail drilled with more holes: ${R.parent.name.toLowerCase()} with ${holeTest.oyster.holes} holes of ${oyster.holeIn} inch in ${countWords(holeTest.oyster.rows)} rows of ${countWords(holeTest.oyster.perRow)}, or ${R.second.name.toLowerCase()} with ${holeTest.lion.holes} holes of ${lion.holeIn} inch.`, `A pail of the same species drilled the handbook’s way, ${oyster.holes} or ${lion.holes} holes, from the same batch and spawn, in the same room.`, 'Fresh grams per flush, days to pins, clusters per bucket, dried or aborted pins, and the bucket’s weight before and after each flush. Start it once the first four buckets have each fruited once.', 'bucket', ['holeTrial', 'bagOpening']],
  ['coir', 'Hardwood with 25% coir', 'Does replacing a quarter of the pellets with coir change the harvest?', '25% of the dry pellet weight swapped for coir, in small bags side by side.', 'Plain pellets at the same dry weight, spawn rate and strain.', 'Grams per kilogram of dry substrate and contamination. Run it after two good baseline buckets.', 'food', ['coirBlend', 'coirSupplemented']],
  ['spent', 'Spent-bucket reuse', 'Does mixing some spent substrate into fresh pellets help or hurt?', '10–20% spent substrate from a finished bucket mixed into fresh pellets.', 'Plain pellets.', 'Days to pins, harvest per bucket, green mold.', 'next', ['spentReuse2025', 'spentMetabolites2026']]
];
export const templateById = Object.fromEntries(trialTemplates.map(row => [row[0], row]));

// How many finished trials stand behind each plan step: the "tested here" count.
export function testedCounts(state) {
  const counts = {};
  for (const trial of state.trials ?? []) {
    if (!trial.finished) continue;
    const step = templateById[trial.template]?.[6];
    if (step) counts[step] = (counts[step] ?? 0) + 1;
  }
  return counts;
}

function armNumbers(grow) {
  if (!grow) return null;
  const total = grow.harvests.reduce((sum, flush) => sum + flush.weight, 0);
  const first = grow.harvests[0]?.date;
  return {
    total, perKg: grow.dry > 0 ? 1000 * total / grow.dry : null, be: biologicalEfficiency(total, grow.dry),
    toPins: grow.packed && grow.pins ? daysBetween(grow.packed, grow.pins) : null,
    toPick: first ? daysBetween(grow.started, first) : null, lost: grow.stage === 'Lost'
  };
}

function armCell(label, grow) {
  const n = armNumbers(grow);
  if (!n) return `<td data-label="${label}">Pick a batch</td>`;
  return `<td data-label="${label}"><strong>${escape(grow.name)}</strong><br>${grams(n.total)}${n.perKg !== null ? ` · ${Math.round(n.perKg)} g per kg dry` : ''}${n.toPins !== null ? ` · pins after ${n.toPins} days` : ''}${n.toPick !== null ? ` · first pick on day ${n.toPick}` : ''}${n.lost ? ' · <b>lost</b>' : ''}</td>`;
}

function trialCard(state, trial) {
  const [, title, question, variable, control, measure, step] = templateById[trial.template];
  const grows = state.grows;
  // An arm is a batch that fruits: grain, broth and plates have no harvest to compare. One already chosen stays listed.
  const choices = arm => grows.filter(grow => fruits(grow) || grow.id === trial[arm]);
  const select = arm => `<select data-trial-arm="${trial.id}:${arm}" aria-label="${arm === 'a' ? 'Changed' : 'Control'} batch"><option value="">Choose a batch</option>${choices(arm).map(grow => `<option value="${grow.id}"${trial[arm] === grow.id ? ' selected' : ''}>${escape(grow.name)}</option>`).join('')}</select>`;
  const a = grows.find(grow => grow.id === trial.a), b = grows.find(grow => grow.id === trial.b);
  const single = trial.template === 'baseline' || trial.template === 'pot';
  return `<article class="panel trial-card${trial.finished ? ' is-finished' : ''}" id="trial-${trial.id}">
    <p class="eyebrow">${trial.finished ? 'Finished ' + displayDate(trial.finished) : 'Started ' + displayDate(trial.started)}</p>
    <h3>${title}</h3>
    <dl class="trial-facts"><div><dt>Question</dt><dd>${question}</dd></div><div><dt>What changes</dt><dd>${variable}</dd></div><div><dt>Control</dt><dd>${control}</dd></div><div><dt>Measure</dt><dd>${measure}</dd></div></dl>
    ${trial.template === 'pot' ? '' : `<div class="table-wrap"><table class="oyster-table stack-table"><thead><tr><th scope="col">${single ? 'Batch' : 'Changed'}</th>${single ? '' : '<th scope="col">Control</th>'}</tr></thead>
      <tbody><tr>${armCell(single ? 'Batch' : 'Changed', a)}${single ? '' : armCell('Control', b)}</tr><tr><td>${select('a')}</td>${single ? '' : `<td>${select('b')}</td>`}</tr></tbody></table></div>`}
    <label class="trial-result">Result and what you’ll change <textarea rows="2" maxlength="800" data-trial-result="${trial.id}">${escape(trial.result)}</textarea></label>
    <div class="form-actions">${trial.finished ? `<button class="small-button" type="button" data-trial-reopen="${trial.id}">Reopen</button>` : `<button class="button" type="button" data-trial-finish="${trial.id}">Finish trial</button>`}<a class="small-button" href="#plan/${step}">Plan step</a><button class="small-button" type="button" data-trial-delete="${trial.id}">Delete</button></div>
  </article>`;
}

export function trialsPage(state) {
  const trials = state.trials ?? [];
  const open = trials.filter(trial => !trial.finished), done = trials.filter(trial => trial.finished);
  return `<section class="panel guide-intro"><h2>Change one thing. Weigh everything.</h2>
      <p>No study has tested this route as a whole, so your buckets are the trial. Run the two arms at the same time, from the same culture and the same bag of pellets, at the same spawn rate and dry weight. Log both in the <a href="#grows">grow planner</a>, pick them here, and the numbers fill in.</p>
      <p class="help">Biological efficiency is fresh harvest divided by dry substrate: 1,000 g of oysters from 4,536 g (10 lb) of dry pellets is 22%. Across 19 strains of pink, pearl and phoenix oyster grown on the same straw it ran from about 17% to 76%, so the species and strain matter as much as the method. The trend across your own buckets matters most.</p>${sourcesLine('strainYield1997')}</section>
    <section class="lab-section" id="trial-open"><h2>Running now</h2>${open.length ? open.map(trial => trialCard(state, trial)).join('') : '<p class="help">Nothing running. Start with the baseline on your first bucket.</p>'}</section>
    <section class="lab-section" id="trial-ideas"><h2>Trials worth running, in order</h2>
      <ol class="trial-list">${trialTemplates.map(([id, title, question, variable, control, , step, keys]) => `<li id="trial-${id}"><div><h3>${title}</h3><p>${question}</p><p class="help"><strong>Changes:</strong> ${variable} <strong>Control:</strong> ${control}</p>${sourcesLine(...keys)}</div>
        <div class="form-actions"><button class="small-button" type="button" data-trial-start="${id}">Start this trial</button><a class="small-button" href="#plan/${step}">Plan step</a></div></li>`).join('')}</ol></section>
    ${done.length ? `<section class="lab-section" id="trial-done"><h2>Finished</h2>${done.map(trial => trialCard(state, trial)).join('')}</section>` : ''}`;
}

export function applyTrialAction(state, action) {
  state.trials ??= [];
  const find = id => state.trials.find(trial => trial.id === id);
  if (action.start) {
    const trial = { id: crypto.randomUUID().slice(0, 8), template: action.start, started: localDate(), a: '', b: '', result: '', finished: '' };
    state.trials.unshift(trial);
    return ['Trial started. Pick its batches below.', trial.id];
  }
  if (action.arm) {
    const [id, arm, value] = action.arm;
    const trial = find(id); if (!trial) return ['', ''];
    trial[arm] = value;
    return ['Batch linked.', id];
  }
  if (action.result) {
    const [id, value] = action.result;
    const trial = find(id); if (trial) trial.result = value.trim();
    return ['', ''];
  }
  if (action.finish) { const trial = find(action.finish); if (trial) trial.finished = localDate(); return ['Trial finished. The plan step now counts it as tested here.', action.finish]; }
  if (action.reopen) { const trial = find(action.reopen); if (trial) trial.finished = ''; return ['Trial reopened.', action.reopen]; }
  if (action.remove) { state.trials = state.trials.filter(trial => trial.id !== action.remove); return ['Trial deleted.', '']; }
  return ['', ''];
}
