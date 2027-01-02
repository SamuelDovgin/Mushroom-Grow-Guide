// The grow planner at #grows. Every container you have growing, resting or in the fridge is a picture on one board: six
// lanes, from the vault to fruiting, a tile for each batch with its containers under their labels, how long it has been
// going, a bar to the next thing it expects and when that is. Above it, what needs you today; beside it a calendar, the
// recipes and what is finished. A dashed tile in a lane is the next thing the route starts there. Tapping a tile opens
// its drawer (planner-drawer.js), ＋ the Add sheet (planner-add.js); planner-app.js runs both. No DOM here: this returns
// HTML, so the check script and the tests can read the page in Node.
import { R } from './route.js';
import { grainPrepActive, grainPrepDue } from './grain-prep.js';
import { clockSpan } from './grain-prep-ui.js';
import { addDays, daysBetween, harvestTotals } from './calc.js';
import { careTasks, escape, grams, localDate, monthDay, passageChart, usd, yieldOf } from './journal.js';
import { entryTubes } from './bank-log.js';
import {
  bankName, flushesOf, fruits, isClosed, laneKeys, laneOf, plannedBatches, plannedWhen, proofDate, secondCode, stageLabel, statusOf, strainKey, strainOrParent, timelineOf
} from './planner-model.js';
import { backupArt, bankArt, batchArt, laneArt, planArt, stepArt, sunArt, tubeArt } from './planner-art.js';
import { backupStatus, hasRecords, restorePick } from './backup.js';
import { shortTags } from './planner-labels.js';
import { laneNames } from './planner-drawer.js';
import { brothTable, recipesView } from './planner-recipes.js';
import { batchGuide, laneGuide, vaultGuide } from './planner-guides.js';
import {
  awayText, bar, capital, cultureLine, dateOf, dayText, entryWords, isWide, jobOf, kindText, milestoneWhen, nextUp, plural, shelf, shelfWords, shortDate, shortWindow, sinceText, thenLine, together, vaultUp
} from './planner-words.js';

// Each lane: [a line under its title, its name on the phone's strip, what its ＋ adds].
const lanes = {
  vault: ['Long-term copies in the fridge', 'Vault', 'vault'],
  dishes: ['Clones, transfers, restarts', 'Dishes', 'dishes'],
  broth: ['Jar A, then Jar B, then grain', 'Broth', 'broth'],
  grain: ['Soaking to fully white', 'Grain', 'grain'],
  blocks: ['Wood with spawn mixed in', 'Buckets', 'block'],
  fruiting: ['Pins, flushes and picks', 'Fruiting', 'kit']
};
export const plannerViews = [['board', 'Board'], ['calendar', 'Calendar'], ['recipes', 'Recipes'], ['history', 'History']];
const attr = value => escape(JSON.stringify(value));
const flagWords = { late: 'Late', due: 'Now' };
const flag = (words, tone) => `<span class="gp-flag${tone ? ' is-' + tone : ''}"><span>${words}</span>${tone ? `<b>${flagWords[tone]}</b>` : ''}</span>`;

/* ---------- Tiles ---------- */
// A batch's tile: its stage on a colored flag, its containers with their labels, its name and culture, the day it is on
// and what that counts from, its bar, and what comes next and when.
function batchTile(state, grow, status, today) {
  const up = nextUp(state, grow, status, today), then = thenLine(grow, status, up, today);
  const line = timelineOf(grow, status, today), day = dayText(grow, status), since = sinceText(grow, status, today);
  const away = up.date > today && !up.tone ? `<small>${awayText(up.date, today)}</small>` : '';
  return `<a class="gp-tile is-${laneOf(grow)}${isWide(grow) ? ' is-wide' : ''}" id="batch-${escape(grow.id)}" href="#grows/${escape(grow.id)}">
    ${flag(escape(stageLabel(grow)), up.tone)}
    ${shelf(grow)}
    <h3>${escape(grow.name)}</h3>
    <span class="gp-kind">${cultureLine(state, grow)}</span>
    <span class="gp-day">${day ? `<strong>${day}</strong> ` : ''}${since}</span>
    ${line ? bar(line, line.items.at(-1)) : ''}
    ${up.line ? `<span class="gp-next">${escape(up.line)} ${grainPrepActive(grow) ? clockSpan(grainPrepDue(grow.grainPrep)) : away}</span>` : ''}
    ${then ? `<span class="gp-then">${escape(then)}</span>` : ''}
    <span class="visually-hidden">${escape(kindText(grow))}, ${escape(shelfWords(grow))}</span>
  </a>`;
}

// A vault entry's tile, as wide as its lane: every tube under its number, or under the few letters of your own label that
// tell it from the next, the used ones faded, how many are left and when it is next checked. A very large bank shows its
// first tubes and counts the rest.
const rackLimit = 40;
function vaultTile(entry, today) {
  const up = vaultUp(entry, today), tubes = entryTubes(entry), names = shortTags(tubes), more = tubes.length - rackLimit;
  return `<a class="gp-tile is-vault is-wide" id="batch-vault-${escape(entry.id)}" href="#grows/vault-${escape(entry.id)}">
    ${flag(escape(up.status), up.tone)}
    <span class="gp-rack sg-tokens" aria-hidden="true">${tubes.slice(0, rackLimit).map((tube, i) => `<span class="${tube.state ? 'is-' + tube.state : ''}">${tubeArt(entry.type, Boolean(tube.state))}<b>${escape(names[i])}</b></span>`).join('')}${more > 0 ? `<span class="gp-more">+${more}</span>` : ''}</span>
    <h3>${escape(capital(bankName(entry)))}</h3>
    <span class="gp-kind">P${escape(entry.generation)} · ${escape(entry.strain)} · ${escape(entryWords(entry).toLowerCase())}</span>
    <span class="gp-day"><strong>${entry.left} of ${entry.count} left</strong> banked ${shortDate(entry.banked, today)}</span>
    <span class="gp-next">${escape(up.line)}</span>
  </a>`;
}

// What the Add sheet starts with for one of the route's rows, so its form is already filled in.
function presetOf(plan) {
  const code = secondCode(plan), strain = code ? { strain: plan.species } : {};
  if (plan.kind === 'plates' || plan.kind === 'lc') return { role: plan.role, ...strain };
  if (plan.kind === 'grain') return { bucket: plan.bucket, ...strain };
  if (plan.kind === 'kit' || plan.kind === 'vault') return { strain: plan.species };
  return { bucket: plan.key, ...(plan.grain?.stage === 'Ready' ? { step: 'packed', source: plan.grain.id } : {}), ...strain };
}
const laneOfPlan = { vault: 'vault', plates: 'dishes', lc: 'broth', grain: 'grain', oyster: 'blocks', lion: 'blocks', kit: 'fruiting' };
// The next thing the route starts in each lane, as a dashed row under its tiles that opens its form: at most one a lane,
// the parent culture's first, with the date its turn comes when the board can say.
function nextTiles(state, plans, today) {
  const bucket = plans.find(plan => R.bucketPlan.buckets.includes(plan.key) && !plan.grain);
  const grain = bucket ? [{ key: 'grain', kind: 'grain', name: `Grain for ${bucket.name}`, bucket: bucket.key, species: bucket.species }] : [];
  // A bucket whose grain is under way comes before one with none.
  const buckets = plans.filter(plan => R.bucketPlan.buckets.includes(plan.key)).sort((a, b) => Boolean(b.grain) - Boolean(a.grain));
  const tiles = {};
  for (const plan of [...plans.filter(item => !buckets.includes(item)), ...grain, ...buckets]) {
    const lane = laneOfPlan[plan.kind];
    if (tiles[lane]) continue;
    const when = plannedWhen(state, plan, today), what = lanes[lane][2];
    // Broth has to stay clear for some days before a culture goes in, so its turn comes that much sooner.
    const broth = plan.kind === 'lc', date = when && broth ? addDays(when.date, -R.broth.clearCheckDays) : when?.date;
    const words = !when ? 'Next on the route' : when.ready || date <= today ? 'Ready to start' : `${broth ? 'Make it by' : 'About'} ${shortDate(date, today)}`;
    const name = (broth ? 'Broth for ' : R.bucketPlan.buckets.includes(plan.key) ? 'Bucket ' : '') + plan.name;
    tiles[lane] = `<a class="gp-ghost" href="#grows/add-${what}" data-add="${attr(presetOf(plan))}">
      <span class="gp-pic sg-tokens" aria-hidden="true">${plan.kind === 'grain' ? stepArt('grain', 'colonizing') : planArt(plan)}</span>
      <span class="gp-row-text"><strong>${escape(capital(name))}</strong><span>${words}</span></span><b>＋ Add</b>
    </a>`;
  }
  return tiles;
}

/* ---------- What needs you ---------- */
// Everything dated on the board: { from, to, tone, title, name, href, art, when, check }, in date order. Each open
// milestone of a batch still going, what waits on you with no date of its own (a dish to transfer, grain to mix in), and
// the vault's next check. One already open, or late, counts from today; but a batch asks for one thing at a time, so
// only the next thing it expects is due now, and the windows that overlap it wait their turn.
export function eventsOf(state, today) {
  const list = [];
  const add = event => list.push({ ...event, from: event.from < today ? today : event.from, to: event.to < today ? today : event.to });
  for (const grow of (state.grows ?? []).filter(item => !isClosed(item))) {
    const status = statusOf(grow, today), up = nextUp(state, grow, status, today);
    const base = { name: grow.name, href: `#grows/${grow.id}`, art: batchArt(grow), lane: laneOf(grow) };
    if (grainPrepActive(grow)) {
      add({ ...base, from: up.date, to: up.date, tone: up.tone, title: up.todo, check: up.note, when: up.when || 'now', word: up.line, timed: true });
      continue;
    }
    if (up.tone && !up.key) add({ ...base, from: today, to: today, tone: up.tone, title: up.todo, check: up.check, when: 'now', word: up.line });
    if (grow.stage === 'Prep' && up.key !== 'control') continue;
    for (const item of status.milestones) {
      // Colonized is recorded by the first pins, so the first pick is the one to plan around until it runs late.
      if (item.recorded || !item.from || (item.key === 'colonized' && item.timing !== 'late')) continue;
      const last = item.guess > item.to ? item.guess : item.to, tone = item.key === up.key ? up.tone : '';
      if (!tone && last < today && !item.byEye) continue;
      const job = jobOf(grow, item), point = item.guess || item.byEye;
      add({ ...base, from: dateOf(item), to: point ? dateOf(item) : item.to, tone, title: job.todo, check: job.check, word: job.word, when: tone ? up.when : milestoneWhen(item, today), key: item.key });
    }
    if (grow.expected && grow.expected >= today) add({ ...base, from: grow.expected, to: grow.expected, tone: grow.expected === today ? 'due' : '', title: `Pick ${grow.name}`, check: 'The harvest date you planned.', word: 'Planned pick', when: shortDate(grow.expected, today) });
  }
  // A vault's vials and slants are proven in one sitting, so one row covers both.
  const proving = new Set();
  for (const entry of (state.bank ?? []).filter(item => item.left > 0)) {
    const up = vaultUp(entry, today), proof = !entry.lastCheck && proofDate(entry), key = `${strainKey(strainOrParent(entry))} ${proof}`;
    if (proof && up.date === proof) {
      if (proving.has(key)) continue;
      proving.add(key);
    }
    if (up.date) add({ name: bankName(entry), href: `#grows/vault-${entry.id}`, art: bankArt(entry), lane: 'vault', from: up.date, to: up.date, tone: up.tone, word: up.line, title: proof && up.date === proof ? `Prove the ${entry.code || entry.strain} vault` : up.todo, check: proof && up.date === proof ? 'Plate one from each and see that they grow clean.' : up.check, when: up.tone ? 'now' : shortDate(up.date, today) });
  }
  const order = { late: 0, due: 1, '': 2 };
  return list.sort((a, b) => order[a.tone] - order[b.tone] || a.from.localeCompare(b.from) || a.name.localeCompare(b.name));
}

const greeting = hour => hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
const dayName = iso => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const row = ({ href, art, lane, title, name, when, check, tone }, showCheck = true) => `<li><a href="${escape(href)}"${tone ? ` class="is-${tone}"` : ''}><span class="gp-pic sg-tokens is-${lane}" aria-hidden="true">${art}</span>
    <span class="gp-row-text"><strong>${escape(title)}</strong><span>${escape(capital(name))}${when && when !== 'now' ? ` · ${escape(when)}` : ''}</span>${showCheck && check ? `<small>${together(escape(check))}</small>` : ''}</span>${tone ? `<b class="gp-flagword is-${tone}">${flagWords[tone]}</b>` : ''}</a></li>`;

// What needs you today: what is late or due, then the batches that want misting or a look every day.
function needsYou(state, events) {
  const now = events.filter(event => event.tone), named = new Set(now.map(event => event.href));
  const daily = (state.grows ?? []).filter(grow => !isClosed(grow) && fruits(grow) && ['Pinning', 'Fruiting', 'Resting'].includes(grow.stage) && !named.has(`#grows/${grow.id}`))
    .map(grow => ({ href: `#grows/${grow.id}`, art: batchArt(grow), lane: 'fruiting', title: `Mist and check ${grow.name}`, name: stageLabel(grow), when: 'every day', check: careTasks(state, grow)[0]?.[1].replace(/<[^>]+>/g, '') ?? '', tone: '' }));
  return { now, daily, named };
}
// The planner in one row, for the top of the Today page: how much it has for today, and the first of it.
export function plannerLine(state) {
  const { now, daily } = needsYou(state, eventsOf(state, localDate())), titles = [...now, ...daily].map(item => item.title.charAt(0).toLowerCase() + item.title.slice(1));
  const words = titles.length ? `${plural(titles.length, 'thing')} to do today: ${titles.length > 2 ? `${titles[0]}, and ${titles.length - 1} more` : titles.join(', and ')}`
    : (state.grows ?? []).length || (state.bank ?? []).length ? 'Nothing in it needs you today' : 'Add your dishes, jars and buckets, and it tells you what needs you each day';
  return `<ul class="gp-rows is-one"><li><a href="#grows"><span class="gp-pic is-sun sg-tokens" aria-hidden="true">${sunArt()}</span><span class="gp-row-text"><strong>Grow planner</strong><span>${escape(words)}.</span></span><span class="gp-go" aria-hidden="true">→</span></a></li></ul>`;
}

// The panel at the top: all of that, and then what comes up next.
const soonDays = 14, soonRows = 3;
function todayPanel(state, events, today) {
  const { now, daily, named } = needsYou(state, events);
  const ahead = events.filter(event => !event.tone && !named.has(event.href) && (event.from > today || (event.timed && event.from === today)));
  const soon = ahead.filter(event => daysBetween(today, event.from) <= soonDays).slice(0, soonRows);
  const next = soon.length ? soon : ahead.slice(0, 1);
  const empty = !(state.grows ?? []).length && !(state.bank ?? []).length;
  const words = empty ? 'Nothing on the board yet. Tap <a href="#grows/add">＋ Add</a> and pick what you have, even if it’s already growing: you can enter the day it started.'
    : now.length + daily.length ? '' : `Nothing needs you today.${next.length ? '' : ' Tap ＋ Add when you start something new.'}`;
  return `<section class="gp-today" aria-labelledby="gp-today-title">
    <header><span class="gp-pic is-sun sg-tokens" aria-hidden="true">${sunArt()}</span><div><p>${greeting(new Date().getHours())} · <time datetime="${today}">${dayName(today)}</time></p><h2 id="gp-today-title">${now.length + daily.length ? `${plural(now.length + daily.length, 'thing')} to do today` : 'Today'}</h2></div></header>
    ${words ? `<p>${words}</p>` : ''}
    ${now.length + daily.length ? `<ul class="gp-rows">${[...now, ...daily].map(item => row(item)).join('')}</ul>` : ''}
    ${next.length ? `<h3>Coming up</h3><ul class="gp-soon">${next.map(event => `<li><a href="${escape(event.href)}"><b>${event.timed ? escape(event.when) : shortDate(event.from, today)}</b> <span>${escape(event.title)}</span> <small>${awayText(event.from, today)}</small></a></li>`).join('')}</ul>` : ''}
  </section>`;
}

// Under it, on every view: where the backup stands and the button that makes one. A board with nothing on it may be one
// that has lost its records, so there it offers to restore them.
function backupRow(state, today) {
  const row = (tone, art, title, note, button) => `<section class="gp-backup${tone}" aria-label="Backup"><span class="gp-pic sg-tokens" aria-hidden="true">${art}</span>
    <div><strong>${title}</strong><span>${note}</span></div>${button}</section>`;
  if (!hasRecords(state)) return row('', backupArt(true), 'Records missing?', 'Each browser and home-screen icon keeps its own. Look in the other one, or restore a backup.', restorePick('Restore'));
  const { title, note, due } = backupStatus(state, today);
  return row(due ? ' is-due' : '', backupArt(), title, `${note} · <a href="#records/backup">Restore</a>`, '<button class="button secondary" type="button" data-backup-save>Export</button>');
}

/* ---------- The board ---------- */
// The steps to do next for what is on each lane, to mark in its row of links: { lane: the steps' ids }.
function stepsNext(state, statuses, today) {
  const next = Object.fromEntries(laneKeys.map(key => [key, new Set()]));
  for (const entry of state.bank ?? []) {
    const up = vaultUp(entry, today);
    if (up.key) next.vault.add(vaultGuide(entry, up).step);
  }
  for (const grow of state.grows ?? []) {
    if (isClosed(grow)) continue;
    const up = nextUp(state, grow, statuses.get(grow.id), today);
    if (up.todo) next[laneOf(grow)].add(batchGuide(grow, up)?.step);
  }
  return next;
}

function board(state, statuses, today) {
  const ghosts = nextTiles(state, plannedBatches(state, today), today);
  const tiles = Object.fromEntries(laneKeys.map(key => [key, []]));
  tiles.vault = (state.bank ?? []).map(entry => vaultTile(entry, today));
  for (const grow of state.grows ?? []) if (!isClosed(grow)) tiles[laneOf(grow)].push(batchTile(state, grow, statuses.get(grow.id), today));
  const strip = laneKeys.map(key => `<a href="#grows/lane-${key}"><span class="gp-pic sg-tokens" aria-hidden="true">${laneArt(key)}</span><span>${lanes[key][1]}</span>${tiles[key].length ? `<b>${tiles[key].length}</b>` : ''}</a>`).join('');
  const next = stepsNext(state, statuses, today);
  const lane = key => {
    const [about, , what] = lanes[key];
    return `<section class="gp-lane is-${key}" id="batch-lane-${key}" aria-labelledby="gp-lane-${key}">
      <header><span class="gp-pic sg-tokens" aria-hidden="true">${laneArt(key)}</span><div><h2 id="gp-lane-${key}">${laneNames[key]}</h2><p>${about}</p></div><b class="gp-count" aria-label="${tiles[key].length} here">${tiles[key].length}</b><a class="gp-lane-add" id="batch-add-${what}" href="#grows/add-${what}" aria-label="Add to ${laneNames[key].toLowerCase()}">＋</a></header>
      ${laneGuide(key, laneNames[key], next[key])}
      ${key === 'grain' ? '<a class="button secondary gp-lane-start" href="#grows/add-grain">Start a grain soak</a>' : key === 'broth' ? brothTable() : ''}
      ${tiles[key].length ? `<div class="gp-tiles">${tiles[key].join('')}</div>` : ''}${ghosts[key] ?? ''}${tiles[key].length || ghosts[key] ? '' : '<p class="gp-empty">Nothing here yet.</p>'}
    </section>`;
  };
  return `<div class="gp-board-actions"><a class="button" href="#grows/add-grain"><span class="gp-pic sg-tokens" aria-hidden="true">${laneArt('grain')}</span><span>Start a grain soak<small>24-hour timer · weigh · pressure cook</small></span></a><a class="button secondary" href="#grows/add-vault"><span class="gp-pic sg-tokens" aria-hidden="true">${laneArt('vault')}</span><span>Bank cultures<small>Suggested vial and slant labels</small></span></a></div>
    <nav class="gp-strip" aria-label="Lanes">${strip}</nav>
    <p class="help gp-key">Tap a numbered step for how to do it. A dark one is next for something you have.</p>
    <div class="gp-lanes">${laneKeys.map(lane).join('')}</div>
    <p class="help">A dashed row is the next thing your route starts. Dates are planning windows from your <a href="#bucket-plan/yield">bucket handbook</a>, the kit’s booklet and the grain guides on <a href="#resources/grain">Sources</a>, so go by what you see. Growing something else? <a id="batch-add-other" href="#grows/add-other">Add it by hand</a>.</p>`;
}

/* ---------- The calendar ---------- */
const calendarWeeks = 6;
const lineDays = 21;
const weekStart = iso => addDays(iso, -new Date(iso + 'T12:00:00').getDay());
// Six weeks from this one: a picture on the day each thing opens, and a line under every day its window runs. A window
// of more than three weeks, like the month a broth jar can be replaced in, would only fill the page: it has no line.
function calendar(events, today) {
  const start = weekStart(today), days = Array.from({ length: calendarWeeks * 7 }, (_, i) => addDays(start, i));
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const cell = day => {
    const opening = events.filter(event => event.from === day), running = events.filter(event => event.from < day && event.to >= day && daysBetween(event.from, event.to) <= lineDays);
    const number = `<span class="gp-cal-day">${day.endsWith('-01') || day === start ? monthDay(day) : Number(day.slice(8))}</span>`;
    const marks = `${opening.slice(0, 2).map(event => `<span class="gp-pic sg-tokens is-${event.lane}${event.tone ? ' has-' + event.tone : ''}">${event.art}</span>`).join('')}${opening.length > 2 ? `<span class="gp-more">+${opening.length - 2}</span>` : ''}${running.slice(0, 3).map(event => `<i class="is-${event.lane}"></i>`).join('')}`;
    const classes = [day === today ? 'is-today' : '', day < today ? 'is-past' : ''].filter(Boolean).join(' ');
    const inside = opening.length ? `<a href="#grows/day-${day}" aria-label="${monthDay(day)}: ${escape(opening.map(event => event.title).join('; '))}">${number}<span aria-hidden="true" class="gp-cal-marks">${marks}</span></a>` : `${number}<span aria-hidden="true" class="gp-cal-marks">${marks}</span>`;
    return `<td${classes ? ` class="${classes}"` : ''}${day === today ? ' aria-current="date"' : ''}>${inside}</td>`;
  };
  const weeks = Array.from({ length: calendarWeeks }, (_, i) => `<tr>${days.slice(i * 7, i * 7 + 7).map(cell).join('')}</tr>`).join('');
  // The same things as a list, by week, everything past the grid last.
  const groups = new Map();
  for (const event of [...events].sort((a, b) => a.from.localeCompare(b.from))) {
    const week = weekStart(event.from), away = daysBetween(start, week) / 7;
    const title = away === 0 ? 'This week' : away === 1 ? 'Next week' : away < calendarWeeks ? `Week of ${monthDay(week)}` : 'Later';
    if (!groups.has(title)) groups.set(title, []);
    groups.get(title).push(event);
  }
  const seen = new Set();
  const anchorFor = day => { if (seen.has(day)) return ''; seen.add(day); return ` id="batch-day-${day}" tabindex="-1"`; };
  const item = event => `<li${anchorFor(event.from)}><a href="${escape(event.href)}"${event.tone ? ` class="is-${event.tone}"` : ''}><time datetime="${event.from}">${event.to > event.from ? shortWindow(event.from, event.to, today).replace('\u2060\u00a0', ' ') : shortDate(event.from, today)}</time><span class="gp-pic sg-tokens is-${event.lane}" aria-hidden="true">${event.art}</span><span class="gp-row-text"><strong>${escape(event.title)}</strong><span>${escape(capital(event.name))} · ${event.tone ? flagWords[event.tone].toLowerCase() : awayText(event.from, today)}</span></span></a></li>`;
  return `<table class="gp-cal"><caption class="visually-hidden">Six weeks from ${monthDay(start)}</caption><thead><tr>${weekdays.map(name => `<th scope="col">${name}</th>`).join('')}</tr></thead><tbody>${weeks}</tbody></table>
    <p class="help">A picture marks the day something opens, and the line after it how long its window runs.</p>
    ${events.length ? [...groups].map(([title, list]) => `<h3>${title}</h3><ul class="gp-agenda">${list.map(item).join('')}</ul>`).join('') : '<p>Nothing dated yet. Add what you have and its dates show up here.</p>'}
    <p class="gp-more-link">The whole route, dated from the day your kit arrived: <a href="#today">Today’s run sheet</a></p>`;
}

/* ---------- History ---------- */
function past(state, today) {
  const closed = (state.grows ?? []).filter(isClosed).sort((a, b) => String(b.closed ?? b.started ?? '').localeCompare(String(a.closed ?? a.started ?? '')));
  const totals = harvestTotals((state.grows ?? []).filter(fruits)), lost = closed.filter(grow => grow.stage === 'Lost').length;
  const tile = grow => {
    const total = yieldOf(grow), flushes = flushesOf(grow).length;
    const result = total ? `<strong>${grams(total)}</strong> in ${plural(flushes, 'flush').replace('flushs', 'flushes')}` : grow.loss ? `Lost to ${escape(grow.loss.toLowerCase())}` : '';
    return `<a class="gp-tile is-closed" id="batch-${escape(grow.id)}" href="#grows/${escape(grow.id)}">
      <span class="gp-flag is-${grow.stage === 'Lost' ? 'lost' : 'done'}"><span>${escape(stageLabel(grow))}</span></span>${shelf(grow)}
      <h3>${escape(grow.name)}</h3><span class="gp-kind">${cultureLine(state, grow)}</span>
      <span class="gp-day">${result}</span><span class="gp-next">${grow.closed ? shortWindow(grow.started, grow.closed, today) : `Started ${shortDate(grow.started, today)}`}</span></a>`;
  };
  return `<dl class="metrics metrics-4"><div><dt>Picked so far</dt><dd>${grams(totals.grams)}</dd></div><div><dt>Finished</dt><dd>${closed.length - lost}</dd></div><div><dt>Lost</dt><dd>${lost}</dd></div><div><dt>Cost per pound</dt><dd>${totals.perPound ? usd(totals.perPound) : '—'}</dd></div></dl>
    ${closed.length ? `<div class="gp-tiles is-history">${closed.map(tile).join('')}</div>` : '<p>Whatever you finish, use up or lose moves here, with what it gave.</p>'}
    <section class="lab-section" aria-labelledby="passage-title"><h3 id="passage-title">Harvest by transfer count</h3>${passageChart(state.grows ?? [])}</section>`;
}

/* ---------- The page ---------- */
// The button beside the page's title, which app.js puts in its header.
export const growsAction = '<a class="button gp-add" id="batch-add" href="#grows/add">＋ Add</a>';

export function growsPage(state) {
  const today = localDate(), events = eventsOf(state, today);
  const statuses = new Map((state.grows ?? []).map(grow => [grow.id, statusOf(grow, today)]));
  const body = { board: board(state, statuses, today), calendar: calendar(events, today), recipes: recipesView(), history: past(state, today) };
  const titles = { board: 'Your board', calendar: 'What’s coming, and when', recipes: 'Ratios and recipes', history: 'Finished and lost' };
  return `<div class="gp-page">
    ${todayPanel(state, events, today)}
    ${backupRow(state, today)}
    <nav class="gp-tabs" aria-label="Planner views">${plannerViews.map(([key, name]) => `<a href="#grows/${key}" data-view-tab="${key}"${key === 'board' ? ' aria-current="true"' : ''}>${name}</a>`).join('')}</nav>
    ${plannerViews.map(([key]) => `<section class="gp-view" id="batch-${key}" data-view="${key}" aria-labelledby="gp-view-${key}"${key === 'board' ? '' : ' hidden'}><h2 class="${key === 'board' ? 'visually-hidden' : ''}" id="gp-view-${key}" tabindex="-1">${titles[key]}</h2>${body[key]}</section>`).join('')}
  </div>`;
}
