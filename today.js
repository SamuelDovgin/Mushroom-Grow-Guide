// The dated run sheet: every task on the route, counted from the day the kit arrives.
// Recording a date moves everything that depends on it. Dates and ticks are saved with the journal, and a task the grow
// planner's record shows done is read from there (planOf in planner-model.js).
import { R, potWater, schedule } from './route.js';
import { runSheet, nextTasks, loopDates } from './calc.js';
import { backupFrom } from './backup.js';
import { localDate, displayDate, renderCare, escape } from './journal.js';
import { planOf } from './planner-model.js';
import { sectionHeading, toc, docLayout } from './ui.js';

// [title, what to do, done looks like, if not (link), plan step]
export const taskText = {
  arrive: ['The kit arrives', `Day 1. Cut an X in the bag, lift the flaps, scratch the white surface lightly with a fork, and soak the bag face down for ${R.kit.soakHours} hours. Then back in the box, in indirect light.`, 'The bag soaked and back in its box, out of direct sun.', ['#plan/kit', 'Fruit the kit']],
  box: ['Build the still-air box', 'Drill and snip two 6 in arm holes in your Homz tote, 12 in apart and 5 in up, tape an elastic cuff and a chopstick-weighted flap over each, then wash it and spray the inside with 70% alcohol.', 'A clean, dry box whose flaps drop back over the cuffs.', ['#still-air-box/build', 'Step by step']],
  pot: ['Run the Instant Pot', `Water under the rack: ${potWater}. ${R.pot.setting} for ${R.pot.minutes} minutes, ${R.pot.release}: agar, Jar A and Jar B broth, ${R.bank.vials} vials and foil-wrapped tools, with a control of each.`, 'Plates poured in the box, everything else closed and cooling.', ['#starter-lab/pot', 'Cycle aborted? It does not count; run it again.']],
  controls: ['Check the controls', `Plates and broth have sat ${R.pot.controlDays} days, vials need ${R.pot.vialControlDays}.`, 'Plates bare, broth clear, nothing growing: the bench is ready for clone day.', ['#fix/plate', 'Something grew? Bin that batch and run the pot again.']],
  pins: ['Pins on the kit', `Mist under the flaps twice a day, ${R.kit.sprays} sprays each time. Tiny bumps appear where you scratched, ${R.kit.pinWeek} after soaking.`, 'Pins forming; pick the firmest young cluster to clone in a day or two.', ['#fix/fruiting', 'No pins after two weeks']],
  clone: ['Clone day', `In the still-air box, tear a young, firm mushroom open and put ${R.clone.pieces} pieces of inner tissue on each of ${R.clone.plates} bought plates. Label them ${R.parent.code} · P1 and the date.`, 'White growth starting from the tissue within a few days, with nothing else on the plate.', ['#fix/plate', 'Growth that isn’t white']],
  kitpick: ['Harvest the kit', `Twist clusters off at the base when the caps are ${R.kit.capIn} inches across. Weigh them and log the pick in the grow planner.`, 'The kit’s first crop picked and logged.', ['#fix/fruiting', 'Dry, cracked or leggy mushrooms']],
  kitbonus: ['Try a bonus crop', 'Repeat the kit’s set-up on the other side of the bag: cut, scratch, soak, mist.', 'A second, usually smaller, crop.', ['#plan/kit', 'Fruit the kit']],
  cleanup: ['Clean-up transfer', `Pick the cleanest plate. Move a small wedge from its outer edge to each of ${R.bank.cleanupPlates} fresh plates.`, 'Even white growth on the new plates within a week.', ['#fix/plate', 'Growth that isn’t white']],
  bank: ['Banking session', `When the clean-up plate is about two-thirds covered, cut ${R.bank.vials} vials of ${R.bank.plugs} plugs and ${R.bank.slants} slants in one sitting, and drop one wedge into Jar A. Label and refrigerate.`, `${R.bank.vials} vials and ${R.bank.slants} slants labeled, cold and logged; Jar A started.`, ['#fix/vault', 'Vials and slants']],
  jarb: ['Start Jar B from Jar A', 'Jar A has grown for 1–2 weeks. Move a few mL into the Jar B broth with a sterile syringe.', 'Fluffy white clumps in clear broth within 1–2 weeks.', ['#fix/jars', 'Cloudy or sour broth']],
  prove: ['Prove the vault', 'Put one vial plug and one slant scraping on two fresh plates.', `Both grow normally within ${R.bank.reviveWeeks} weeks.`, ['#fix/vault', 'A vial that won’t revive']],
  grain1: ['The first grain jars', `Cook rye in quart jars in your canner the day before. Once they are cool, wipe each port and inject ${R.syringeDay.grainMl} mL of Jar B, leaving one jar uninoculated as the control.`, 'White spots spreading within a week, and a clean control jar.', ['#fix/grain', 'A jar that stalls or turns green']],
  proved: ['Vault proven', 'Both proof plates grew normally: log “Check passed” in the bank log. The clone plates can go.', 'The bank log shows the check.', ['#fix/vault', 'One failed: test another. Both failed: re-bank from a clean-up plate.']],
  pack1: ['Pack bucket 1', 'Use fully colonized pearl oyster grain and the <a href="#bucket-plan/recipe">current bucket recipe</a>. Hold the pellets hot the night before, in a pot or the undrilled bucket, then pack the bucket once the mix has cooled.', `Bucket packed, lid on, loose bag over it, on a tray at ${R.bucketPlan.colonizeF} °F.`, ['#fix/grain', 'Grain not white yet?']],
  pins1: ['Pins in bucket 1', `Tiny mushrooms at the holes once it has colonized, usually ${R.bucketPlan.colonizeWeeks} weeks after packing. Open the bag for more air, fruit it at ${R.bucketPlan.fruitF} °F, and mist the bag walls, not the mushrooms.`, 'Pins in several holes.', ['#fix/colonizing', 'No pins on schedule']],
  pick1: ['First bucket harvest', 'Cut clusters at the bucket wall as the cap edges start to flatten. Weigh and log them.', 'The first pick logged in the grow planner.', ['#fix/fruiting', 'Long stems, dry caps, green spots']],
  grain2: ['The second grain jars, from Jar B', `Cook another load the day before. Once they are cool, wipe each port and inject ${R.syringeDay.grainMl} mL of Jar B, with one control jar.`, 'White spots spreading within a week, and a clean control jar.', ['#fix/grain', 'A jar that stalls or turns green']],
  pack2: ['Pack bucket 2', 'Same as bucket 1, with the second grain jars.', 'Bucket 2 packed as bucket 1 winds down.', ['#fix/grain', 'Grain problems']]
};
// The jobs that repeat: [title, what to do, where the plan explains it, how often].
export const loopText = {
  grain: ['Next grain jars', `About every ${R.timing.nextBucketWeeks} weeks: a fresh load of grain jars from Jar B, so a new bucket is ready as the last one winds down.`, '#plan/next', `About every ${R.timing.nextBucketWeeks} weeks`],
  jarb: ['Refresh Jar B', `Every ${R.working.jarBMonths} months: a few mL of Jar A into fresh broth.`, '#plan/working', `Every ${R.working.jarBMonths} months`],
  restart: ['Restart Jar A from the vault', `Every ${R.working.jarAMonths} months: one vault vial, then a plate, then a new Jar A. Plate the vial from the grow planner’s vault, which marks it used in the bank log.`, '#plan/restart', `Every ${R.working.jarAMonths} months`],
  slants: ['Yearly check and fresh slants', `Open one extra vial to check it, and make ${R.bank.slants} fresh backup slants.`, '#plan/year', 'Once a year'],
  rebank: ['Re-bank', `Every ${R.bank.renewYears} years: revive a vial, clean it up on a plate, and cut a new vault.`, '#plan/year', `Every ${R.bank.renewYears} years`],
  backup: ['Export a backup file', 'A copy of everything you record here, which brings it all back if this browser loses it.', '#records/backup', `${R.backupDays} days after the last one, if anything has changed`]
};

// The planner's lane each task is recorded in, and each job that repeats.
const taskLane = {
  arrive: 'fruiting', pot: 'broth', pins: 'fruiting', clone: 'dishes', kitpick: 'fruiting', kitbonus: 'fruiting', cleanup: 'dishes', bank: 'vault', jarb: 'broth', prove: 'vault',
  grain1: 'grain', proved: 'vault', pack1: 'blocks', pins1: 'blocks', pick1: 'fruiting', grain2: 'grain', pack2: 'blocks'
};
const loopLane = { grain: 'grain', jarb: 'broth', restart: 'vault', slants: 'vault', rebank: 'vault' };
const laneLink = lane => lane ? ` · <a href="#grows/lane-${lane}">Record it in the planner</a>` : '';

const statusLabel = { late: 'Overdue', today: 'Today', soon: 'This week', later: 'Coming up', done: 'Done', optional: 'Optional', skipped: 'Skipped' };

function row(item, plan) {
  const today = localDate();
  if (item.kind === 'loop') {
    const [title, what, href] = loopText[item.id];
    return `<li class="run-row is-${item.status}" id="today-${item.id}-loop">
      <div class="run-date"><b>${displayDate(item.date)}</b><span class="status-pill ${item.status === 'late' ? 'late' : item.status === 'today' || item.status === 'soon' ? 'due' : ''}">${statusLabel[item.status]}</span></div>
      <div class="run-body"><h3>${title} <small>repeats</small></h3><p>${what}</p>
        <p class="run-links"><a href="${href}">${item.id === 'backup' ? 'Where to keep it' : 'In the plan'}</a>${laneLink(loopLane[item.id])}${item.count ? ` · done ${item.count} ${item.count === 1 ? 'time' : 'times'}` : ''}</p></div>
      <div class="run-action">${item.id === 'backup' ? '<button class="small-button" type="button" data-backup-save>Export now</button>' : `<button class="small-button" type="button" data-loop-done="${item.id}">Done today</button>`}</div>
    </li>`;
  }
  const [title, what, done, [fixHref, fixText]] = taskText[item.id];
  const recorded = plan.done?.[item.id] ?? '';
  return `<li class="run-row is-${item.status}" id="today-${item.id}">
    <div class="run-date"><b>${displayDate(item.date)}</b><span class="status-pill ${item.status === 'late' ? 'late' : item.status === 'today' || item.status === 'soon' ? 'due' : item.status === 'done' ? 'ok' : ''}">${statusLabel[item.status]}</span>${!item.done && item.estimate ? '<small>estimate</small>' : ''}</div>
    <div class="run-body"><h3>${title}${item.optional && !item.done && !item.skipped ? ' <small>optional</small>' : ''}</h3><p>${what}</p>
      <p class="run-done"><strong>Done looks like:</strong> ${done}</p>
      <p class="run-links"><a href="#plan/${item.step}">In the plan</a>${item.card ? ` · <a href="#cards/${item.card}">Bench card</a>` : ''}${item.done || item.skipped ? '' : laneLink(taskLane[item.id])} · <a href="${fixHref}">${fixText}</a></p></div>
    <div class="run-action">${item.done && plan.board?.[item.id] ? `<a class="small-button" href="${escape(plan.board[item.id])}" aria-label="${escape(title)}, in the grow planner">In the planner</a>` : item.done
      ? `<label class="run-edit">Done on <input type="date" value="${recorded}" max="${today}" data-plan-date="${item.id}"></label><button class="small-button" type="button" data-plan-undo="${item.id}">Not done</button>`
      : item.skipped ? `<button class="small-button" type="button" data-plan-undo="${item.id}">Undo skip</button>`
      : `<button class="small-button" type="button" data-plan-done="${item.id}">Done today</button>${item.optional ? `<button class="small-button" type="button" data-plan-skip="${item.id}">Skip</button>` : ''}<label class="run-edit">or on <input type="date" max="${today}" data-plan-date="${item.id}" aria-label="Date ${escape(title)} was done"></label>`}</div>
  </li>`;
}

export function runSheetList(state) {
  const plan = planOf(state, localDate());
  const items = runSheet(plan, localDate(), backupFrom(state));
  const open = items.filter(item => !item.done && !item.skipped);
  const done = items.filter(item => item.done || item.skipped);
  return `<ol class="run-list">${open.map(item => row(item, plan)).join('')}</ol>
    ${done.length ? `<details class="run-done-list"><summary>Done (${done.length})</summary><ol class="run-list">${done.map(item => row(item, plan)).join('')}</ol></details>` : ''}`;
}

export function todayPage(state) {
  const plan = planOf(state, localDate());
  const sections = [['sheet', 'Run sheet'], ['care', 'Daily care'], ['start', 'The clock']];
  const startForm = `<form class="run-start" data-plan-form>
      <label>The day the kit arrived (or will) <input type="date" name="arrival" required value="${plan.arrival || R.parent.arrives}"></label>
      <div class="form-actions"><button class="button" type="submit">${plan.arrival ? 'Move the start date' : 'Start the clock'}</button></div>
    </form>`;
  if (!plan.arrival) {
    return `<section class="panel run-intro"><h2>Start the clock</h2>
      <p>Enter the day your ${R.parent.name.toLowerCase()} kit arrives. The run sheet then dates every task: fruiting the kit, clone day, the vault, the first bucket and the first vault check, and keeps the repeating jobs on schedule after that.</p>
      ${startForm}
      <p class="help">Day 1 is the kit’s arrival. The kit fruits in ${R.timing.kitHarvest} while the bench gets ready, clone day is about day 10, and your own first bucket fruits about ${R.timing.bucketHarvest} in. <a href="#plan/order">Before then: the first order</a>.</p></section>
      <section class="lab-section">${sectionHeading('today-care', '', 'Daily care', 'Daily jobs for each batch in the <a href="#grows">grow planner</a> that has one, and anything expected now.')}${renderCare(state)}</section>`;
  }
  const upcoming = nextTasks(plan, localDate());
  return docLayout(toc('today', 'Today sections', sections), `
    <section class="lab-section">
      ${sectionHeading('today-sheet', '01 / RUN SHEET', 'Every dated task', `Counted from ${displayDate(plan.arrival)}. What you record in the grow planner is done here too, and everything after it moves to match.`)}
      ${upcoming.length ? `<p class="run-next"><strong>Next:</strong> ${upcoming.map(item => `${item.kind === 'loop' ? loopText[item.id][0] : taskText[item.id][0]} (${displayDate(item.date)})`).join(' · ')}</p>` : ''}
      ${runSheetList(state)}
    </section>
    <section class="lab-section">
      ${sectionHeading('today-care', '02 / CARE', 'Daily care', 'Daily jobs for each batch in the <a href="#grows">grow planner</a> that has one, and anything expected now.')}
      ${renderCare(state)}
    </section>
    <section class="lab-section">
      ${sectionHeading('today-start', '03 / THE CLOCK', 'Change the start date', 'Only needed if the arrival date was wrong. Recorded dates stay as they are.')}
      ${startForm}
    </section>`);
}

export function homeTasks(state) {
  if (!state.plan.arrival) return '';
  return nextTasks(planOf(state, localDate()), localDate()).map(item => {
    const title = item.kind === 'loop' ? loopText[item.id][0] : taskText[item.id][0];
    const href = item.kind === 'loop' ? loopText[item.id][2] : `#today/${item.id}`;
    return `<li class="is-${item.status}"><a href="${href}"><b>${displayDate(item.date)}</b><span>${title}</span></a></li>`;
  }).join('');
}

export function applyPlanAction(state, { done, undo, skip, date, loop, arrival, stop }) {
  const plan = state.plan;
  const today = localDate();
  if (arrival) {
    plan.arrival = arrival;
    plan.done.arrive = arrival <= today ? arrival : '';
    if (!plan.done.arrive) delete plan.done.arrive;
    return 'Start date saved.';
  }
  // The kit that started the clock was taken off the planner's board again.
  if (stop) {
    plan.arrival = '';
    delete plan.done.arrive;
    return 'Clock stopped.';
  }
  if (done) { plan.done[done] = today; delete plan.skipped[done]; return `${taskText[done][0]}: done today.`; }
  if (undo) {
    const wasSkipped = plan.skipped[undo] && !plan.done[undo];
    delete plan.done[undo];
    delete plan.skipped[undo];
    return `${taskText[undo][0]}: ${wasSkipped ? 'no longer skipped' : 'marked not done'}.`;
  }
  // Only an optional task can be skipped.
  if (skip) {
    if (!schedule.find(task => task.id === skip)?.optional) return '';
    plan.skipped[skip] = today;
    return `${taskText[skip][0]}: skipped.`;
  }
  if (date) {
    const [id, value] = date;
    if (!value) return '';
    if (value > today) return 'A done date can’t be in the future.';
    plan.done[id] = value;
    delete plan.skipped[id];
    return `${taskText[id][0]}: recorded ${displayDate(value)}. Later tasks moved to match.`;
  }
  if (loop) {
    plan.loops[loop] ??= [];
    plan.loops[loop].push(today);
    return `${loopText[loop][0]}: done today. Next one scheduled.`;
  }
  return '';
}

export { loopDates };
