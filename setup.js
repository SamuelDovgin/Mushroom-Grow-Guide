// My setup: your two cultures, your equipment and room, and the routine you are building toward, read from
// route.js and your own records. Restored on 2 December 2026; the first version described a two-jar blue
// oyster plan, and this one follows the kit-and-clone route.
import { R } from './route.js';
import { loopDates } from './calc.js';
import { backupFrom } from './backup.js';
import { loopText } from './today.js';
import { displayDate, escape, localDate } from './journal.js';
import { planOf } from './planner-model.js';
import { catalog, money } from './cart.js';
import { sectionHeading } from './ui.js';
import { gearChecked } from './my-gear.js';

const vialsLeft = (state, code) => state.bank.filter(entry => entry.type === 'water' && (entry.code || '').toUpperCase() === code)
  .reduce((sum, entry) => sum + Math.max(0, entry.left), 0);

function parentStatus(state) {
  const left = vialsLeft(state, R.parent.code);
  if (left) return `Banked: ${left} vault vials left`;
  const done = planOf(state, localDate()).done ?? {};
  if (done.cleanup) return `Cleaned up ${displayDate(done.cleanup)}; bank it next`;
  if (done.clone) return `Cloned ${displayDate(done.clone)}`;
  if (state.plan?.arrival) return `Arrived ${displayDate(state.plan.arrival)}; fruiting`;
  return `On its way, due ${displayDate(R.parent.arrives)}`;
}

function secondStatus(state) {
  const left = vialsLeft(state, R.second.code);
  return left ? `Banked: ${left} vault vials left` : 'Waiting for a sale';
}

export function setupPage(state) {
  const kit = catalog.get(R.parent.kitId), lionKit = catalog.get(R.second.kitId);
  const blue = catalog.get(R.strain.catalogId), lion = catalog.get(R.second.catalogId);
  const due = state.plan?.arrival ? loopDates(planOf(state, localDate()), backupFrom(state)) : null;
  const active = state.grows.filter(grow => grow.stage !== 'Finished' && grow.stage !== 'Lost').length;
  const cultures = [
    [R.parent.code, R.parent.name, `${escape(kit[1])}, ${money(kit[3])} from ${escape(kit[4])}, bought ${displayDate(R.parent.bought)}`, parentStatus(state), '#plan/clone'],
    [R.second.code, R.second.name, `${escape(lionKit[1])}, ${money(lionKit[3])} listed at ${escape(lionKit[4])}`, secondStatus(state), '#plan/lion']
  ];
  return `<section class="block" id="setup-current">
    ${sectionHeading('setup-have', '01 / WHAT YOU HAVE', 'Your cultures, bench and room', 'Read from the plan’s values and your own records, so it changes as you go.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Your cultures">
      <table class="oyster-table stack-table"><caption>Your two cultures</caption>
        <thead><tr><th scope="col">Code</th><th scope="col">Culture</th><th scope="col">Where it comes from</th><th scope="col">Now</th></tr></thead>
        <tbody>${cultures.map(([code, name, from, now, href]) => `<tr><th scope="row"><code>${code}</code></th><td data-label="Culture"><a href="${href}">${name}</a></td><td data-label="Where it comes from">${from}</td><td data-label="Now">${now}</td></tr>`).join('')}</tbody>
      </table></div>
    <p class="help">Fallbacks if a clone fails: ${escape(blue[1])} (${money(blue[3])}, ${escape(blue[4])}) and ${escape(lion[1].toLowerCase())} (${money(lion[3])}, ${escape(lion[4])}). <a href="#purchase/cultures">Where to buy them</a></p>
    <dl class="metrics setup-metrics">
      <div><dt>Sterilizers</dt><dd>Instant Pot Pro, 8 qt and 6 qt, and a pressure canner</dd></div>
      <div><dt>Pot pressure</dt><dd>${R.pot.psi}</dd></div>
      <div><dt>Room</dt><dd>${R.fruitF.room} °F</dd></div>
      <div><dt>Kit arrived</dt><dd>${state.plan?.arrival ? displayDate(state.plan.arrival) : 'Not entered yet'}</dd></div>
      <div><dt>Batches running</dt><dd>${active}</dd></div>
      <div><dt>Last backup</dt><dd>${state.backupAt ? displayDate(state.backupAt) : 'Never'}</dd></div>
    </dl>
    <p class="callout"><strong>Supply inventory</strong> What you have and what you still need are marked on the shopping list, from your walk through it on ${displayDate(gearChecked)}. <a href="#purchase/mine">What you still need</a> · <a href="#purchase/lists">Your shopping checklist</a></p>
  </section>

  <section class="block" id="setup-target">
    ${sectionHeading('setup-routine', '02 / WHERE IT’S GOING', 'The routine you are building', `Once the first bucket fruits, the route settles into these loops: a new bucket about every ${R.timing.nextBucketWeeks} weeks, fed by a working culture that is renewed from the vault.`)}
    <ul class="hub-grid">${Object.entries(loopText).map(([id, [title, , href, often]]) => `<li><a class="hub-card" href="${href}"><strong>${title}</strong><span>${often}.${due?.[id]?.next ? ` Next: ${displayDate(due[id].next)}.` : ''}</span></a></li>`).join('')}</ul>
    <p class="help">Each one opens the page that explains it. ${due ? 'Your <a href="#today">run sheet</a> has the “Done today” buttons.' : 'Enter the day the kit arrives on the <a href="#today">Today</a> page to see when each one is next due.'}</p>
    <p class="chips"><a class="chip" href="#today">Today</a><a class="chip" href="#bank-log">Bank log</a><a class="chip" href="#grows">Grow planner</a><a class="chip" href="#calculators/stagger">Space out buckets</a></p>
  </section>`;
}
