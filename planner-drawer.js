// The drawer a tile on the grow planner opens. For a batch: where it stands, the pages that explain its stage
// (planner-guides.js), the one thing to do next, its stages in pictures, what to look for, what you wrote on each
// container and how it is doing, its timeline, its harvest while it fruits, its recipe, and at the bottom its history
// and Edit form. For a vault entry: its tubes by number, what you wrote on each, to plate or use one, and its checks.
// planner-app.js shows these in the sheet and saves a label as you type it; the forms are saved by planner-moves.js
// (data-form "move" and "tube") and journal.js ("harvest", "weigh" and "grow").
import { R } from './route.js';
import { grainPrepActive, localMoment } from './grain-prep.js';
import { grainPrepPanel } from './grain-prep-ui.js';
import { addMonths } from './calc.js';
import { careTasks, displayDate, escape, grams, gramsPerPound, growForm, lossCauses, unitOptions, usd, yieldOf } from './journal.js';
import { entryStatus, entryTubes } from './bank-log.js';
import {
  bankName, bucketWaiting, flushesOf, fruits, isBankEntry, isBucket, isBucketBatch, isClosed, isCulture, journeyOf, kindOf, labelText, laneOf, nextFlush, recipeFor, sameStrain, secondCode,
  sourceChain, sourceName, stageLabel, standing, statusOf, strainOf, strainOrParent, targetsFor, timelineOf, unitName, unitsOf, vesselOf
} from './planner-model.js';
import { stepArt, tubeArt } from './planner-art.js';
import { brothSourceFields } from './planner-add.js';
import { batchGuide, guideBlock, stagePage, vaultGuide } from './planner-guides.js';
import { fillButton, labelInput, labelRow, shortTags, vaultLabelHint } from './planner-labels.js';
import { batchRecipe, nextStepWords } from './planner-recipes.js';
import { candidatesFor, earliest, undoWord } from './planner-moves.js';
import {
  awayText, bar, capital, cultureLine, dayText, entryWords, fromText, hasValue, kindText, milestoneWhen, nextUp, ownName, pill, shelf, shortDate, sinceWords, together, vaultUp
} from './planner-words.js';

export const laneNames = { vault: 'Vault', dishes: 'Petri dishes', broth: 'Liquid culture', grain: 'Grain spawn', blocks: 'Buckets & bags', fruiting: 'Fruiting' };
const tones = { late: pill('Late', 'late'), due: pill('Now', 'due') };
const attr = value => escape(JSON.stringify(value));
const section = (title, body, extra = '') => body ? `<section class="gp-part${extra ? ' ' + extra : ''}"><h3>${title}</h3>${body}</section>` : '';
const fold = (key, title, body, open = false) => `<details class="gp-fold" data-fold="${key}"${open ? ' open' : ''}><summary>${title}</summary>${body}</details>`;

/* ---------- What to do ---------- */
// A step you record: its button, the day it happened (today unless you change it), and for one that draws on something,
// what it came from.
function moveForm(state, grow, action, words, today, { primary = false, extra = '' } = {}) {
  const first = earliest(grow, action);
  return `<form class="gp-move${primary ? ' is-primary' : ''}" data-form="move" data-id="${escape(grow.id)}" data-action="${action}">${extra}
    <button class="${primary ? 'button' : 'button secondary'}" type="submit" aria-label="${escape(`${words}, ${grow.name}`)}">${words}</button>
    ${action === 'inoculated' && grainPrepActive(grow) ? `<label class="gp-field"><span>Actual inoculation time</span><input type="datetime-local" name="at" value="${localMoment()}" min="${localMoment(grow.grainPrep.cooledAt)}" max="${localMoment()}" required></label>` : `<label class="gp-on"><span>on</span> <input type="date" name="date" value="${today}"${first ? ` min="${first}"` : ''} max="${today}" required aria-label="The day: ${escape(words)}"></label>`}
  </form>`;
}
// The next batch made from this one, or another place to go: a link, which the Add sheet reads its first answers from.
const goLink = (href, words, preset = null, primary = false) => `<a class="gp-go ${primary ? 'button' : 'button secondary'}" href="${href}"${preset ? ` data-add="${attr(preset)}"` : ''}>${words}</a>`;

// What inoculating or mixing in takes: the source, the best one first, with each of several dishes or jars under its
// batch, and whether that uses it up.
function sourcePick(state, grow, label, used) {
  const list = candidatesFor(state, grow);
  // Anything else on the board that could stand in, after the ones the route would use.
  const kinds = isBucket(grow) ? ['grain', 'lc'] : kindOf(grow) === 'grain' ? ['lc', 'plates'] : ['plates', 'lc'];
  const others = (state.grows ?? []).filter(other => other.id !== grow.id && kinds.includes(kindOf(other)) && !isClosed(other) && other.stage !== 'Prep' && !list.includes(other));
  const text = item => [sourceName(item), hasValue(item.passage ?? item.generation) ? `P${item.passage ?? item.generation}` : '', isBankEntry(item) ? '' : stageLabel(item).toLowerCase(), sameStrain(strainOrParent(item), strainOrParent(grow)) ? '' : strainOf(item)].filter(Boolean).join(' · ');
  const option = (item, first) => {
    const attrs = kindOf(item) === 'grain' ? ' data-grain' : '';
    return `<option value="${escape(item.id)}"${attrs}${first ? ' selected' : ''}>${escape(text(item))}</option>${isBankEntry(item) ? '' : unitOptions(item, '', { attrs })}`;
  };
  return `<label class="gp-field"><span>${label}</span><select name="from">${list.map((item, i) => option(item, i === 0)).join('')}${others.map(item => option(item, false)).join('')}<option value="none"${list.length ? '' : ' selected'}>Not on the board</option></select></label>
    ${used ? `<label class="gp-check gp-if-grain"><input type="checkbox" name="used" checked> <span>${used}</span></label>` : ''}`;
}

// The steps a batch can take from here, the likeliest first. Marking a dish or a jar grown is the likeliest until its
// day comes; from then on, what it is for is.
function steps(state, grow, up, today) {
  const kind = kindOf(grow), id = grow.id, prep = grow.stage === 'Prep', ready = grow.stage === 'Ready', due = ready || Boolean(up.tone);
  const own = other => !isClosed(other) && other.id !== id && sameStrain(strainOrParent(other), strainOrParent(grow));
  const open = (ofKind, test) => (state.grows ?? []).find(other => kindOf(other) === ofKind && own(other) && test(other));
  const move = (action, words, options) => primary => moveForm(state, grow, action, words, today, { ...options, primary });
  const go = (href, words, preset) => primary => goLink(href, words, preset, primary);
  const list = [];
  if (kind === 'plates' && !prep) {
    const made = [];
    const banked = (state.bank ?? []).some(entry => entry.left > 0 && sameStrain(strainOrParent(entry), strainOrParent(grow)));
    if (grow.role === 'clone' || !['cleanup', 'restart'].includes(grow.role)) made.push(go('#grows/add-dishes', grow.role === 'clone' ? 'Transfer to clean-up dishes' : 'Transfer to new dishes', { role: grow.role === 'clone' ? 'cleanup' : '', source: id }));
    if (grow.role === 'cleanup' && !banked) made.push(go('#grows/add-vault', 'Bank the vault', { source: id }));
    if (grow.role !== 'clone') {
      const jar = open('lc', other => other.role === 'jarA' && other.stage === 'Prep');
      made.push(jar ? go(`#grows/${jar.id}`, `Inoculate ${escape(jar.name)}`) : go('#grows/add-broth', `Start ${ownName(grow, 'Jar A')}`, { role: 'jarA', step: 'inoculated', source: id }));
    }
    const grown = ready ? [] : [move('ready', 'Mark grown')];
    list.push(...(due ? [...made, ...grown] : [...grown, ...made]));
  }
  if (kind === 'lc') {
    if (prep) list.push(move('inoculated', 'Inoculated', { extra: brothSourceFields(state, {
      selected: candidatesFor(state, grow)[0]?.id ?? 'none', targetId: id, name: 'from'
    }) }));
    else {
      const jarA = grow.role === 'jarA', target = jarA ? open('lc', other => other.role === 'jarB' && other.stage === 'Prep') : open('grain', other => other.stage === 'Prep');
      const made = target ? go(`#grows/${target.id}`, `Inoculate ${escape(target.name)}`)
        : jarA ? go('#grows/add-broth', `Start ${ownName(grow, 'Jar B')}`, { role: 'jarB', step: 'inoculated', source: id }) : go('#grows/add-grain', 'Inoculate grain', { step: 'inoculated', source: id });
      // Past its date, a jar is due for a fresh one: Jar B from Jar A's next broth, Jar A from the vault.
      const fresh = up.key !== 'replace' ? [] : [jarA ? go('#grows/add-dishes', `Restart ${ownName(grow, 'Jar A')} from the vault`, { role: 'restart', strain: strainOrParent(grow) })
        : go('#grows/add-broth', `Make a fresh ${ownName(grow, 'Jar B')}`, { role: 'jarB', step: 'prep', strain: strainOrParent(grow) })];
      list.push(...fresh, ...(ready ? [made] : [move('ready', 'Mark grown'), made]));
    }
  }
  if (kind === 'grain') {
    if (prep && grainPrepActive(grow) && grow.grainPrep.phase !== 'cooled') return list;
    if (prep) list.push(move('inoculated', 'Inoculated', { extra: sourcePick(state, grow, 'Inoculated from') }));
    else {
      // The wood waiting for it: the bucket it was made for, or any of its strain once that one is running on other spawn.
      const to = bucketWaiting(state, grow), bucket = to ? { bucket: to } : {};
      const wood = (state.grows ?? []).find(other => isBucket(other) && other.stage === 'Prep' && (to ? isBucketBatch(other, to) : own(other)));
      const mix = wood ? go(`#grows/${wood.id}`, `Mix it into ${escape(wood.name)}`) : go('#grows/add-block', `Mix it into ${to ? escape(to) : 'a bucket or bag'}`, { step: 'packed', source: id, ...bucket });
      const heat = wood ? [] : [go('#grows/add-block', 'Heat the pellets first', { step: 'heated', ...bucket, strain: strainOrParent(grow) })];
      const shake = grow.shaken || ready ? [] : [move('shaken', 'Shook it')];
      const white = ready ? [] : [move('ready', 'Fully white')];
      list.push(...(ready ? [mix, ...heat] : up.key === 'grain' ? [...white, mix, ...shake] : [...shake, ...white, mix]));
    }
  }
  if (isBucket(grow)) {
    if (prep || grow.stage === 'Grain bag') list.push(move('packed', 'Spawn mixed in', { extra: prep ? sourcePick(state, grow, 'Grain from', 'That used up the grain') : '' }));
  }
  if (fruits(grow)) {
    if (grow.stage === 'Colonizing' || (grow.stage === 'Pinning' && !grow.pins)) list.push(move('pins', 'I see pins'));
    if (grow.stage === 'Fruiting') list.push(move('rest', 'This flush is over'));
    if (grow.stage === 'Resting') list.push(move('pins', 'New pins'), ...(kind === 'kit' || isBucket(grow) ? [move('soak', 'Soaked it')] : []));
    const cloned = (state.grows ?? []).some(other => kindOf(other) === 'plates' && other.role === 'clone' && sameStrain(strainOrParent(other), strainOrParent(grow)));
    if (kind === 'kit' && !cloned && (grow.pins || grow.stage !== 'Pinning')) list.push(go('#grows/add-dishes', 'Clone a young one', { role: 'clone', source: id }));
  }
  return list;
}

function actions(state, grow, up, today) {
  const undo = grow.undo?.date === today ? `<button class="gp-undo" type="button" data-grow-undo="${escape(grow.id)}">Undo: ${escape(undoWord(grow, grow.undo.action))}</button>` : '';
  if (isClosed(grow)) return undo ? `<div class="gp-do">${undo}</div>` : '';
  const list = steps(state, grow, up, today);
  // While it fruits, logging a pick is the thing to do, and the form for it is right below, so nothing here leads.
  const lead = !(fruits(grow) && (grow.stage === 'Fruiting' || (grow.stage === 'Pinning' && grow.pins)));
  // It can be finished once it has fruited, or used up once grown. One given up on earlier is marked at its label.
  const closing = grow.stage === 'Ready' || (fruits(grow) && (['Fruiting', 'Resting'].includes(grow.stage) || Boolean(grow.pins))) ? moveForm(state, grow, 'finish', isCulture(grow) ? 'Used up' : 'Finished', today) : '';
  const hint = grow.stage === 'Prep' && (!grainPrepActive(grow) || grow.grainPrep.phase === 'cooled') ? nextStepWords(grow) : '';
  return `<div class="gp-do">${hint ? `<p>${together(hint)}</p>` : ''}${list.map((step, i) => step(lead && i === 0)).join('')}${closing}${undo}</div>`;
}

/* ---------- Its stages, what to look for, its timeline ---------- */
// The steps of its kind in pictures, each a link to the page on it: the ones behind it, the one it is at ringed, and the
// ones ahead paler.
function stageStrip(grow) {
  const journey = journeyOf(grow);
  if (!journey) return '';
  const options = { role: grow.role, lion: Boolean(secondCode(grow)), method: grow.method, vessel: vesselOf(grow) };
  return `<div><ol class="gp-stages" aria-label="Its stages, each with its steps">${journey.steps.map((step, i) => `<li${i + 1 === journey.at ? ' aria-current="step"' : journey.at && i + 1 > journey.at ? ' class="is-later"' : ''}><a href="#${stagePage(grow, step)}"><span class="gp-pic sg-tokens" aria-hidden="true">${stepArt(kindOf(grow), step.key, options)}</span><span>${escape(step.label)}</span></a></li>`).join('')}</ol>
    <p class="help">Tap a stage for how to do it.</p></div>`;
}

// What was recorded for a milestone against its window and target.
const standingWords = { below: 'under target', within: 'on target', above: 'over target' };
function recordedWords(item, today) {
  const { recorded, targetG, timing } = item;
  const parts = [recorded.date ? shortDate(recorded.date, today) : 'Done'];
  if (recorded.grams !== undefined) parts.push(grams(recorded.grams) + (targetG ? `, ${standingWords[standing(recorded.grams, targetG)]}` : ''));
  if (timing === 'early' || timing === 'late') parts.push(timing);
  return parts.join(' · ');
}
// Everything it expects, a row each: what and when, and its bar, filled to today. What was recorded replaces the dates.
function timeline(grow, status, today) {
  const line = timelineOf(grow, status, today, true);
  const rows = status.milestones.filter(item => item.from || item.recorded);
  if (!line || !rows.length) return '';
  const places = new Map(line.items.map(item => [item.key, item]));
  const item = row => {
    const label = row.key === 'shake' ? 'Shake once' : row.key === 'colonized' ? 'Colonized' : row.label;
    const when = row.recorded ? recordedWords(row, today) : row.timing === 'late' ? `due by ${shortDate(row.guess > row.to ? row.guess : row.to, today)}` : milestoneWhen(row, today);
    return `<li${row.recorded ? ' class="is-done"' : row.key === status.next?.key ? ' class="is-next"' : ''}><span class="gp-time-name">${escape(label)}${row.optional && row.key !== 'shake' ? ' <small>bonus</small>' : ''}</span><span class="gp-time-when">${when}${!row.recorded && row.timing === 'late' ? ' ' + tones.late : ''}</span>${places.has(row.key) ? bar(line, places.get(row.key)) : ''}</li>`;
  };
  return `<ol class="gp-time">${rows.map(item).join('')}</ol>
    <p class="gp-time-ends"><span>${shortDate(line.start, today)}</span><span>${line.end === today ? 'today' : shortDate(line.end, today)}</span></p>
    <p class="help">The bars fill to today. They’re planning windows from the guide, not promises: go by what you see.</p>`;
}

/* ---------- Harvest ---------- */
// Grams against a target as a meter: filled to what you picked, with the target's range marked on it.
function meter(name, picked, target) {
  const top = Math.max(target?.[1] ?? 0, picked, 1) * 1.04, at = value => `${Math.round(1000 * value / top) / 10}%`;
  return `<li><span class="gp-meter-name">${name}</span><span class="gp-meter-value"><strong>${grams(picked)}</strong>${target ? ` <small>of ${together(`${new Intl.NumberFormat('en-US').format(target[0])}–${grams(target[1])}`)}</small>` : ''}</span>
    <span class="gp-meter" aria-hidden="true">${target ? `<i class="gp-meter-target" style="left:${at(target[0])};width:${at(target[1] - target[0])}"></i>` : ''}<i class="gp-meter-fill" style="width:${at(picked)}"></i></span></li>`;
}
function harvest(grow, today) {
  if (!fruits(grow) || grow.stage === 'Prep') return '';
  const groups = flushesOf(grow), t = targetsFor(grow), total = yieldOf(grow), picking = !isClosed(grow) && grow.stage !== 'Colonizing' && !(grow.stage === 'Pinning' && !grow.pins);
  if (!picking && !groups.length) return '';
  const targets = isBucket(grow) ? [t.firstG, t.secondG] : [];
  const flushes = Math.max(groups.at(-1)?.flush ?? 0, isClosed(grow) ? 0 : nextFlush(grow, today));
  const meters = Array.from({ length: flushes }, (_, i) => meter(`Flush ${i + 1}`, groups.find(group => group.flush === i + 1)?.grams ?? 0, targets[i]));
  if (flushes > 1 || t.totalG) meters.push(meter('Total', total, t.totalG));
  const figures = [
    Number(grow.dry) > 0 && total > 0 ? `${(100 * total / grow.dry).toFixed(0)}% biological efficiency on ${grams(grow.dry)} of dry pellets` : '',
    total > 0 && hasValue(grow.cost) ? `${usd(grow.cost * gramsPerPound / total)} a pound` : ''
  ].filter(Boolean);
  const picks = groups.flatMap(({ flush, harvests }) => harvests.map(pick => `<li><span>${shortDate(pick.date, today)} · flush ${flush} · <strong>${grams(pick.weight)}</strong>${pick.note ? ' · ' + escape(pick.note) : ''}</span> <button class="small-button" type="button" data-remove-flush="${escape(pick.id)}" data-id="${escape(grow.id)}" aria-label="Remove the ${grams(pick.weight)} pick of ${displayDate(pick.date)}">Remove</button></li>`));
  const form = isClosed(grow) ? '' : `<form class="gp-pickform" data-form="harvest" data-id="${escape(grow.id)}">
      <label class="gp-field"><span>Picked (g)</span><input type="number" name="weight" min="0.1" max="1000000" step="any" inputmode="decimal" required></label>
      <label class="gp-field"><span>Flush</span><input type="number" name="flush" inputmode="numeric" min="1" max="99" step="1" value="${nextFlush(grow, today)}"></label>
      <label class="gp-field"><span>On</span><input type="date" name="date" min="${escape(grow.started ?? '')}" max="${today}" value="${today}" required></label>
      <label class="gp-field"><span>Note (optional)</span><input name="note" maxlength="200"></label>
      <button class="button" type="submit" aria-label="Save pick, ${escape(grow.name)}">Save pick</button>
    </form>`;
  return `${meters.length ? `<ul class="gp-meters">${meters.join('')}</ul>` : ''}${figures.length ? `<p class="help">${figures.join(' · ')}.</p>` : ''}${form}${picks.length ? fold('picks', `Every pick (${picks.length})`, `<ul class="gp-picks">${picks.join('')}</ul>`) : ''}`;
}

/* ---------- Containers and labels ---------- */
const stateWords = { '': 'In use', used: 'Used up', lost: 'Went bad' };
// Says it is saved, beside the heading, where a word appearing moves nothing you are about to tap.
const savedNote = '<small class="gp-saved" role="status" data-own-note></small>';
// Each container: its tag, how it is doing, and what you wrote on it, with the guide's own label for it showing faintly
// until you do. Both save as you change them.
function containers(state, grow, today) {
  const units = unitsOf(grow), closed = isClosed(grow), id = escape(grow.id);
  const out = new Map((grow.out ?? []).map(item => [item.n, item]));
  const row = (unit, i) => {
    const cause = out.get(unit.n)?.cause ?? '';
    const value = unit.state === 'lost' ? `lost:${cause || 'Other'}` : unit.state;
    const option = (key, text) => `<option value="${escape(key)}"${key === value ? ' selected' : ''}>${escape(text)}</option>`;
    const control = closed ? `<span class="gp-unit-state">${stateWords[unit.state]}${unit.date ? ' ' + shortDate(unit.date, today) : ''}</span>`
      : `<select data-unit="${unit.n}" data-id="${id}" aria-label="How ${escape(unit.tag)} is doing">${option('', 'In use')}${unit.n === 0 ? option('used', 'Done with') : option('used', isCulture(grow) ? 'Used up' : 'Finished')}<optgroup label="Went bad">${lossCauses.filter(Boolean).map(text => option(`lost:${text}`, text)).join('')}</optgroup></select>`;
    return `<li${unit.state ? ` class="is-${unit.state}"` : ''}><b class="gp-tag">${escape(unit.tag)}</b>${control}${labelInput(unit, `data-own="${unit.n}" data-id="${id}"`, { hint: labelText(state, grow, unit), last: i === units.length - 1 })}</li>`;
  };
  const one = units.length === 1;
  const mark = closed ? '' : one ? ' If it goes bad, mark that here too.' : ' Mark one that goes bad or gets used up here too.';
  return `<p class="help">Type exactly what you wrote on ${one ? 'it' : 'each'}. The faint text is only a suggestion.${mark}</p>
    <ul class="gp-units">${units.map(row).join('')}</ul>${one ? '' : fillButton()}`;
}

/* ---------- History ---------- */
// The line it came down, oldest first: each batch or vault entry, and which dish, jar or vial of it when that is known,
// with a link to it.
function lineage(state, grow) {
  const chain = sourceChain(state, grow);
  if (!chain.length) {
    const older = [grow.culture, grow.jarA, grow.jarB].filter(Boolean).map(escape).join(', ');
    return older ? `<p>From ${older}.</p>` : '';
  }
  const passage = item => hasValue(item.passage ?? item.generation) ? ` <small>P${escape(item.passage ?? item.generation)}</small>` : '';
  const step = (item, i) => `<li><a href="#grows/${isBankEntry(item) ? 'vault-' : ''}${escape(item.id)}">${escape(fromText(chain[i - 1] ?? grow, item))}</a>${passage(item)}</li>`;
  return `<ol class="gp-line">${chain.map(step).reverse().join('')}<li aria-current="true">${escape(grow.name)}${passage(grow)}</li></ol>`;
}
const eventWords = { rest: 'Flush over', soak: 'Soaked', pins: 'New pins' };
function dates(grow, today) {
  const kind = kindOf(grow), growing = grow.stage !== 'Prep';
  const rows = isBucket(grow) ? [[grow.prepared || !growing ? 'Pellets heated' : grow.packed === grow.started ? '' : 'Injected', grow.prepared || grow.started], ['Spawn mixed in', grow.packed]]
    : kind === 'grain' || kind === 'lc' ? [[kind === 'lc' ? 'Broth made' : 'Prep began', grow.prepared || (growing ? '' : grow.started)], ['Inoculated', growing ? grow.started : '']]
      : [[{ clone: 'Cloned', cleanup: 'Transferred', restart: 'Plated' }[grow.role] ?? (kind === 'kit' ? 'Opened' : 'Started'), grow.started], ['Packed', grow.packed]];
  rows.push(['Shaken', grow.shaken], [kind === 'grain' ? 'Fully white' : 'Marked grown', grow.ready], ['First pins', grow.pins],
    ...(grow.events ?? []).map(event => [eventWords[event.what] ?? event.what, event.date]), ...flushesOf(grow).map(({ flush, date, grams: total }) => [`Flush ${flush}, ${grams(total)}`, date]),
    [grow.stage === 'Lost' ? 'Lost' : isCulture(grow) ? 'Used up' : 'Finished', isClosed(grow) ? grow.closed : ''], ['Planned next harvest', grow.expected]);
  const dated = rows.filter(([label, date]) => label && date).sort((a, b) => a[1].localeCompare(b[1]));
  return dated.length ? `<dl class="gp-dates">${dated.map(([label, date]) => `<div><dt>${shortDate(date, today)}</dt><dd>${escape(label)}</dd></div>`).join('')}</dl>` : '';
}

/* ---------- A batch's drawer ---------- */
export function batchSheet(state, grow, today) {
  const status = statusOf(grow, today), up = nextUp(state, grow, status, today), closed = isClosed(grow);
  const [since, done] = sinceWords(grow, status.anchor), day = dayText(grow, status);
  const cues = closed ? [] : careTasks(state, grow).map(([, words]) => words);
  const replacing = up.key === 'replace';
  if (!closed && up.check && !cues.length && !replacing) cues.push(up.check);
  const total = yieldOf(grow), one = unitsOf(grow).length === 1;
  const summary = closed
    ? `<p class="gp-big">${escape(stageLabel(grow))}</p><p>${[total ? `${grams(total)} in ${flushesOf(grow).length} ${flushesOf(grow).length === 1 ? 'flush' : 'flushes'}` : '', grow.loss ? `Lost to: ${escape(grow.loss.toLowerCase())}. <a href="#fix">What to change next time</a>` : ''].filter(Boolean).join(' · ')}</p>`
    : `<p class="gp-big">${status.days === 0 ? `${capital(done)} today` : `${day}${since ? ` <small>since ${since}</small>` : ''}`}</p>
      ${up.line ? `<p class="gp-sum-next">${tones[up.tone] ?? ''} <strong>${escape(up.line)}</strong>${up.date && up.tone !== 'late' && up.date > today ? ` <span>${awayText(up.date, today)}</span>` : ''}</p>` : ''}
      <p><button class="gp-to-labels" type="button" data-own-go>Edit ${one ? 'label' : 'labels'}</button></p>`;
  const old = replacing && !closed && up.tone ? `<p class="gp-fix">${escape(up.check)}</p>` : '';
  const tracked = kindOf(grow) === 'grain' && grow.grainPrep;
  const recipe = tracked ? '' : batchRecipe(state, grow), harvesting = harvest(grow, today);
  // Broth can't be inoculated until it has had its days to stay clear, so until then its drawer leads with the recipe.
  const making = kindOf(grow) === 'lc' && grow.stage === 'Prep' && up.key === 'control' && !up.tone;
  const targets = isBucket(grow) && !closed ? recipeFor(grow) && targetsFor(grow).totalG : null;
  const history = `${lineage(state, grow)}${dates(grow, today)}${grow.transferredTime ? `<p>Transfer time: ${escape(grow.transferredTime)}</p>` : ''}${grow.notes ? `<p>${escape(grow.notes)}</p>` : ''}`;
  return {
    kicker: closed ? 'History' : [...new Set([laneNames[laneOf(grow)], escape(stageLabel(grow))])].join(' · '),
    title: escape(grow.name),
    body: `<p class="gp-sub">${[cultureLine(state, grow), escape(kindText(grow))].filter(Boolean).join(' · ')}</p>
    <div class="gp-sum is-${closed ? 'closed' : laneOf(grow)}">${shelf(grow, 4)}<div>${summary}</div></div>
    ${guideBlock(batchGuide(grow, up))}
    ${tracked ? (grow.stage === 'Prep' ? section('Grain preparation', grainPrepPanel(grow)) : fold('grain-prep', 'Grain preparation log', grainPrepPanel(grow))) : ''}
    ${making ? section('Recipe', recipe) : ''}
    ${actions(state, grow, up, today)}
    ${old}
    ${harvesting && !closed ? section('Harvest', harvesting) : ''}
    ${closed ? '' : stageStrip(grow)}
    ${cues.length ? section('Look for', `<ul class="gp-cues">${cues.map(cue => `<li>${together(cue)}</li>`).join('')}</ul>`) : ''}
    ${section(`${one ? 'Label' : 'Labels'} ${savedNote}`, containers(state, grow, today))}
    ${section('Timeline', closed ? '' : timeline(grow, status, today))}
    ${targets && !harvesting ? `<p class="help">${together(`Expect about ${new Intl.NumberFormat('en-US').format(targets[0])}–${grams(targets[1])} in all, over ${R.bucketPlan[kindOf(grow)].flushes} flushes.`)}</p>` : ''}
    ${harvesting && closed ? section('Harvest', harvesting) : ''}
    ${recipe && !making ? grow.stage === 'Prep' ? section('Recipe', recipe) : fold('recipe', 'Recipe and weights', recipe) : ''}
    ${history ? fold('history', 'Where it came from', history) : ''}
    ${fold('edit', 'Edit, notes or delete', `${growForm(state, grow)}<p><button class="small-button danger" type="button" data-remove-grow="${escape(grow.id)}" aria-label="Delete ${escape(grow.name)}">Delete this batch</button></p>`)}`
  };
}

/* ---------- A vault entry's drawer ---------- */
export function vaultSheet(state, entry, today) {
  const up = vaultUp(entry, today), [, , nextCheck, renewBy] = entryStatus(entry, today);
  const tubes = entryTubes(entry), first = tubes.find(tube => !tube.state) ?? tubes[0], names = shortTags(tubes), id = escape(entry.id), slant = entry.type === 'slant';
  const chain = sourceChain(state, entry), one = slant ? 'slant' : 'tube';
  const undo = entry.undo?.date === today ? `<p><button class="gp-undo" type="button" data-vault-undo="${id}">Undo: banking it</button></p>` : '';
  const others = (state.bank ?? []).filter(item => item.id !== entry.id && sameStrain(strainOrParent(item), strainOrParent(entry)));
  const out = tube => tube.state ? `${tube.state === 'lost' ? 'didn’t grow' : 'used'}${tube.date ? ' ' + shortDate(tube.date, today) : ''}` : 'sealed';
  // What is written on the tube you tapped, to read or to change; Show all has every one (planner-app.js).
  const rack = `<form class="gp-rack-form" data-form="tube" data-id="${id}">
      <fieldset class="gp-tubes sg-tokens"><legend>Tap a ${one}</legend>${tubes.map((tube, i) => `<label class="${tube.state ? `is-${tube.state}` : ''}"><input type="radio" name="n" value="${tube.n}"${tube.state ? ' data-out' : ''}${tube === first ? ' checked' : ''}><span aria-hidden="true">${tubeArt(entry.type, Boolean(tube.state))}<b>${escape(names[i])}</b></span><span class="visually-hidden">${escape(unitName(tube))}, ${out(tube)}</span></label>`).join('')}</fieldset>
      <h4>What you wrote on it ${savedNote}</h4>
      <div class="gp-written">${tubes.map(tube => labelRow(tube, `data-own="${tube.n}" data-id="${id}"`, { hint: vaultLabelHint(state, entry, tube), last: true }, ` data-own-row="${tube.n}"${tube === first ? '' : ' hidden'}`)).join('')}</div>
      ${tubes.length > 1 ? `<p class="gp-own-more"><button class="small-button" type="button" data-own-all aria-expanded="false">Show all ${tubes.length}</button>${fillButton(true)}</p>` : ''}
      <div class="gp-do is-pair gp-if-sealed"><button class="button is-wide" type="submit" name="action" value="plate">Plate it on a dish</button><button class="button secondary is-wide" type="submit" name="action" value="broth">Log a broth transfer</button><button class="button secondary" type="submit" name="action" value="used">Mark it used</button><button class="button secondary" type="submit" name="action" value="lost">It didn’t grow</button></div>
      <div class="gp-do gp-if-out"><button class="button secondary" type="submit" name="action" value="back">Put it back in the vault</button></div>
    </form>`;
  const check = action => `<button class="button secondary" type="button" data-bank-action="check-${action}" data-id="${id}">Check ${action === 'pass' ? 'passed' : 'failed'}</button>`;
  return {
    kicker: `Vault · ${escape(up.status)}`,
    title: escape(bankName(entry)).replace(/^./, first => first.toUpperCase()),
    body: `<p class="gp-sub">${[entry.code, 'P' + entry.generation, entry.strain, entryWords(entry)].filter(Boolean).map(escape).join(' · ')}</p>
    <div class="gp-sum is-vault"><div><p class="gp-big">${entry.left} of ${entry.count} left</p><p class="gp-sum-next">${tones[up.tone] ?? ''} <strong>${escape(up.line)}</strong>${up.date && up.date > today ? ` <span>${awayText(up.date, today)}</span>` : ''}</p></div></div>
    ${undo}
    ${guideBlock(vaultGuide(entry, up))}
    ${tubes.length ? section(`Which ${one}?`, rack) : ''}
    ${section('Checks', `<p>${escape(up.check)} A pass starts the clock again.</p>
      <dl class="gp-dates"><div><dt>${displayDate(nextCheck)}</dt><dd>Next check</dd></div><div><dt>${displayDate(renewBy)}</dt><dd>Re-bank by${today >= addMonths(renewBy, -2) ? ' ' + pill('Soon', 'due') : ''}</dd></div></dl>
      <div class="gp-do is-pair">${check('pass')}${check('fail')}</div>`)}
    ${others.length ? section('Also in this vault', `<ul class="gp-also">${others.map(item => `<li><a href="#grows/vault-${escape(item.id)}">${escape(capital(bankName(item)))}</a> · ${item.left} of ${item.count} left</li>`).join('')}</ul>`) : ''}
    ${fold('history', 'History', `${chain.length ? `<p>Cut from ${chain.map((item, i) => escape(fromText(chain[i - 1] ?? entry, item))).join(', from ')}.</p>` : ''}<p>Banked ${displayDate(entry.banked)}${entry.location ? `, kept in ${escape(entry.location)}` : ''}.</p>${entry.notes ? `<p>${escape(entry.notes)}</p>` : ''}
      <ul class="gp-log">${(entry.log ?? []).slice().reverse().map(item => `<li>${displayDate(item.date)} · ${escape(item.text)}</li>`).join('')}</ul><p class="gp-more-link"><a href="#bank-log/tracker">Edit it in the Bank log</a></p>`)}`
  };
}
