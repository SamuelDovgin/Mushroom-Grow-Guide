// The words and small pieces the grow planner's screens share: dates as you'd say them, what a batch is, where it
// stands, what comes next and when, its containers under their labels, and its bar. planner.js has the board and the
// calendar, planner-drawer.js the drawer a tile opens, planner-add.js the Add sheet. The dates themselves are worked out
// in planner-model.js. No DOM here: every function returns text or HTML.
import { R, fixStages } from './route.js';
import { grainPrepNext } from './grain-prep.js';
import { addMonths, daysBetween } from './calc.js';
import { displayDate, escape, grams, localDate, monthDay, yieldOf } from './journal.js';
import { entryStatus, entryTubes, storageTypes } from './bank-log.js';
import {
  bankName, bucketWaiting, codeOf, flushesOf, isBankEntry, isBucket, isClosed, kindOf, proofDate, sameStrain, secondCode, sourceName, strainOrParent,
  unitName, unitsOf, vesselOf, vesselText
} from './planner-model.js';
import { batchArt, stepArt } from './planner-art.js';

export const hasValue = value => value !== null && value !== undefined && value !== '';
export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
export const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
export const pill = (word, tone = '') => `<span class="status-pill${tone ? ' ' + tone : ''}">${word}</span>`;

/* ---------- Dates ---------- */
// "Dec 27", with its year once it is most of a year away. Its spaces, and the dash of a window, hold it on one line.
export const shortDate = (iso, today = localDate()) => (Math.abs(daysBetween(today, iso)) < 300 ? monthDay(iso) : displayDate(iso)).replaceAll(' ', '\u00a0');
// "Dec 17–24", or "Dec 31 – Jan 7" across a month.
export function shortWindow(from, to, today = localDate()) {
  if (from === to) return shortDate(from, today);
  return from.slice(0, 7) === to.slice(0, 7) ? `${shortDate(from, today)}–\u2060${Number(to.slice(8))}` : `${shortDate(from, today)}\u00a0–\u2060\u00a0${shortDate(to, today)}`;
}
// A range in a sentence, "7–14 days", held on one line the same way, and a label's date.
export const together = text => String(text).replace(/(\d)–(?=\d)/g, '$1–\u2060');
export const wholeDate = label => label.replace(/\d{4}-\d{2}-\d{2}/, '<span class="gp-whole">$&</span>');
// How far off a date is: "today", "tomorrow", "in 5 days", "3 days ago", in weeks from three weeks and months from three.
export function awayText(date, today) {
  const days = daysBetween(today, date), n = Math.abs(days);
  if (n < 2) return ['today', 'tomorrow', 'yesterday'][n === 0 ? 0 : days > 0 ? 1 : 2];
  const words = n < 21 ? `${n} days` : n < 91 ? `${Math.round(n / 7)} weeks` : `${Math.round(n / 30.4)} months`;
  return days > 0 ? `in ${words}` : `${words} ago`;
}
// A milestone's date in a few words: its best guess, "about" its date for one judged by eye, "by" it for one due by it,
// or its window; and before the date it counts from exists, nothing.
export const milestoneWhen = (item, today) => !item.from ? '' : item.guess ? `about\u00a0${shortDate(item.guess, today)}`
  : item.by ? `by\u00a0${shortDate(item.to, today)}` : item.byEye ? `about\u00a0${shortDate(item.from, today)}` : shortWindow(item.from, item.to, today);

/* ---------- What a batch is ---------- */
// One of a culture's own jars, plates or vault, named in a line about a batch of that culture: "Jar A" or "the clean-up
// plate" for the parent's, "LM1 Jar A" or "the LM1 clean-up plate" for the second culture's.
export function ownName(item, name) {
  const code = secondCode(item);
  if (!code) return name;
  return name.startsWith('the ') ? `the ${code} ${name.slice('the '.length)}` : `${code} ${name}`;
}
// Its culture in a line: "PO1 · P1 · Pearl oyster".
export const cultureLine = (state, grow) => [codeOf(state, grow), hasValue(grow.passage) ? 'P' + grow.passage : '', grow.species].filter(Boolean).map(escape).join(' · ');
const jarJobs = { jarA: 'parent jar', jarB: 'working jar' };
// What it is: "3 dishes", "1 grain jar for O1", "Broth · parent jar", "Oyster bag".
export function kindText(grow) {
  const kind = kindOf(grow), units = unitsOf(grow).filter(unit => unit.n > 0).length;
  if (kind === 'plates') return units === 1 ? '1 dish' : `${units} dishes`;
  if (kind === 'grain') return `${plural(units, vesselOf(grow) === 'bag' ? 'grain bag' : 'grain jar')}${grow.bucket ? ' for ' + grow.bucket : ''}`;
  if (kind === 'lc') return `Broth${jarJobs[grow.role] ? ' · ' + jarJobs[grow.role] : ''}`;
  return vesselText(grow);
}
// One of a batch's containers in a word: "dish", "jar", "bag".
export const unitWord = grow => ({ plate: 'dish', '': 'container' })[vesselOf(grow)] ?? vesselOf(grow);
// A batch's containers, or a vault entry's tubes.
export const containersOf = item => isBankEntry(item) ? entryTubes(item) : unitsOf(item);
// What something came from, by name, with the one container it came out of when that is known: "Clone plates, PL2
// “PO1 P1 12/21 B”".
export function fromText(item, source) {
  const unit = item.sourceUnit ? containersOf(source).find(({ n }) => n === item.sourceUnit) : null;
  return sourceName(source) + (unit ? `, ${unitName(unit)}` : '');
}

// The day count's words: [what it counts since, what was done today], by the date it counts from.
export function sinceWords(grow, anchor) {
  const kind = kindOf(grow);
  if (anchor === 'packed') return ['mixing in the spawn', 'spawn mixed in'];
  if (isBucket(grow)) return grow.stage === 'Prep' || grow.prepared ? ['heating the pellets', 'pellets heated'] : ['injecting', 'injected'];
  if (anchor === 'prepared') return kind === 'lc' ? ['making the broth', 'broth made'] : ['prep began', 'prep started'];
  if (kind === 'grain' || kind === 'lc') return ['inoculating', 'inoculated'];
  if (kind === 'plates') return { clone: ['cloning', 'cloned'], cleanup: ['the transfer', 'transferred'], restart: ['plating', 'plated'] }[grow.role] ?? ['starting', 'started'];
  return kind === 'kit' ? ['opening it', 'opened'] : ['starting', 'started'];
}
// How long it has been going, "Day 12", or '' once it is closed or has no date.
export const dayText = (grow, status) => isClosed(grow) || status.days === null || status.days < 0 ? '' : `Day ${status.days}`;

/* ---------- What comes next ---------- */
// For each thing a batch can expect: [the word or two on its tile before the date, what to do when it comes, what to
// look for]. A function names the batch's own culture.
const jobs = {
  cleanup: ['Transfer', 'Move a clean piece to a new dish', 'White, fuzzy growth with nothing else on it.'],
  bank: ['Bank', grow => `Bank ${ownName(grow, 'the vault')} and start ${ownName(grow, 'Jar A')}`, 'About two-thirds covered, even and white.'],
  revive: ['Grown clean', 'See if the vial’s dish has grown clean', 'A plug from the vault can take a few weeks to wake up.'],
  grown: ['Grown out', 'See if the dish has grown out', 'Even, white growth with nothing else on it.'],
  control: ['Inoculate', 'Check the broth is clear, then inoculate it', 'Cloudy broth goes in the bin unopened.'],
  ready: ['Ready', grow => `See if ${grow.name} has grown`, 'White clouds or strands in clear broth.'],
  replace: ['Replace', grow => grow.role === 'jarA' ? `Restart ${ownName(grow, 'Jar A')} from ${ownName(grow, 'the vault')}` : `Make a fresh ${ownName(grow, 'Jar B')}`, 'A working jar loses vigor with age.'],
  shake: ['Shake', 'Shake the grain once', `When it’s ${R.grain.massage}.`],
  grain: ['Mix in', 'Mix the grain in once it’s fully white', 'White right through, with no bare or wet grain.'],
  colonized: ['Colonized', grow => `Check why ${grow.name} hasn’t colonized`, 'White should have reached the holes by now.'],
  flush1: ['First pick', (grow, item) => grow.pins ? `Pick ${grow.name}` : item.timing === 'due' || item.timing === 'late' ? `Look for pins on ${grow.name}` : `First pick from ${grow.name}`, 'Pick as the cap edges start to flatten.'],
  flush2: ['Second pick', grow => `Look for the second flush on ${grow.name}`, 'Keep misting while it rests.'],
  flush3: ['Third pick', grow => `Look for a third flush on ${grow.name}`, 'A bonus, if it comes.'],
  pins: ['Pins', 'Look for pins on the kit', 'Tiny bumps where you scratched.'],
  harvest: ['First pick', 'Pick the kit', `When the caps are ${R.kit.capIn} inches across.`]
};
const lionPick = 'Pick while the head is firm and white, before its spines yellow.';
const say = (words, grow, item) => typeof words === 'function' ? words(grow, item) : words;
// What one of a batch's milestones asks of you: { word: a word or two for its tile, todo, check: what to look for }.
export function jobOf(grow, item) {
  const [word, todo, check] = jobs[item.key] ?? [item.label, item.label, ''];
  return { word, todo: say(todo, grow, item), check: kindOf(grow) === 'lion' && item.key === 'flush1' ? lionPick : check };
}

// What a batch with nothing dated ahead is waiting for: [the line on its tile, what to do, what to look for, whether it
// is waiting on you]. In prep, the next step once it has cooled; once grown, what it feeds, by what its culture already
// has on the board; while it fruits, the flush it is on.
function waiting(state, grow) {
  const kind = kindOf(grow);
  const open = (state.grows ?? []).filter(other => other.id !== grow.id && !isClosed(other) && sameStrain(strainOrParent(other), strainOrParent(grow)));
  const has = (ofKind, role) => open.some(other => kindOf(other) === ofKind && (!role || other.role === role));
  const banked = (state.bank ?? []).some(entry => entry.left > 0 && sameStrain(strainOrParent(entry), strainOrParent(grow)));
  if (grow.stage === 'Prep') {
    if (kind === 'grain') return ['Inoculate once cool', `Inoculate ${grow.name}`, `${R.syringeDay.grainMl} mL of ${ownName(grow, 'Jar B')} a jar, once the grain has cooled.`, true];
    if (isBucket(grow)) return ['Mix in spawn once cool', `Mix the spawn into ${grow.name}`, 'Cool all through and evenly damp, with no standing water.', true];
    return ['In prep', '', '', false];
  }
  if (grow.stage === 'Ready') {
    if (kind === 'plates' && grow.role === 'clone') return has('plates', 'cleanup') ? ['Kept as a spare', '', '', false] : ['Transfer it now', say(jobs.cleanup[1]), jobs.cleanup[2], true];
    if (kind === 'plates' && grow.role === 'cleanup' && !banked) return ['Bank it now', say(jobs.bank[1], grow), jobs.bank[2], true];
    if (kind === 'plates') return has('lc', 'jarA') ? ['Ready to use', '', '', false] : [`Start ${ownName(grow, 'Jar A')}`, `Start ${ownName(grow, 'Jar A')} from ${grow.name}`, 'A wedge from its cleanest edge.', true];
    if (kind === 'lc' && grow.role === 'jarA') return has('lc', 'jarB') ? ['Ready · fridge', '', '', false] : [`Make ${ownName(grow, 'Jar B')}`, `Make ${ownName(grow, 'Jar B')} from ${grow.name}`, 'A few mL into fresh, clear broth.', true];
    if (kind === 'lc') return ['Ready for grain', '', '', false];
    if (kind === 'grain') {
      const to = bucketWaiting(state, grow);
      return [to ? `Mix into ${to}` : 'Mix it in', to ? `Mix the grain into ${to}` : `Mix ${grow.name} into a bucket or bag`, 'Break it up and mix it through cool, damp wood.', true];
    }
  }
  const total = yieldOf(grow);
  // Only the parent's kit has dates of its own; another comes with instructions to go by.
  if (kind === 'kit' && grow.stage === 'Pinning' && !grow.pins) return ['Go by its instructions', '', '', false];
  if (grow.stage === 'Fruiting') return [`Flush ${Math.max(1, flushesOf(grow).at(-1)?.flush ?? 1)} · ${grams(total)}`, '', '', false];
  if (grow.stage === 'Resting') return [`${grams(total)} so far`, '', '', false];
  return [total ? `${grams(total)} so far` : '', '', '', false];
}

// What comes next for a batch: { line: the tile's words with their date, when: the date's words, date, todo: what to do,
// check: what to look for, tone: 'late', 'due' (now) or '', key: the milestone, if that is what it is }. A batch in
// prep or grown and waiting on you is due.
export function nextUp(state, grow, status, today) {
  const prep = grainPrepNext(grow);
  if (prep) return prep;
  const next = isClosed(grow) ? null : status.next;
  const [line, todo, check, onYou] = isClosed(grow) ? ['', '', '', false] : waiting(state, grow);
  // Broth in prep has its own check; grain or a bucket in prep, and anything grown, wait on you rather than on a date.
  const dated = next?.from && !(grow.stage === 'Prep' && !['control'].includes(next.key)) && !(grow.stage === 'Ready' && next.timing !== 'due' && next.timing !== 'late');
  // While you are picking a flush, the grams matter more than the next flush's window.
  if (!dated || (grow.stage === 'Fruiting' && next.timing !== 'late')) {
    const cooled = grow.stage !== 'Prep' || (grow.prepared || grow.started) < today;
    return { line, when: '', date: '', todo, check, tone: onYou && cooled ? 'due' : '', key: '' };
  }
  const job = jobOf(grow, next);
  const when = next.timing === 'late' ? `due\u00a0by\u00a0${shortDate(next.to, today)}` : milestoneWhen(next, today);
  return { line: `${job.word} ${when}`, when, date: dateOf(next), todo: job.todo, check: job.check, tone: next.timing === 'late' ? 'late' : next.timing === 'due' ? 'due' : '', key: next.key };
}
// The day a milestone goes by: its best guess, the day it is due by, or the day its window opens.
export const dateOf = item => item.guess || (item.by ? item.to : item.from);

// What follows the next thing, when it matters as much: grain waiting for its shake still says when it can be mixed in,
// and a batch being picked, or resting, when its next flush should come. '' for the rest.
export function thenLine(grow, status, up, today) {
  const later = key => status.milestones.find(item => item.key === key && !item.recorded && item.from);
  const item = up.key === 'shake' ? later('grain') : grow.stage === 'Fruiting' && !up.key ? status.milestones.find(milestone => milestone.pick && !milestone.recorded && milestone.from && dateOf(milestone) >= today) : null;
  return item ? `${jobOf(grow, item).word} ${milestoneWhen(item, today)}` : '';
}
// The day it counts from, as its tile says it: "cloned Dec 20", "inoculated Dec 10".
export function sinceText(grow, status, today) {
  const date = grow[status.anchor];
  return date && !isClosed(grow) ? `${sinceWords(grow, status.anchor)[1]} ${shortDate(date, today)}` : '';
}

// The Fix a problem stage for each milestone that runs late or comes due on something judged by eye. A restart plate
// that hasn't grown goes straight to the vault's row for a vial that won't revive.
const fixStage = { shake: 'grain', grain: 'grain', colonized: 'colonizing', control: 'jars', ready: 'jars', replace: 'jars', cleanup: 'plate', bank: 'plate', grown: 'plate' };
const fixRows = { revive: ['vault-norevive', 'A vial that won’t revive'] };
export const fixFor = key => fixRows[key] ?? fixStages.find(([stage]) => stage === (fixStage[key] ?? 'fruiting'));

/* ---------- The vault ---------- */
// How a vault entry stands: { tone, status, line: the tile's words, todo, check, date, key }, by its next check, its
// re-bank, or, while it has never been checked, the run sheet's day for proving it. key is the one it is at: 'check',
// 'rebank', 'prove', or '' while it asks for nothing.
export function vaultUp(entry, today) {
  const [tone, status, nextCheck, renewBy] = entryStatus(entry, today);
  const renewing = today >= addMonths(renewBy, -2);
  const unproven = !entry.lastCheck && entry.left > 0, proof = unproven ? proofDate(entry) : '';
  const piece = entry.type === 'slant' ? 'a scraping of one' : 'a plug from one';
  if (tone === 'due' || tone === 'late') {
    return { key: renewing ? 'rebank' : 'check', tone, status, line: status, date: renewing ? renewBy : nextCheck, todo: renewing ? `Re-bank ${bankName(entry)}` : `Check ${bankName(entry)}`, check: `Plate ${piece} and see that it grows clean.` };
  }
  if (proof) return { key: 'prove', tone: proof <= today ? 'due' : '', status: 'Not proven yet', line: proof <= today ? 'Plate one to prove it' : `Prove it about\u00a0${shortDate(proof, today)}`, date: proof, todo: `Prove ${bankName(entry)}`, check: `Plate ${piece} and see that it grows clean.` };
  return { key: '', tone: '', status, line: entry.left > 0 ? `Next check ${shortDate(nextCheck, today)}` : 'None left', date: entry.left > 0 ? nextCheck : '', todo: `Check ${bankName(entry)}`, check: `Plate ${piece} and see that it grows clean.` };
}
export const entryWords = entry => (storageTypes[entry.type] ?? storageTypes.water)[0];

/* ---------- Containers under their labels ---------- */
// Your own words need the whole width of a tile or a drawer to be read on three or more containers, or on two once they
// are long, since what tells two labels apart is often at their ends.
export function isWide(grow) {
  const units = unitsOf(grow), longest = Math.max(...units.map(unit => unit.own.length));
  return longest > (units.length > 2 ? 0 : units.length === 2 ? 18 : Infinity);
}
// A batch's containers as pictures at its stage, each under its label, like a shelf: what you wrote on it, or its tag
// until you type that in. Up to `limit` of them, or eight on a wide one, then how many more. Used and contaminated ones
// stay in their places, faded or crossed. A control is never inoculated, so its grain stays plain. Hidden from screen
// readers: the words beside them count and name the same.
export function shelf(grow, limit = 3) {
  const units = unitsOf(grow), wide = isWide(grow), shown = units.slice(0, wide ? 8 : limit), svg = batchArt(grow);
  const plain = stepArt('grain', 'prep', { vessel: vesselOf(grow) });
  const more = units.length - shown.length;
  return `<span class="gp-shelf${units.some(unit => unit.own) ? ' has-own' : ''}${wide ? ' is-wide' : ''} sg-tokens" aria-hidden="true">${shown.map(unit => `<span class="gp-unit${unit.state ? ' is-' + unit.state : ''}">${unit.n === 0 ? plain : svg}<b class="gp-tag${unit.own ? ' is-own' : ''}">${escape(unit.own || unit.tag)}</b></span>`).join('')}${more ? `<span class="gp-more">+${more}</span>` : ''}</span>`;
}
// The same containers in words, for a screen reader: "labeled PL1, PL2; PL2 used up".
export function shelfWords(grow) {
  const units = unitsOf(grow), name = unit => unit.own || unit.tag;
  const gone = units.filter(unit => unit.state).map(unit => `${name(unit)} ${unit.state === 'lost' ? 'went bad' : 'used up'}`);
  return `labeled ${units.map(name).join(', ')}${gone.length ? '; ' + gone.join(', ') : ''}`;
}

/* ---------- Bars ---------- */
const pct = n => `${Math.round(n * 10) / 10}%`;
// One bar of a batch's timeline: filled to today, with the window of one thing it expects marked on it, and a dot where
// it was recorded, or where the best guess puts it.
export function bar(line, item) {
  if (!line || !item) return '';
  const width = Math.max(item.right - item.left, 1.6);
  const dot = item.at !== null ? `<i class="gp-bar-dot${item.recorded ? ' is-done' : ''}" style="left:${pct(item.at)}"></i>` : '';
  return `<span class="gp-bar${item.timing === 'late' && !item.recorded ? ' is-late' : ''}" aria-hidden="true"><i class="gp-bar-fill" style="width:${pct(line.now)}"></i><i class="gp-bar-window" style="left:${pct(Math.min(item.left, 98.4))};width:${pct(width)}"></i><i class="gp-bar-now" style="left:${pct(line.now)}"></i>${dot}</span>`;
}
