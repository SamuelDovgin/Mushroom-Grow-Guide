// The home page: where you are on the route, what is next, your numbers, and the way in.
import { R } from './route.js';
import { stages, currentStage, harvestTotals } from './calc.js';
import { localDate, displayDate, grams } from './journal.js';
import { homeTasks, taskText } from './today.js';
import { backupNotice } from './records.js';
import { nextBankCheck } from './bank-log.js';
import { orderTotal, money } from './cart.js';
import { link } from './tools.js';

const stageNext = {
  order: ['Place the first order', '#plan/order', `One order covers the bench, the vault and the first bucket: ${money(orderTotal(['now']).cents)} before shipping. Then enter the day the syringe arrives and the run sheet dates everything.`],
  bench: ['Set up the bench', '#plan/bench', 'Build the still-air box, run the Instant Pot once, and let the controls sit before syringe day.'],
  bank: ['Bank the strain', '#plan/bank', 'Clean the culture up on a fresh plate, then cut the vault in one sitting while the culture is young.'],
  grain: ['Grow the first grain bag', '#plan/grain', `Keep the grain bag at ${R.grain.colonizeF} °F until it is fully white, then pack the bucket.`],
  bucket: ['Fruit, pick and keep it rolling', '#plan/harvest', 'Mist under the bag, pick as the caps flatten, and start the next grain bag from Jar B.']
};

function numbers(state) {
  const buckets = state.grows.filter(grow => grow.method === 'Oyster bucket');
  const running = buckets.filter(grow => grow.stage !== 'Finished' && grow.stage !== 'Lost').length;
  const harvests = state.grows.flatMap(grow => grow.harvests.map(flush => [flush.date, flush.weight]));
  const last = harvests.sort((a, b) => b[0].localeCompare(a[0]))[0];
  const picked = buckets.filter(grow => grow.harvests.length);
  const perBucket = picked.length ? harvestTotals(picked).grams / picked.length : null;
  const vials = state.bank.filter(entry => entry.type === 'water').reduce((sum, entry) => sum + Math.max(0, entry.left), 0);
  const check = nextBankCheck(state);
  return [
    ['Buckets running', running],
    ['Last harvest', last ? `${grams(last[1])}, ${displayDate(last[0])}` : '—'],
    ['Harvest per bucket', perBucket ? grams(Math.round(perBucket)) : '—'],
    ['Vault vials left', state.bank.length ? `${vials} of ${R.bank.vials}` : '—'],
    ['Next vault check', check ? displayDate(check) : '—'],
    ['Last backup', state.backupAt ? displayDate(state.backupAt) : 'Never']
  ];
}

export function homePage(state) {
  const stage = currentStage(state.plan);
  const index = stages.findIndex(([id]) => id === stage);
  const [nextTitle, nextHref, nextText] = stageNext[stage];
  const tasks = homeTasks(state);
  const backup = backupNotice(state);
  const first = state.plan.arrival ? null : 'order';
  return `<section class="home-now" aria-labelledby="now-title">
    <div class="shell home-now-inner">
      <div class="home-now-copy">
        <p class="eyebrow">${R.strain.name.toUpperCase()} · ONE CULTURE, KEPT FOR YEARS</p>
        <h1 id="now-title" tabindex="-1">Next: ${nextTitle.toLowerCase()}</h1>
        <ol class="route-strip" aria-label="Where you are on the route">${stages.map(([id, label], i) => `<li class="${i < index ? 'is-done' : i === index ? 'is-now' : ''}"${i === index ? ' aria-current="step"' : ''}><span>${i + 1}</span>${label}</li>`).join('')}</ol>
        <p class="lede">${nextText}</p>
        <dl class="home-facts"><div><dt>First order</dt><dd>${money(orderTotal(['now']).cents)}</dd></div><div><dt>First harvest</dt><dd>About ${R.timing.harvestFromArrival} after the syringe arrives</dd></div><div><dt>Daily care</dt><dd>Mist under the bag ${R.bucket.mist} once pins show</dd></div></dl>
        <div class="actions"><a class="button light" href="${nextHref}">Open this step in the plan</a><a class="button ghost" href="${first ? '#today' : '#today'}">${first ? 'Start the clock' : 'Today’s tasks'}</a></div>
      </div>
      <figure class="home-photo"><img src="./assets/oyster.jpg" alt="Overlapping fan-shaped oyster mushroom caps"><figcaption><i>Pleurotus ostreatus</i> · ${link('photo')}</figcaption></figure>
    </div>
  </section>
  <div class="shell home-body">
    <section class="home-block" aria-labelledby="week-title">
      <div class="section-head"><div><p class="eyebrow">THIS WEEK</p><h2 id="week-title">The next three tasks</h2></div><a class="text-link" href="#today">Full run sheet</a></div>
      ${tasks ? `<ul class="home-tasks">${tasks}</ul>` : `<p class="home-empty">Enter the day the syringe arrives on the <a href="#today">Today</a> page. Every task through the first harvest gets a date, and recording a real date moves everything after it.</p>`}
    </section>
    <section class="home-block" aria-labelledby="numbers-title">
      <div class="section-head"><div><p class="eyebrow">YOUR NUMBERS</p><h2 id="numbers-title">From your records</h2></div><a class="text-link" href="#records">Records</a></div>
      <dl class="metrics home-numbers">${numbers(state).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${backup ? `<p class="callout warn">${backup} <a href="#records/backup">Save a backup file</a></p>` : ''}
    </section>
    <section class="home-block" aria-labelledby="decided-title">
      <div class="section-head"><div><p class="eyebrow">DECIDED</p><h2 id="decided-title">Your two decisions</h2></div><a class="text-link" href="#decision-log">Decision log</a></div>
      <ul class="home-decisions">
        <li><strong>Strain:</strong> ${R.strain.name} (${R.strain.code}) from ${R.strain.seller}, bought once as a liquid culture syringe. <a href="#grow-methods/strain">Why</a></li>
        <li><strong>Fruiting:</strong> a drilled ${R.bucket.gallons}-gallon bucket of plain hardwood pellets under a loose clear bag. <a href="#grow-methods/fruiting">Why</a></li>
      </ul>
    </section>
    <section class="home-fix" aria-labelledby="fix-title">
      <div><h2 id="fix-title">Something looks wrong?</h2><p>Green on a plate, cloudy broth, a stalled grain bag, no pins: what you see, the likely cause and what to do.</p></div>
      <a class="button" href="#fix">Fix a problem</a>
    </section>
    <section class="home-block" aria-labelledby="reference-title">
      <div class="section-head"><div><p class="eyebrow">REFERENCE</p><h2 id="reference-title">When you want to know why</h2></div><a class="text-link" href="#reference">All reference pages</a></div>
      <ul class="home-reference">
        <li><a href="#grow-methods"><strong>Why this route</strong><span>Kits, bags, buckets and tubs compared with the research.</span></a></li>
        <li><a href="#starter-lab"><strong>Bench and methods</strong><span>The box, the pot cycle, agar, broth and vials in detail.</span></a></li>
        <li><a href="#mushroom-tiers"><strong>Choose a species</strong><span>41 mushrooms compared, and a second culture for summer.</span></a></li>
        <li><a href="#resources"><strong>Sources and evidence</strong><span>Every source, grouped by step and kind.</span></a></li>
      </ul>
    </section>
  </div>`;
}

export { taskText };
