// My grows as a board (#grows): every batch is one card in the lane for where it stands, and one tap moves it to the
// next. The lanes run from what the route starts next, each culture's kit, plates, jars and vault and then its buckets,
// through prep, growing and ready, to fruiting, and the vault has a lane of its own. Every batch's card shows a short
// face (what it is, what it came from, where it stands and its moves, with its prep list while in prep and its harvest
// log while it fruits) and keeps the rest in one fold below; each bank entry gets a card with the Bank log's buttons.
// Every card and lane heading has a picture, drawn in planner-art.js, of what the batch is at the stage recorded.
// The lanes, the windows and what each batch was made from are worked out in planner-model.js; the saved record and its
// forms stay in journal.js, and the bank's in bank-log.js.
import { R, fixStages, sessions } from './route.js';
import { addMonths, harvestTotals } from './calc.js';
import { displayDate, escape, expectText, grams, gramsPerPound, growForm, localDate, numberInput, passageChart, spanText, usd, whenText, windowText, yieldOf } from './journal.js';
import { entryStatus, storageTypes, useOne } from './bank-log.js';
import {
  bankName, bucketBatch, bucketIdOf, codeOf, flushesOf, fruits, grainRecipe, isBankEntry, isBucket, isClosed, isCulture, journeyOf, kindOf, laneOf, methodOf,
  methodText, milestones, needsChoice, nextFlush, passageFrom, plannedBatches, proofDate, recipeFor, rowKey, sameStrain, secondCode, sourceCandidates,
  sourceChain, sourceName, stageLabel, standing, statusOf, strainOf, strainOrParent, targetsFor, targetsSnapshot
} from './planner-model.js';
import { bankArt, batchArt, laneArt, planArt, rackArt, stepArt, sunArt } from './planner-art.js';
import { inWords } from './bucket-plan.js';
import { applyPlanAction } from './today.js';

const number = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(value);
const range = ([low, high]) => `${number(low)}–${grams(high)}`;
const isWeight = value => typeof value === 'number' && Number.isFinite(value);
const hasValue = value => value !== null && value !== undefined && value !== '';
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
// One of a culture's own jars, plates or vault, named in a line about a batch or row of that culture: "Jar A" or "the
// clean-up plate" for the parent's, "LM1 Jar A" or "the LM1 clean-up plate" for the second culture's.
function ownName(item, name) {
  const code = secondCode(item);
  if (!code) return name;
  return name.startsWith('the ') ? `the ${code} ${name.slice('the '.length)}` : `${code} ${name}`;
}
// A row's name inside a sentence: "the clone plates", "the LM1 clone plates", "the vault", "the LM1 vault".
const theName = name => 'the ' + name.replace(/^The /, '').replace(/^[A-Z](?=[a-z])/, first => first.toLowerCase());
const pill = (word, tone = '') => `<span class="status-pill${tone ? ' ' + tone : ''}">${word}</span>`;
const timingPills = { early: pill('Early'), 'on time': pill('On time', 'ok'), due: pill('Expected now', 'due'), late: pill('Late', 'late') };
const standingWords = { below: 'under target', within: 'on target', above: 'over target' };
// The Fix a problem stage for each milestone that runs late, or that comes due on something judged by eye: the grain,
// colonizing, the broth jars or the plates, or else fruiting. A restart plate that hasn't grown goes straight to the
// vault's row for a vial that won't revive.
const fixStage = { grain: 'grain', colonized: 'colonizing', control: 'jars', ready: 'jars', replace: 'jars', cleanup: 'plate', bank: 'plate' };
const fixRows = { revive: ['vault-norevive', 'A vial that won’t revive'] };
const fixLink = key => {
  const [id, title] = fixRows[key] ?? fixStages.find(([stage]) => stage === (fixStage[key] ?? 'fruiting'));
  return `<a href="#fix/${id}">Fix a problem: ${title}</a>`;
};

// The board's lanes, in order: [key, heading, what it holds, what arrives there while it is empty].
const lanes = [
  ['planned', 'Not started', 'What the route starts next, each with its start button.', 'Nothing waits to start: every step of the route has its card.'],
  ['prep', 'Prep', 'Cooked or mixed and cooling, with nothing growing yet.', 'Broth arrives here the day you make it, grain jars the day you start their prep, and a bucket the day you heat its pellets.'],
  ['growing', 'Growing', 'Cloned, inoculated or packed: keep it closed and watch the date.', 'Plates arrive here the day you clone or transfer, broth and grain jars the day you inoculate them, a bucket the day you pack it, and a kit the day you start it.'],
  ['ready', 'Ready', 'Grown and clean: what the next step draws from.', 'Plates, broth and grain jars arrive here the day you mark them ready.'],
  ['fruiting', 'Fruiting', 'Pins, picks and rests.', 'A kit or a bucket arrives here with its first pins.'],
  ['vault', 'Vault', 'The banked copies of each culture you cloned: what is left, and when each is next checked and re-banked.', 'A culture’s vault arrives here on its banking day, as its vials and its backup slants.']
];

/* ---------- Moves ---------- */
// Each move as its undo button names it.
const undoWords = { packed: 'packed today', pins: 'pins today', rest: 'flush over', finish: 'finished', inoculated: 'inoculated today', ready: 'ready today' };
const undoWord = (grow, action) => isCulture(grow) && action === 'finish' ? 'used up'
  : kindOf(grow) === 'grain' && action === 'ready' ? 'fully white today' : undoWords[action];

// A planner button. Its accessible name adds the batch's name to the words on it.
const moveButton = (id, name, action, text, primary = false) =>
  `<button class="${primary ? 'button' : 'small-button'}" type="button" data-grow-action="${action}" data-id="${escape(id)}" aria-label="${escape(`${text}, ${name}`)}">${text}</button>`;

// The usual next move for a batch, if it has one: [action, the words on its button]. A bucket is packed from prep, or,
// saved before grain jars had cards of their own, from its grain jars. Grain is inoculated after its prep and marked
// fully white once grown. The kit and the buckets then pin, fruit and rest.
function nextMove(grow) {
  const kind = kindOf(grow);
  if (isBucket(grow) && (grow.stage === 'Prep' || grow.stage === 'Grain bag')) return ['packed', 'Bucket packed today'];
  if (isCulture(grow)) {
    if (grow.stage === 'Prep') return kind === 'plates' ? null : ['inoculated', 'Inoculated today'];
    if (grow.stage === 'Colonizing' || grow.stage === 'Grain bag') return ['ready', kind === 'grain' ? 'Fully white today' : 'Ready today'];
    return null;
  }
  if (grow.stage === 'Colonizing' || (grow.stage === 'Pinning' && kind === 'kit' && !grow.pins)) return ['pins', 'Pins today'];
  if (grow.stage === 'Resting') return ['pins', 'New pins today'];
  if (grow.stage === 'Fruiting') return ['rest', 'This flush is over'];
  return null;
}

// The small button that closes a batch: "Mark finished", or "Used up" once grain, broth or plates are ready. Packing a
// bucket uses up the grain made for it, but that grain has the button too, for a load that goes elsewhere or in the
// bin. Something that fails before it is ready is marked lost under Edit batch, with its cause.
function closeMove(grow) {
  if (isClosed(grow)) return null;
  if (!isCulture(grow)) return ['finish', 'Mark finished'];
  return grow.stage === 'Ready' ? ['finish', 'Used up'] : null;
}

// The source a move takes from a list of candidates, best first: the one chosen in the list beside its button, else the
// first. Candidates of more than one strain need a choice, so the move waits for one.
function pickFrom(choices, from) {
  const chosen = from ? choices.find(item => item.id === from) : null;
  if (chosen) return { source: chosen };
  return needsChoice(choices) ? { ask: true } : { source: choices[0] ?? null };
}

// What a move on this batch could name as its source, best first (sourceCandidates in planner-model.js).
const candidatesFor = (state, grow) => sourceCandidates(state, {
  id: grow.id, kind: kindOf(grow), role: grow.role, species: grow.species, bucket: isBucket(grow) ? bucketIdOf(grow) : grow.bucket
});
// The moves that name a source: packing a bucket from prep, and inoculating.
const takesSource = (grow, action) => (action === 'packed' && grow.stage === 'Prep') || action === 'inoculated';
const passageText = item => hasValue(item.passage ?? item.generation) ? ` · P${item.passage ?? item.generation}` : '';

// The list beside a move's button when what it could be made from isn't all one strain, so you choose rather than the
// planner guessing. app.js sends the choice with the move.
const fromSelect = choices => `<label class="planner-from">Made from <select data-grow-from>
    <option value="">Choose</option>${choices.map(item => `<option value="${escape(item.id)}">${escape(sourceName(item))} · ${escape(strainOf(item))}${passageText(item)}</option>`).join('')}
  </select></label>`;

function moves(state, grow, today) {
  const buttons = [];
  const next = isClosed(grow) ? null : nextMove(grow);
  if (next) {
    const choices = takesSource(grow, next[0]) ? candidatesFor(state, grow) : [];
    if (needsChoice(choices)) buttons.push(fromSelect(choices));
    buttons.push(moveButton(grow.id, grow.name, ...next, true));
  }
  const close = closeMove(grow);
  if (close) buttons.push(moveButton(grow.id, grow.name, ...close));
  const undo = grow.undo?.date === today && undoWord(grow, grow.undo.action);
  if (undo) buttons.push(moveButton(grow.id, grow.name, 'undo', `Undo: ${undo}`));
  return buttons.length ? `<div class="planner-actions">${buttons.join('')}</div>` : '';
}

/* ---------- Sheets ---------- */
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
// batch-, the prefix of the ids that #grows/<id> links to.
const foldId = (part, key) => `${part}-${escape(key)}`;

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

// What was recorded for a milestone: its date ("Done" when it was plainly passed without one), its grams against the
// target, and its timing word, with what an early record means when the milestone says (the clear-broth check skipped).
function recordedCell(milestone) {
  const { recorded, timing, targetG, early } = milestone;
  if (!recorded) return timing ? timingPills[timing] : '—';
  const parts = [recorded.date ? displayDate(recorded.date) : 'Done'];
  if (recorded.grams !== undefined) parts.push(grams(recorded.grams) + (targetG ? `, ${standingWords[standing(recorded.grams, targetG)]}` : ''));
  return parts.join(' · ') + (timing ? ' ' + timingPills[timing] : '') + (timing === 'early' && early ? ` (${early})` : '');
}

// What to expect: each milestone's window (or, before its date exists, how long after what), its gram target, and what
// was recorded with its timing word, then the total against the species' total target. withRecorded false leaves out
// what was recorded, for a batch not started yet; compact leaves out the targets, for grain, broth and plates.
function expectSheet(grow, name, list, withRecorded = true, compact = false) {
  const t = targetsFor(grow);
  const total = yieldOf(grow);
  const heading = item => item.label + (item.optional ? ' <span class="planner-optional">(optional)</span>' : '');
  const target = item => compact ? [] : [item.targetG ? range(item.targetG) : '—'];
  const rows = list.map(item => [heading(item), item.from ? whenText(item) : spanText(item), ...target(item), ...(withRecorded ? [recordedCell(item)] : [])]);
  if (!compact && t.totalG) rows.push(['Total', `${t.flushes[0]}–${t.flushes[1]} flushes`, range(t.totalG), ...(withRecorded ? [total ? `${grams(total)}, ${standingWords[standing(total, t.totalG)]}${isClosed(grow) ? '' : ' so far'}` : '—'] : [])]);
  else if (!compact && withRecorded && total) rows.push(['Total', '—', '—', grams(total)]);
  if (!rows.length) return '';
  const figures = withRecorded && !compact ? [
    Number(grow.dry) > 0 && total > 0 ? `${(100 * total / grow.dry).toFixed(1)}% biological efficiency on ${grams(grow.dry)} of dry pellets` : '',
    total > 0 && hasValue(grow.cost) ? `${usd(grow.cost * gramsPerPound / total)}/lb` : ''
  ].filter(Boolean) : [];
  const notes = [figures.length ? figures.join(' · ') + '.' : '', withRecorded && !compact && t.saved ? `Targets saved with the batch ${displayDate(t.saved)}.` : ''].filter(Boolean);
  const columns = ['Expect', 'When', ...(compact ? [] : ['Target']), ...(withRecorded ? ['Recorded'] : [])];
  return `<div class="planner-sheet planner-expect">${sheet('What to expect' + forName(name), columns, rows, true)}${notes.length ? `<p class="help">${notes.join(' ')}</p>` : ''}</div>`;
}

/* ---------- Prep ---------- */
// The bench card each kind's prep follows, by its id in route.js sessions.
const benchCard = { oyster: 'pack', lion: 'pack', grain: 'grain', lc: 'pot' };

// A batch's prep steps: [key, words], each with the one number it needs, from route.js. The key is what a tick saves,
// so it never changes. The bench card has the whole method. Without a probe, the bucket's hold follows the handbook's
// fallback: covered, and logged as unmeasured.
function prepSteps(grow) {
  const kind = kindOf(grow), P = R.bucketPlan, G = R.grainJar;
  if (isBucket(grow)) {
    const recipe = recipeFor(grow);
    return [
      ['weigh', `Weigh ${grams(recipe.pelletsG)} of pellets and ${grams(recipe.waterG)} of water, on the weigh-out sheet`],
      ['pour', 'Pour the water just off the boil, stir and cover'],
      ['hold', `Hold ${P.holdF} °F for about ${P.holdHours} hours by the probe; with no probe, keep it covered and note the batch as unmeasured`],
      ['cool', 'Cool it covered overnight']
    ];
  }
  if (kind === 'grain') {
    return [
      ['soak', `Soak the rye ${G.soakHours} hours`],
      ['simmer', `Simmer ${G.simmerMin} minutes, drain, and dry the surface`],
      ['fill', `Fill the jars, leaving ${G.headroomIn} inches of headroom`],
      ['canner', `Canner, ${G.cannerMinutes} minutes`],
      ['cool', 'Cool them, and label the control jar']
    ];
  }
  if (kind === 'lc') {
    const broth = grow.role === 'jarA' || grow.role === 'jarB' ? R.broth[grow.role] : null;
    return [
      ['mix', broth ? `Stir ${broth.maltG} g of light malt into ${broth.waterMl} mL of distilled water` : `Mix ${R.broth.maltPercent}% light malt broth, under ${R.broth.maxMl} mL a jar`],
      ['lid', 'Filtered lid finger-tight, with foil over it'],
      ['cook', `Pot, ${R.pot.minutes} minutes, then a ${R.pot.release}`],
      ['clear', `Leave it ${R.broth.clearCheckDays} days and check the broth stays clear`]
    ];
  }
  return [];
}

// Grain jars' prep also says how much rye to weigh, from the recipe of the bucket they're for, and keeps what you weighed.
function ryeWeigh(state, grow) {
  const recipe = grainRecipe(state, grow);
  const amount = recipe
    ? `about ${grams(recipe.ryeG)} of dry rye in ${inWords(recipe.jars)} quart ${recipe.jars === 1 ? 'jar' : 'jars'} for ${escape(grow.bucket)}`
    : `${R.grainJar.quartRyeMinG}–${R.grainJar.quartRyeMaxG} g of dry rye for each quart jar`;
  return `<p>Weigh ${amount}, plus a control jar.</p>
    <form class="planner-prep-weigh" data-form="weigh" data-id="${grow.id}">
      <label>Dry rye you weighed (g) ${numberInput('dry', grow.dry ?? '', 'inputmode="decimal"')}</label>
      <div class="form-actions"><button class="button secondary" type="submit" aria-label="Save dry rye, ${escape(grow.name)}">Save</button></div>
    </form>`;
}

// The prep list: each step a box you tick, saved with the batch, under grain's rye to weigh. It sits on the card's face
// while the batch is in prep, then in the card's fold as a record of what was ticked.
function prepBlock(state, grow) {
  const steps = prepSteps(grow);
  const ticked = new Set(grow.prep ?? []);
  const inPrep = grow.stage === 'Prep';
  if (!steps.length || (!inPrep && !grow.prepared && !ticked.size)) return '';
  const [card, title] = sessions.find(([id]) => id === benchCard[kindOf(grow)]);
  const done = steps.filter(([key]) => ticked.has(key)).length;
  return `<div class="planner-prep"><h4>Prep${forName(grow.name)}${inPrep ? '' : `: ${done} of ${steps.length} ticked`}</h4>
    ${kindOf(grow) === 'grain' ? ryeWeigh(state, grow) : ''}
    <ul class="planner-prep-list">${steps.map(([key, words]) => `<li><label class="inline"><input type="checkbox" data-prep="${key}" data-id="${grow.id}"${ticked.has(key) ? ' checked' : ''}> ${words}</label></li>`).join('')}</ul>
    <p class="help">The whole method is on its bench card, <a href="#cards/${card}">${title}</a>.</p>
  </div>`;
}

// In prep, what inoculating grain or a broth jar means, in a line beside its button, naming its own culture's jar or
// plate.
function inoculateHint(grow) {
  const kind = kindOf(grow);
  const words = kind === 'grain' ? `Inoculate each jar with ${R.syringeDay.grainMl} mL of ${ownName(grow, 'Jar B')}.`
    : kind === 'lc' && grow.role === 'jarA' ? `Inoculate it with a square from ${ownName(grow, 'the clean-up plate')}, or from ${ownName(grow, 'the restart plate')}.`
    : kind === 'lc' && grow.role === 'jarB' ? `Inoculate it with a few mL of ${ownName(grow, 'Jar A')}.` : '';
  return words ? `<p class="help planner-hint">${words}</p>` : '';
}

/* ---------- Cards ---------- */
// The day count's words: [what it counts since, what was done today], by the date it counts from.
function sinceWords(grow, anchor) {
  const kind = kindOf(grow);
  if (anchor === 'packed') return ['packing', 'packed'];
  if (isBucket(grow)) return grow.stage === 'Prep' || grow.prepared ? ['heating the pellets', 'pellets heated'] : ['injecting', 'injected'];
  if (anchor === 'prepared') return kind === 'lc' ? ['making the broth', 'broth made'] : ['prep began', 'prep started'];
  if (kind === 'grain' || kind === 'lc') return ['inoculating', 'inoculated'];
  if (kind === 'plates') return ({ clone: ['cloning', 'cloned'], cleanup: ['the transfer', 'transferred'], restart: ['plating', 'plated'] })[grow.role] ?? ['', 'started'];
  return ['', 'started'];
}

// The status line: the stage, the day count (none once grain, broth or plates are ready, and wait for the next step),
// and the next thing to expect with its dates, what is late and where Fix a problem covers it, or, with nothing left to
// expect, what has been picked so far.
function statusLine(grow, status) {
  const stage = `<strong>${escape(stageLabel(grow))}</strong>`;
  const total = yieldOf(grow);
  if (isClosed(grow)) {
    const count = flushesOf(grow).length;
    return stage + (total ? ` · ${grams(total)} in ${count} ${count === 1 ? 'flush' : 'flushes'}` : '');
  }
  const [since, done] = sinceWords(grow, status.anchor);
  const parts = [stage];
  const counting = !(isCulture(grow) && grow.stage === 'Ready');
  if (counting && status.days === 0) parts.push(`${done} today`);
  else if (counting && status.days > 0) parts.push(`day ${status.days}${since ? ' since ' + since : ''}`);
  const { next } = status;
  if (next?.timing === 'late') parts.push(`${timingPills.late} ${expectText(next)}. ${fixLink(next.key)}`);
  else if (next) parts.push(expectText(next) + (next.timing === 'due' ? ` ${timingPills.due}${next.byEye ? `. ${fixLink(next.key)}` : ''}` : ''));
  else if (total) parts.push(`${grams(total)} picked so far`);
  return parts.join(' · ');
}

// What the batch was made from, for its card's face: its culture code, its P number and its nearest source by name. A
// batch with no source keeps the older free-text lineage it was saved with.
function lineageText(state, grow) {
  const chain = sourceChain(state, grow);
  const passage = hasValue(grow.passage) ? grow.passage : null;
  if (chain.length) return [escape(codeOf(state, grow)), passage !== null ? 'P' + passage : '', 'from ' + escape(sourceName(chain[0]))].filter(Boolean).join(' · ');
  // A bucket's (or test bag's) P number is its grain's; the kit, an outdoor bed, grain, broth and plates carry their own.
  // Its own isn't repeated when the culture text already gives it, as the kit's "PO1 · P0 · kit" does.
  const grainP = fruits(grow) && kindOf(grow) !== 'kit' && grow.method !== 'Outdoor bed or log';
  const named = !grainP && passage !== null && new RegExp(`\\bP${passage}\\b`).test(grow.culture ?? '');
  return [grow.culture ? 'From ' + escape(grow.culture) : '', grow.jarA ? 'via ' + escape(grow.jarA) : '', grow.jarB ? escape(grow.jarB) : '', passage !== null && !named ? (grainP ? 'grain at P' : 'P') + passage : ''].filter(Boolean).join(', ');
}

// The dates a batch has, by what happened on each.
function datesText(grow) {
  const kind = kindOf(grow), growing = grow.stage !== 'Prep';
  const rows = isBucket(grow)
    ? [[grow.prepared || !growing ? 'Pellets heated' : 'Injected', grow.prepared || grow.started], ['Packed', grow.packed], ['First pins', grow.pins], ['Planned next harvest', grow.expected]]
    : kind === 'grain' || kind === 'lc'
      ? [[kind === 'lc' ? 'Broth made' : 'Prep began', grow.prepared || (growing ? '' : grow.started)], ['Inoculated', growing ? grow.started : ''], [kind === 'lc' ? 'Ready' : 'Fully white', grow.ready]]
      : kind === 'plates'
        ? [[({ clone: 'Cloned', cleanup: 'Transferred', restart: 'Plated' })[grow.role] ?? 'Started', grow.started], ['Ready', grow.ready]]
        : [[kind === 'kit' || grow.method === 'Outdoor bed or log' ? 'Started' : 'Injected', grow.started], ['Packed', grow.packed], ['First pins', grow.pins], ['Planned next harvest', grow.expected]];
  return rows.filter(([, date]) => date).map(([label, date]) => `${label} ${displayDate(date)}`).join(' · ');
}

// Whether a batch is fruiting: it fruits or rests, or pins with a pins date, since a pick is what you log most then. A
// kit still waiting for pins has nothing to pick for a week.
const isFruiting = grow => grow.stage === 'Fruiting' || grow.stage === 'Resting' || (grow.stage === 'Pinning' && Boolean(grow.pins));

// The harvest log and its form: open on the card's face while the batch is fruiting, and otherwise closed in its fold.
function harvestLog(grow, today) {
  const open = isFruiting(grow);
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

const editFold = (state, grow) => `<details class="planner-edit" id="${foldId('edit', grow.id)}"><summary>Edit batch${forName(grow.name)}</summary>${growForm(state, grow)}<div class="form-actions"><button class="small-button" type="button" data-remove-grow="${grow.id}" aria-label="Delete batch ${escape(grow.name)}">Delete batch</button></div></details>`;
// Where focus goes after a move whose message sends you to Edit batch: its fold's button, inside the card's open fold.
const editFocus = '.planner-edit > summary';
const heading = grow => `<h3 tabindex="-1">${escape(grow.name)}${grow.stage === 'Lost' ? ' <span class="status-pill late">Lost</span>' : ''}</h3>`;

/* ---------- Pictures (planner-art.js) ---------- */
// A picture in a tile tinted for its lane ('closed' for finished and lost, 'sun' for Today's outlook), hidden from
// screen readers, since the words beside it say the same.
const tile = (lane, svg, track = '') => `<span class="planner-pic sg-tokens is-${lane}" aria-hidden="true">${svg}${track}</span>`;
// Under an open batch's picture, its journey as a track: a segment for each step, filled through the step it is at.
const trackOf = journey => journey ? `<span class="planner-track">${journey.steps.map((_, i) => `<span${i < journey.at ? ' class="is-filled"' : ''}></span>`).join('')}</span>` : '';
// The top of a card: its picture beside its name and the lines under it.
const cardHead = (pic, title) => `<div class="planner-head">${pic}<div class="planner-title">${title}</div></div>`;
// The first thing in a card's fold: the steps of its kind in pictures, each tile tinted for that step's lane. On an open
// batch's card the step it is at is ringed and the ones after it paler; a finished, lost or Not started one marks none.
const stepLanes = { prep: 'prep', colonizing: 'growing', waiting: 'growing', ready: 'ready', pinning: 'fruiting', fruiting: 'fruiting', resting: 'fruiting' };
function stagesStrip(item, name, open = false) {
  const journey = journeyOf(item);
  if (!journey) return '';
  const at = open ? journey.at : 0, options = { role: item.role, lion: Boolean(secondCode(item)), method: item.method };
  const steps = journey.steps.map(({ key, label }, i) => {
    const mark = i + 1 === at ? ' aria-current="step"' : open && i + 1 > at ? ' class="is-later"' : '';
    return `<li${mark}>${tile(stepLanes[key], stepArt(kindOf(item), key, options))}<span>${escape(label)}</span></li>`;
  }).join('');
  return `<div class="planner-stages"><h4>Stage by stage${forName(name)}</h4><ol>${steps}</ol><p class="help">The pictures show the stage you recorded, not how far your batch has really grown.</p></div>`;
}

// A batch's history, for its card's fold: its whole line when it came through more than one batch, its dates, what it
// was lost to and its notes.
function history(state, grow) {
  const chain = sourceChain(state, grow), dates = datesText(grow);
  return [
    chain.length > 1 ? `<p class="lineage">Made from, nearest first: ${chain.map(item => escape(sourceName(item))).join(', ')}</p>` : '',
    dates ? `<p>${dates}</p>` : '',
    grow.loss ? `<p class="loss">Lost to: ${escape(grow.loss)}. <a href="#fix">What to change next time</a></p>` : '',
    grow.notes ? `<p>${escape(grow.notes)}</p>` : ''
  ].filter(Boolean).join('\n    ');
}

// What a card is, in a line short enough for a phone: its strain and kind, with how many grain jars or plates and
// which bucket the grain is for ("Pearl oyster · 1 grain jar for O1", "Pearl oyster · 3 agar plates"), and for Jar A
// or Jar B its job ("Pearl oyster · Liquid culture · parent jar").
const jarJobs = { jarA: 'parent jar', jarB: 'working jar' };
function kindLine(grow) {
  const kind = kindOf(grow);
  const what = kind === 'grain' && grow.count ? plural(grow.count, 'grain jar')
    : kind === 'plates' && grow.count ? plural(grow.count, 'agar plate')
    : kind === 'lc' && jarJobs[grow.role] ? `Liquid culture · ${jarJobs[grow.role]}`
    : escape(methodText(grow.method));
  return `${escape(grow.species)} · ${what}${kind === 'grain' && grow.bucket ? ' for ' + escape(grow.bucket) : ''}`;
}

// What a ready batch feeds next, as one line on its face, linking to that card or its row while one of its strain is
// on the board, and naming it unlinked while none is: the clone plates feed the clean-up transfer, the clean-up plates
// the vault and Jar A, a restart plate Jar A, Jar A Jar B, Jar B the grain jars, and grain made for a bucket that bucket.
// A jar or the vault is its own culture's, by name and by row: the second culture's carry its code.
function feedsLine(state, grow, plans) {
  if (grow.stage !== 'Ready') return '';
  const kind = kindOf(grow), code = secondCode(grow);
  const kin = item => sameStrain(strainOrParent(item), strainOrParent(grow));
  const open = state.grows.filter(other => other.id !== grow.id && !isClosed(other) && kin(other));
  const rows = plans.filter(kin);
  const byKey = key => rows.find(plan => plan.key === key);
  // Its culture's row for a step of the route.
  const row = step => byKey(rowKey(step, code));
  const link = (target, words) => target ? `<a href="#grows/${escape(target[0])}">${words ?? escape(target[1])}</a>` : words ?? '';
  // The next batch of a kind and role: its row in Not started, else its open card, one waiting in prep first.
  const nextOf = (ofKind, role) => {
    const plan = row(role);
    if (plan) return [`plan-${plan.key}`, plan.name];
    const batch = open.filter(other => kindOf(other) === ofKind && other.role === role)
      .sort((a, b) => (b.stage === 'Prep') - (a.stage === 'Prep') || String(b.started ?? '').localeCompare(String(a.started ?? '')))[0];
    return batch ? [batch.id, batch.name] : null;
  };
  let text = '';
  if (kind === 'plates' && grow.role === 'clone') text = `Next: ${link(nextOf('plates', 'cleanup'), 'the clean-up transfer')}.`;
  else if (kind === 'plates' && grow.role === 'cleanup') {
    const vials = (state.bank ?? []).find(entry => entry.type === 'water' && kin(entry));
    const vault = row('vault') ? [`plan-${row('vault').key}`] : vials ? [`vault-${vials.id}`] : null;
    text = `Next: ${link(vault, ownName(grow, 'the vault'))} and ${link(nextOf('lc', 'jarA'), ownName(grow, 'Jar A'))}.`;
  } else if (kind === 'plates' && grow.role === 'restart') text = `Next: ${link(nextOf('lc', 'jarA'), ownName(grow, 'Jar A'))}.`;
  else if (kind === 'lc' && grow.role === 'jarA') text = `Next: ${link(nextOf('lc', 'jarB'), ownName(grow, 'Jar B'))}.`;
  else if (kind === 'lc' && grow.role === 'jarB') {
    const waiting = open.find(other => kindOf(other) === 'grain' && other.stage === 'Prep');
    const bucket = rows.find(plan => isBucket({ method: plan.method }) && !plan.grain);
    text = `Next: ${waiting ? link([waiting.id], escape(waiting.name)) : link(bucket ? [`plan-${bucket.key}`] : null, 'grain jars')}.`;
  } else if (kind === 'grain' && grow.bucket) {
    const plan = byKey(grow.bucket), batch = plan ? null : bucketBatch(state.grows, grow.bucket);
    const running = batch && !isClosed(batch) && kin(batch) ? batch : null;
    const target = plan ? [`plan-${plan.key}`] : running ? [running.id] : null;
    const then = plan ? ' Heat its pellets the evening before you pack.' : running?.stage === 'Prep' ? ' Pack it once its pellets have cooled.' : '';
    text = `Next: ${link(target, escape(grow.bucket))}.${then}`;
  }
  return text ? `<p class="planner-next">${text}</p>` : '';
}

// A batch's card. Its face: its picture beside its name, what it is and what it came from, then where it stands and its
// moves; in prep, its prep list, what inoculating means, and a bucket's weigh-out sheet; once ready, what it feeds next;
// and while it fruits, the harvest log. Everything else waits in one fold below, closed, with the same short button on
// every card, "Details and Edit batch": its stages in pictures, what to expect, the weigh-out and the prep once past
// prep, its history, the harvest log while it isn't fruiting, and Edit batch last. A bucket in prep is wide, for its
// sheets, and so is any card with its fold open (style.css). Grain, broth and plates are compact, with their table of
// what to expect as a list.
const moreLabel = 'Details and Edit batch';
function batchCard(state, grow, today, status, plans) {
  const recipe = recipeFor(grow);
  const inPrep = grow.stage === 'Prep', culture = isCulture(grow);
  const harvestsOnFace = fruits(grow) && isFruiting(grow);
  const lineage = lineageText(state, grow);
  const face = inPrep && recipe
    ? `<div class="planner-sheets">${prepBlock(state, grow)}${weighSheet(grow, grow.name, recipe)}</div>`
    : inPrep ? prepBlock(state, grow) : '';
  const expect = status.milestones.length ? expectSheet(grow, grow.name, status.milestones, true, culture) : '';
  const weighOut = recipe && !inPrep ? weighSheet(grow, grow.name, recipe) : '';
  const prep = inPrep ? '' : prepBlock(state, grow);
  const past = history(state, grow);
  const harvests = fruits(grow) && !harvestsOnFace ? harvestLog(grow, today) : '';
  const sheets = expect && weighOut ? `<div class="planner-sheets">${expect}${weighOut}</div>` : expect + weighOut;
  const classes = ['record', 'planner-card', culture ? 'is-compact' : '', inPrep && recipe ? 'is-wide' : '', grow.stage === 'Lost' ? 'is-lost' : ''].filter(Boolean).join(' ');
  const open = !isClosed(grow);
  const pic = tile(open ? laneOf(grow) : 'closed', batchArt(grow), open ? trackOf(journeyOf(grow)) : '');
  return `<article class="${classes}" id="batch-${grow.id}">
    ${cardHead(pic, `${heading(grow)}
    <p class="planner-kind">${kindLine(grow)}</p>
    ${lineage ? `<p class="lineage">${lineage}</p>` : ''}`)}
    <p class="planner-status">${statusLine(grow, status)}</p>
    ${moves(state, grow, today)}
    ${inPrep ? inoculateHint(grow) : ''}
    ${feedsLine(state, grow, plans)}
    ${face}
    ${harvestsOnFace ? harvestLog(grow, today) : ''}
    <details class="planner-more" id="${foldId('more', grow.id)}"><summary>${moreLabel}${forName(grow.name)}</summary>
    ${stagesStrip(grow, grow.name, open)}
    ${sheets}
    ${prep}
    ${past}
    ${harvests}
    ${editFold(state, grow)}
    </details>
  </article>`;
}

// A bank entry's card in the Vault lane. Its face: what it is, how it stands and what is left, and the Bank log's three
// buttons, which app.js sends to bankAction; while it has never been checked, a line saying to prove it with one plug
// (or a slant's scraping) on the run sheet's day for proving the vault, or now once that day has come. In its fold:
// when it is next checked and re-banked, what it was cut from and when. Its history and Edit form stay in the Bank log.
const unproven = entry => !entry.lastCheck && entry.left > 0;
const proofWords = (entry, today) => `plate one ${entry.type === 'slant' ? 'scraping' : 'plug'} ${proofDate(entry) <= today ? 'now' : 'about ' + displayDate(proofDate(entry))}`;
function vaultCard(state, entry, today) {
  const [tone, status, nextCheck, renewBy] = entryStatus(entry, today);
  const [label] = storageTypes[entry.type] ?? storageTypes.water;
  const name = bankName(entry);
  const chain = sourceChain(state, entry);
  const button = (action, text) => `<button class="small-button" type="button" data-bank-action="${action}" data-id="${escape(entry.id)}"${action === 'use' && !(entry.left > 0) ? ' disabled' : ''} aria-label="${escape(`${text}, ${name}`)}">${text}</button>`;
  const proof = unproven(entry) ? `<p>Not proven yet. ${proofWords(entry, today).replace(/^./, first => first.toUpperCase())} and tap Check passed when it grows clean. <a href="#plan/prove">Prove the vault</a></p>` : '';
  // Under its status line, its containers as a rack of tubes, the used ones empty.
  const rack = rackArt(entry);
  return `<article class="record planner-card is-compact is-vault" id="batch-vault-${escape(entry.id)}">
    ${cardHead(tile('vault', bankArt(entry)), `<h3 tabindex="-1">${escape(name)}</h3>
    <p class="planner-kind">${escape(entry.strain)} · ${label} · P${escape(entry.generation)}</p>`)}
    <p class="planner-status">${pill(status, tone)} · ${entry.left} of ${entry.count} left</p>
    ${rack ? `<div class="planner-rack sg-tokens" aria-hidden="true">${rack}</div>` : ''}
    ${proof}
    <div class="planner-actions">${button('use', 'Use one')}${button('check-pass', 'Check passed')}${button('check-fail', 'Check failed')}</div>
    <details class="planner-more" id="${foldId('more', 'vault-' + entry.id)}"><summary>Next check and history${forName(name)}</summary>
    <p>Next check ${displayDate(nextCheck)} · Re-bank by ${displayDate(renewBy)}</p>
    ${chain.length ? `<p class="lineage">From ${chain.map(item => escape(sourceName(item))).join(', ')}</p>` : ''}
    <p class="help">Banked ${displayDate(entry.banked)}${entry.location ? ' · ' + escape(entry.location) : ''}. Its history and Edit form are in your <a href="#bank-log/tracker">Bank log</a>.</p>
    </details>
  </article>`;
}

/* ---------- Not started ---------- */
// The parent's kit's start button, and a line about the run sheet's clock, which that kit's start date shares.
function kitStart(state, today) {
  const arrival = state.plan?.arrival ?? '';
  if (!arrival) return ['Start the kit today', 'This starts the run sheet’s clock from today too.'];
  if (arrival <= today) return [`Start the kit (arrived ${displayDate(arrival)})`, ''];
  return ['Start the kit today', `The run sheet expects it ${displayDate(arrival)} and keeps counting from then.`];
}

// Where a waiting bucket's grain stands: none yet, in prep, colonizing with its window, or ready.
function grainState(grain, today) {
  if (!grain) return 'Its grain: none yet.';
  const link = `<a href="#grows/${grain.id}">${escape(grain.name)}</a>`;
  if (grain.stage === 'Prep') return `Its grain: ${link}, in prep since ${displayDate(grain.prepared || grain.started)}.`;
  if (grain.stage === 'Ready') return `Its grain: ${link}, fully white${grain.ready ? ' since ' + displayDate(grain.ready) : ''} and ready.`;
  const next = statusOf(grain, today).next;
  return `Its grain: ${link}, colonizing${next ? '; ' + expectText(next) : ''}.`;
}

// The start row for the clone, clean-up or restart plates, Jar A or Jar B: what it is, its start button (beside the
// list to choose a source when the plates' candidates aren't one strain), and what to expect. Each names its own
// culture's jars, plates and vault, and the second culture's clone plates follow the plan's lion's mane step.
// [button, what it is, a help line or '']
const cultureStarts = {
  clone: ['Cloned today', plan => secondCode(plan)
    ? 'Small pieces from inside a young, firm head from the kit, on each plate. Clone it in its own session, never the same one as oyster plates.'
    : `Tissue from inside a young mushroom from the kit, ${R.clone.pieces} pieces on each plate.`, ''],
  cleanup: ['Transferred today', plan => `A wedge from the cleanest edge of ${ownName(plan, 'the clone plates')} onto each fresh plate: the copy you bank.`, ''],
  restart: ['Plated from a vial today', plan => `A plug from one ${ownName(plan, 'vault vial')}, lowest number first, on a fresh plate. When it grows clean, a wedge from its edge starts ${escape(plan.feeds)}.`,
    'This logs the vial as used in your <a href="#bank-log/tracker">Bank log</a>.'],
  jarA: ['Broth made today', plan => `${R.broth.jarA.waterMl} mL of broth from the pot run. The first ${ownName(plan, 'Jar A')} is inoculated from ${ownName(plan, 'the clean-up plate')} at the banking session; a later one from a restart plate grown from a vault vial.`, ''],
  jarB: ['Broth made today', plan => `${R.broth.jarB.waterMl} mL of broth from the pot run. It takes a few mL of ${ownName(plan, 'Jar A')} once ${ownName(plan, 'Jar A')} has grown, and feeds the grain jars.`, '']
};
function culturePlanCard(state, plan, today) {
  const draft = { method: plan.method, role: plan.role, species: plan.species, stage: plan.kind === 'lc' ? 'Prep' : 'Colonizing', harvests: [] };
  const [text, summary, help] = cultureStarts[plan.role];
  const choices = plan.kind === 'plates' ? sourceCandidates(state, { kind: 'plates', role: plan.role, species: plan.species }) : [];
  const what = plan.kind === 'plates' ? plural(plan.count, 'plate') : 'the ' + jarJobs[plan.role];
  return `<article class="record planner-card is-planned" id="batch-plan-${plan.key}">
    <h3>${escape(plan.name)} · ${what}</h3>
    ${tile('planned', planArt(plan))}
    <p>${summary(plan)}</p>
    <div class="planner-actions">${needsChoice(choices) ? fromSelect(choices) : ''}${moveButton(plan.key, plan.name, 'start', text, true)}</div>
    ${help ? `<p class="help">${help}</p>` : ''}
    <details id="${foldId('planned', plan.key)}"><summary>What to expect${forName(plan.name)}</summary>${stagesStrip(plan, plan.name)}${expectSheet(draft, plan.name, milestones(draft, today), false, true)}</details>
  </article>`;
}

// A culture's vault's start row while the bank log has nothing of its strain: its vials and slants, from its clean-up
// plates, as two entries.
function vaultPlanCard(state, plan) {
  const choices = sourceCandidates(state, { kind: 'vault', species: plan.species });
  const [water, slant] = [storageTypes.water, storageTypes.slant];
  return `<article class="record planner-card is-planned" id="batch-plan-${plan.key}">
    <h3>${escape(plan.name)} · ${R.bank.vials} water vials and ${R.bank.slants} ${R.names.slants}</h3>
    ${tile('planned', planArt(plan))}
    <p>Cut from ${ownName(plan, 'the clean-up plate')} in one sitting. A vial is checked every ${water[2]} months and a slant every ${slant[2]}, and the vault is re-banked within ${R.bank.renewYears} years.</p>
    <div class="planner-actions">${needsChoice(choices) ? fromSelect(choices) : ''}${moveButton(plan.key, plan.name, 'start', 'Banked today', true)}</div>
    <p class="help">This logs both in your <a href="#bank-log/tracker">Bank log</a> and puts them in the Vault lane.</p>
  </article>`;
}

// The second culture's kit row, in the plan's words for that kit. The kit booklet in route.js is the oyster kit's, so
// the row has none of its soak, sprays or windows, and starting it leaves the run sheet's clock alone.
function secondKitCard(plan) {
  return `<article class="record planner-card is-planned" id="batch-plan-${plan.key}">
    <h3>${escape(plan.name)}</h3>
    ${tile('planned', planArt(plan))}
    <p>Fruit it as its instructions say. It likes it cool and humid: ${R.second.fruitF} °F and ${R.second.humidity} humidity on its seller’s block sheet. Clone a young, firm head before its spines lengthen, and weigh every pick.</p>
    <div class="planner-actions">${moveButton(plan.key, plan.name, 'start', 'Start the kit today', true)}</div>
    <p class="help">Once it’s started, its plates, jars and vault get rows of their own here.</p>
  </article>`;
}

function planCard(state, plan, today) {
  if (plan.kind === 'vault') return vaultPlanCard(state, plan);
  if (plan.kind === 'lc' || plan.kind === 'plates') return culturePlanCard(state, plan, today);
  if (plan.kind === 'kit' && secondCode(plan)) return secondKitCard(plan);
  // The batch the start button will make, before it has any dates.
  const draft = { method: plan.method, stage: plan.kind === 'kit' ? 'Pinning' : 'Prep', harvests: [] };
  const recipe = recipeFor(draft), t = targetsFor(draft);
  const title = plan.kind === 'kit' ? plan.name : `${plan.name} · ${plan.species} bucket`;
  const buttons = [];
  let summary, help = '';
  if (plan.kind === 'kit') {
    const [text, line] = kitStart(state, today);
    buttons.push(moveButton(plan.key, plan.name, 'start', text, true));
    help = line;
    summary = `Soak it ${R.kit.soakHours} hours, then mist under the flaps twice a day. Pins in ${t.pinDays[0]}–${t.pinDays[1]} days and a first harvest in ${t.harvestDays[0]}–${t.harvestDays[1]}, with no gram target yet, so weigh every pick.`;
  } else {
    // With no grain yet, its prep is the step to take; once the grain is ready, heating the pellets. While the grain
    // is in prep or colonizing, the pellets wait as a small button under the line saying where the grain stands.
    if (!plan.grain) buttons.push(moveButton(`grain-${plan.key}`, plan.name, 'start', 'Grain prep started today', true));
    buttons.push(moveButton(plan.key, plan.name, 'start', 'Pellets heated today', plan.grain?.stage === 'Ready'));
    summary = `${grams(recipe.pelletsG)} pellets, ${grams(recipe.waterG)} boiling water and ${grams(recipe.spawnG)} of grain spawn (${recipe.spawnPercent}%). Target ${range(t.totalG)} over ${t.flushes[0]}–${t.flushes[1]} flushes.`;
  }
  return `<article class="record planner-card is-planned" id="batch-plan-${plan.key}">
    <h3>${escape(title)}</h3>
    ${tile('planned', planArt(plan))}
    <p>${summary}</p>
    ${plan.kind === 'kit' ? '' : `<p>${grainState(plan.grain, today)}</p>`}
    <div class="planner-actions">${buttons.join('')}</div>
    ${help ? `<p class="help">${help}</p>` : ''}
    <details id="${foldId('planned', plan.key)}"><summary>${recipe ? 'Recipe and what to expect' : 'What to expect'}${forName(plan.name)}</summary>${stagesStrip(plan, plan.name)}<div class="planner-sheets">${recipe ? weighSheet(draft, plan.name, recipe, true) : ''}${expectSheet(draft, plan.name, milestones(draft, today), false)}</div></details>
  </article>`;
}

/* ---------- The page ---------- */
// The soonest harvest window still open or ahead: each active batch's next flush (or a kit's first harvest), or the
// harvest date planned for it in the Edit form.
function nextHarvestWindow(active, today) {
  const windows = active.flatMap(grow => {
    const next = milestones(grow, today).find(item => item.pick && !item.recorded && item.to && item.to >= today);
    return [...(next ? [[next.from, next.to]] : []), ...(grow.expected && grow.expected >= today ? [[grow.expected, grow.expected]] : [])];
  });
  return windows.sort((a, b) => a[0].localeCompare(b[0]))[0];
}

// When a vault entry's check or re-bank came due, or is due by: the re-bank's date from two months before it, when the
// Bank log says "Re-bank soon", otherwise the check's.
const vaultWhen = (today, nextCheck, renewBy) => today > renewBy ? `since ${displayDate(renewBy)}`
  : today >= addMonths(renewBy, -2) ? `by ${displayDate(renewBy)}` : `since ${displayDate(nextCheck)}`;

// Today's outlook: a line for each card whose next milestone is late or expected now, and for each vault entry with
// something left whose check or re-bank has come round, or, with neither, that hasn't been proven by its day for it,
// late first, each linking to its card. Nothing at all when there is none.
function outlook(state, active, statuses, today) {
  const batches = active.map(grow => [grow, statuses.get(grow.id).next]).filter(([, next]) => next?.timing === 'late' || next?.timing === 'due')
    .map(([grow, next]) => [next.timing === 'late', `<li><a href="#grows/${grow.id}">${escape(grow.name)}</a> ${timingPills[next.timing]} ${expectText(next)}</li>`]);
  const vault = (state.bank ?? []).filter(entry => entry.left > 0).flatMap(entry => {
    const [tone, status, nextCheck, renewBy] = entryStatus(entry, today);
    const link = `<a href="#grows/vault-${escape(entry.id)}">${escape(bankName(entry))}</a>`;
    if (tone === 'due' || tone === 'late') return [[tone === 'late', `<li>${link} ${pill(status, tone)} ${vaultWhen(today, nextCheck, renewBy)}</li>`]];
    const proof = proofDate(entry);
    return unproven(entry) && proof <= today ? [[false, `<li>${link} ${timingPills.due} not proven yet: ${proofWords(entry, today)}</li>`]] : [];
  });
  const rows = [...batches, ...vault].sort(([a], [b]) => b - a).map(([, row]) => row);
  return rows.length ? `<section class="panel planner-outlook" aria-labelledby="planner-outlook-title"><h2 id="planner-outlook-title">${tile('sun', sunArt())}Today’s outlook</h2><ul>${rows.join('')}</ul></section>` : '';
}

export function growsPage(state) {
  const today = localDate();
  const active = state.grows.filter(grow => !isClosed(grow));
  const closed = state.grows.filter(isClosed);
  const totals = harvestTotals(state.grows.filter(fruits));
  const next = nextHarvestWindow(active, today);
  const statuses = new Map(state.grows.map(grow => [grow.id, statusOf(grow, today)]));
  const plans = plannedBatches(state, today);
  const card = grow => batchCard(state, grow, today, statuses.get(grow.id), plans);
  const cards = Object.fromEntries(lanes.map(([key]) => [key, []]));
  cards.planned = plans.map(plan => planCard(state, plan, today));
  for (const grow of active) cards[laneOf(grow)].push(card(grow));
  cards.vault = (state.bank ?? []).map(entry => vaultCard(state, entry, today));
  const lane = ([key, title, about, empty]) => `<section class="planner-lane" id="batch-lane-${key}" aria-labelledby="lane-${key}-title">
      <div class="planner-lane-head">${tile(key, laneArt(key))}<h2 id="lane-${key}-title">${title} <span class="planner-count">${cards[key].length}</span></h2></div>
      <p class="help">${about}</p>
      ${cards[key].length ? `<div class="planner-cards">${cards[key].join('')}</div>` : `<p class="planner-empty">${empty}</p>`}
    </section>`;
  return `<dl class="metrics metrics-4"><div><dt>Active batches</dt><dd>${active.length}</dd></div><div><dt>Total harvested</dt><dd>${grams(totals.grams)}</dd></div><div><dt>Cost per pound</dt><dd>${totals.perPound ? usd(totals.perPound) : '—'}</dd></div><div><dt>Next harvest window</dt><dd>${next ? windowText(...next) : '—'}</dd></div></dl>
    ${outlook(state, active, statuses, today)}
    <nav class="chips planner-chips" aria-label="Lanes on the board">${lanes.map(([key, title]) => `<a class="chip" href="#grows/lane-${key}">${title} <span class="planner-count">${cards[key].length}</span></a>`).join('')}</nav>
    ${lanes.map(lane).join('')}
    <p class="help planner-figures">Windows and gram targets come from your <a href="#bucket-plan/yield">bucket handbook</a> and the kit’s booklet. They’re planning figures, not promises.</p>
    ${closed.length ? `<details class="panel planner-fold" id="planner-closed"><summary>Finished and lost (${closed.length})</summary><div class="stack">${closed.map(card).join('')}</div></details>` : ''}
    <details class="panel planner-fold" id="planner-add"><summary>Add another batch</summary>${growForm(state)}<p class="help">Saved in this browser. <a href="#records/backup">Save a backup file</a> · <a href="#today">Today’s tasks</a></p></details>
    <section class="lab-section" aria-labelledby="passage-title"><h2 id="passage-title">Harvest by transfer count</h2>${passageChart(state.grows)}</section>`;
}

/* ---------- Starting and moving ---------- */
// A new batch's saved fields. The fields the board added later (prepared, ready, source, role, bucket, count and prep)
// are all optional, so a record saved before them still reads.
const newBatch = (kind, today, fields) => ({
  id: crypto.randomUUID(), harvests: [], packed: '', pins: '', expected: '', culture: '', jarA: '', jarB: '', passage: null, loss: '',
  cost: null, dry: null, notes: '', vendor: '', waterG: null, spawnG: null, packedG: null, targets: targetsSnapshot(kind, today, fields.species), ...fields
});

// Asks which source to take, focusing the list beside the button that waits for it.
const askFor = (what, id) => [`Choose what ${what} from in the list beside its button, then tap it again.`, id, '[data-grow-from]'];

// The clone or clean-up plates start growing the day they are made, from the kit or the clone plates, and a restart
// plate the day it is plated from a vault vial, which it logs as used in the Bank log; Jar A or Jar B starts in prep
// the day its broth is made, and takes its source when it is inoculated.
function startCulture(state, plan, today, from) {
  const plates = plan.kind === 'plates';
  const batch = newBatch(plan.kind, today, {
    name: plan.name, species: plan.species, method: plan.method, role: plan.role, count: plan.count,
    stage: plates ? 'Colonizing' : 'Prep', started: today, ...(plates ? {} : { prepared: today })
  });
  if (!plates) {
    state.grows.unshift(batch);
    return [`${batch.name}: broth made today. Its prep list is on its card, in Prep.`, batch.id];
  }
  const pick = chosenSource(state, batch, from);
  if (pick.ask) return askFor(`${theName(plan.name)} were made`, `plan-${plan.key}`);
  takeSource(batch, pick.source);
  state.grows.unshift(batch);
  const done = { clone: 'cloned', cleanup: 'transferred', restart: 'plated' }[plan.role];
  const passage = hasValue(batch.passage) ? `, so ${plan.count === 1 ? 'it’s' : 'they’re'} P${batch.passage}` : '';
  if (!pick.source) return [`${batch.name}: ${done} today.${noSource}`, batch.id, editFocus];
  const vial = isBankEntry(pick.source) && useOne(pick.source, today) ? ` One vial logged as used: ${pick.source.left} left.` : '';
  return [`${batch.name}: ${done} today from ${sourceName(pick.source)}${passage}.${vial}`, batch.id];
}

// Banking day: a culture's water vials and backup slants as two Bank log entries, shaped as the Bank log's own form
// saves them, from its clean-up plates with their strain, code and P number (the route's P2 if none is known). With
// nothing of its strain to cut from, the entries take the row's strain and that culture's code.
function bankVault(state, today, from, plan) {
  const pick = pickFrom(sourceCandidates(state, { kind: 'vault', species: plan.species }), from);
  if (pick.ask) return askFor(`${theName(plan.name)} was cut`, `plan-${plan.key}`);
  const source = pick.source;
  const strain = strainOf(source) || plan.species;
  const code = (source ? codeOf(state, source) : '') || (sameStrain(strain, R.parent.name) ? R.parent.code : secondCode({ strain }));
  const generation = passageFrom(source, 'vault') ?? 2;
  const entry = (type, count) => ({
    id: crypto.randomUUID(), log: [{ date: today, text: `Banked ${count} containers` }], lastCheck: '', strain, code, type, count, left: count,
    generation, banked: today, location: '', notes: '', ...(source ? { source: source.id } : {})
  });
  const vials = entry('water', R.bank.vials), slants = entry('slant', R.bank.slants);
  state.bank.unshift(vials, slants);
  return [`Banked today: ${R.bank.vials} vault vials and ${R.bank.slants} ${R.names.slants}${source ? ` from ${sourceName(source)}` : ''}, at P${generation}. Both are in the Vault lane and your Bank log.`, `vault-${vials.id}`];
}

// Starts what the Not started lane offers: the parent's kit, from the run sheet's arrival date when that has come; the
// second culture's kit, today; the plates, a broth jar or the vault; a bucket the day its pellets are heated; or a
// bucket's grain jars the day their prep starts (key grain-<bucket ID>). With the clock stopped, starting the parent's
// kit starts the clock too, so the day is entered once. The second culture's kit leaves the clock alone: the run sheet
// counts from the oyster kit.
function startBatch(state, key, today, from) {
  const grainFor = key.startsWith('grain-') ? key.slice('grain-'.length) : '';
  const plan = plannedBatches(state, today).find(entry => entry.key === (grainFor || key));
  if (!plan) return ['', ''];
  if (plan.kind === 'vault') return grainFor ? ['', ''] : bankVault(state, today, from, plan);
  if (plan.kind === 'plates' || plan.kind === 'lc') return grainFor ? ['', ''] : startCulture(state, plan, today, from);
  if (grainFor) {
    if (plan.kind === 'kit' || plan.grain) return ['', ''];
    const grain = newBatch('grain', today, {
      name: `Grain jars for ${plan.name}`, species: plan.species, method: methodOf('grain'), stage: 'Prep', started: today, prepared: today,
      bucket: plan.key, count: recipeFor({ method: plan.method }).jars
    });
    state.grows.unshift(grain);
    return [`${grain.name}: prep started today. Its prep list is on its card, in Prep.`, grain.id];
  }
  if (plan.kind !== 'kit') {
    const bucket = newBatch(plan.kind, today, { name: plan.name, species: plan.species, method: plan.method, stage: 'Prep', started: today, prepared: today });
    state.grows.unshift(bucket);
    return [`${plan.name}: pellets heated today. Its prep list and weigh-out sheet are on its card, in Prep.`, bucket.id];
  }
  const code = secondCode(plan);
  if (code) {
    const kit = newBatch('kit', today, { name: plan.name, species: plan.species, method: plan.method, stage: 'Pinning', started: today, culture: `${code} · P0 · kit`, passage: 0 });
    state.grows.unshift(kit);
    return [`${plan.name} started today. Its plates, jars and vault now have rows of their own in Not started.`, kit.id];
  }
  const arrival = state.plan?.arrival ?? '';
  const started = arrival && arrival <= today ? arrival : today;
  const kit = newBatch('kit', today, { name: plan.name, species: plan.species, method: plan.method, stage: 'Pinning', started, culture: `${R.parent.code} · P0 · kit`, passage: 0 });
  state.grows.unshift(kit);
  if (!arrival) {
    applyPlanAction(state, { arrival: started });
    return [`${plan.name} started today. The run sheet’s clock started too, counting from today.`, kit.id];
  }
  if (started === arrival) return [`${plan.name} started ${displayDate(arrival)}, the day it arrived.`, kit.id];
  return [`${plan.name} started today. The run sheet still counts from ${displayDate(arrival)}; move its start date on Today if the kit came early.`, kit.id];
}

// The fields a move can change, which its undo puts back.
const moveFields = ['stage', 'packed', 'pins', 'started', 'prepared', 'ready', 'source', 'species', 'passage'];
const fieldsOf = grow => Object.fromEntries(moveFields.filter(field => field in grow).map(field => [field, grow[field]]));
// What a move changed: the old value of each field it changed, and the fields it added.
function changesSince(saved, grow) {
  const before = {}, added = [];
  for (const field of moveFields) {
    if (field in saved) { if (saved[field] !== grow[field]) before[field] = saved[field]; }
    else if (field in grow) added.push(field);
  }
  return { before, added };
}

// The source a move on a batch takes (pickFrom above).
const chosenSource = (state, grow, from) => pickFrom(candidatesFor(state, grow), from);
// A batch made from a source takes its strain and its P number: one transfer more, or the same for a bucket.
function takeSource(grow, source) {
  if (!source) return;
  grow.source = source.id;
  if (strainOf(source)) grow.species = strainOf(source);
  const passage = passageFrom(source, kindOf(grow));
  if (passage !== null) grow.passage = passage;
}
const noSource = ' Nothing on the board was ready to draw from, so set Made from under Edit batch if you want it traced.';

function undoMove(state, grow, today) {
  const undo = grow.undo;
  if (undo?.date !== today) return ['', ''];
  if (undo.before) {
    Object.assign(grow, undo.before);
    for (const field of undo.added ?? []) delete grow[field];
  } else Object.assign(grow, { stage: undo.stage, packed: undo.packed, pins: undo.pins });
  delete grow.undo;
  // Grain jars a pack used up come back, unless they have changed since.
  const back = (undo.also ?? []).flatMap(({ id, stage, undo: theirs }) => {
    const other = state.grows.find(batch => batch.id === id);
    if (!other || other.stage !== 'Finished') return [];
    other.stage = stage;
    if (theirs) other.undo = theirs;
    return [` ${other.name} is back to ${stageLabel(other).toLowerCase()}.`];
  });
  return [`Undid “${undoWord(grow, undo.action)}” on ${grow.name}. It’s back to ${stageLabel(grow).toLowerCase()}.${back.join('')}`, grow.id];
}

// One tap on the board: start what Not started offers, or move a batch on, stamping today's date. Returns [the status
// message, the batch's id], and a third item, where to put focus: the list beside the button when the move waits for
// you to choose its source, or Edit batch when its message sends you there; an empty message means nothing changed, as
// on a page left open since the batch moved. Every move but a start can be undone the same day: it saves what it
// changes, and for a pack the grain jars it used up.
export function applyGrowAction(state, { id, action, from = '' }) {
  const today = localDate();
  if (action === 'start') return startBatch(state, id, today, from);
  const grow = state.grows.find(batch => batch.id === id);
  if (!grow) return ['', ''];
  if (action === 'undo') return undoMove(state, grow, today);
  const name = grow.name, kind = kindOf(grow);
  const saved = fieldsOf(grow), also = [];
  const ask = askFor(`${name} was made`, grow.id);
  let message = '';
  if (action === 'packed' && isBucket(grow) && (grow.stage === 'Prep' || grow.stage === 'Grain bag')) {
    // A bucket saved before grain jars had cards of their own was its own grain, so it takes no source.
    const pick = grow.stage === 'Prep' ? chosenSource(state, grow, from) : {};
    if (pick.ask) return ask;
    let used = '';
    if (pick.source) {
      takeSource(grow, pick.source);
      // Grain jars made for this bucket are used up by packing it, and you pack when they look fully white, marked so
      // or not; the message says when they weren't.
      if (kindOf(pick.source) === 'grain' && pick.source.bucket && pick.source.bucket === bucketIdOf(grow)) {
        const white = pick.source.stage === 'Ready';
        also.push({ id: pick.source.id, stage: pick.source.stage, ...(pick.source.undo ? { undo: pick.source.undo } : {}) });
        pick.source.stage = 'Finished';
        delete pick.source.undo;
        used = white ? ', now used up' : ', which weren’t marked fully white yet and are now used up';
      }
    }
    grow.packed ||= today;
    grow.stage = 'Colonizing';
    message = `${name}: packed ${grow.packed === today ? 'today' : displayDate(grow.packed)}${pick.source ? ` with ${sourceName(pick.source)}${used}` : ''}. It’s colonizing now.${'source' in pick && !pick.source ? noSource : ''}`;
  } else if (action === 'inoculated' && grow.stage === 'Prep' && (kind === 'grain' || kind === 'lc')) {
    const pick = chosenSource(state, grow, from);
    if (pick.ask) return ask;
    grow.prepared ||= grow.started;
    grow.started = today;
    grow.stage = 'Colonizing';
    takeSource(grow, pick.source);
    message = pick.source
      ? `${name}: inoculated today from ${sourceName(pick.source)}${hasValue(grow.passage) ? `, so it’s P${grow.passage}` : ''}.`
      : `${name}: inoculated today.${noSource}`;
  } else if (action === 'ready' && isCulture(grow) && (grow.stage === 'Colonizing' || grow.stage === 'Grain bag')) {
    grow.ready = today;
    grow.stage = 'Ready';
    message = kind === 'grain' ? `${name}: fully white today. It’s ready${grow.bucket ? ` for ${grow.bucket}` : ''}.` : `${name}: ready today.${retireWords(state, grow)}`;
  } else if (action === 'pins' && fruits(grow) && (grow.stage === 'Colonizing' || grow.stage === 'Resting' || (grow.stage === 'Pinning' && !grow.pins))) {
    const first = grow.pins;
    grow.pins ||= today;
    const moved = grow.stage !== 'Pinning';
    grow.stage = 'Pinning';
    message = first ? `${name}: pinning again. Its first pins stay ${displayDate(first)}.` : `${name}: pins today.${moved ? ' It’s pinning now.' : ''}`;
  } else if (action === 'rest' && fruits(grow) && grow.stage === 'Fruiting') {
    grow.stage = 'Resting';
    message = `${name}: this flush is over. It’s resting now.`;
  } else if (action === 'finish' && !isClosed(grow)) {
    grow.stage = 'Finished';
    message = `${name}: ${isCulture(grow) ? 'used up' : 'finished'}.`;
  }
  if (!message) return ['', ''];
  const { before, added } = changesSince(saved, grow);
  grow.undo = { action, date: today, stage: saved.stage, packed: saved.packed ?? '', pins: saved.pins ?? '', before, ...(added.length ? { added } : {}), ...(also.length ? { also } : {}) };
  return message.endsWith(noSource) ? [message, grow.id, editFocus] : [message, grow.id];
}

// A jar with a role, ready today while an older jar of the same role and strain is still on the board, says to retire
// the older one: the new Jar A after a restart, or a new Jar B. A jar saved with no strain is the parent's.
function retireWords(state, grow) {
  if (!grow.role || kindOf(grow) !== 'lc') return '';
  const older = state.grows.filter(other => other.id !== grow.id && kindOf(other) === 'lc' && other.role === grow.role && !isClosed(other)
    && other.stage !== 'Prep' && sameStrain(strainOrParent(other), strainOrParent(grow)) && String(other.started ?? '') <= String(grow.started ?? ''));
  if (!older.length) return '';
  return ` Tap Used up on ${older.map(other => other.name).join(' and ')} when you retire ${older.length === 1 ? 'it' : 'them'}.`;
}

// Ticks or unticks one step of a batch's prep list; the ticked steps are saved by key. Returns whether it saved.
export function applyPrepTick(state, { id, step, checked }) {
  const grow = state.grows.find(batch => batch.id === id);
  if (!grow || !/^[a-z]+$/.test(step ?? '')) return false;
  const ticked = new Set(grow.prep ?? []);
  if (checked) ticked.add(step);
  else ticked.delete(step);
  grow.prep = [...ticked];
  return true;
}
