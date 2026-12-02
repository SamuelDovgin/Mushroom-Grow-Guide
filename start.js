// Start here: the kit that starts the route, a first-kit checklist, the first weeks on one clock,
// and the first-kit learning cards. Restored on 2 December 2026 from the guide's first version, rewritten
// for the kit-and-clone start. Day numbers and dates come from route.js through calc.js.
import { R } from './route.js';
import { planDates, dayNumber } from './calc.js';
import { displayDate, escape } from './journal.js';
import { catalog, money } from './cart.js';
import { sectionHeading, sourcesLine } from './ui.js';

// Saved by index in state.shopping, like the first version's checklist.
export const startChecklist = [
  'A washable spot in indirect light, away from heating vents and direct sun',
  'A clean spray bottle, in case the kit’s mister gives out',
  'A tray and a kitchen scale, so every harvest gets weighed',
  'The booklet read before the soak, and the day the kit arrives entered on the Today page',
  'The bench supplies ordered, to arrive before clone day',
  'A young, firm mushroom chosen to clone before you pick the rest'
];

// [schedule task, what happens, the detail]
const firstWeeks = () => [
  ['arrive', 'Soak it, then start misting', `Soak the kit ${R.kit.soakHours} hours as its booklet says, set it in indirect light, and mist it ${R.kit.sprays} sprays twice a day. Build the still-air box the same day.`],
  ['pins', 'Pins', `Tiny mushrooms show ${R.kit.pinWeek} after the soak. Keep misting; they grow fast, and clone day comes while they are young and firm.`],
  ['clone', 'Clone day', `Tear a young, firm mushroom open in the still-air box and put ${R.clone.pieces} pieces of its inside on each of ${R.clone.plates} bought plates.`],
  ['kitpick', 'Pick the rest', `Twist the cluster off at ${R.kit.capIn}-inch caps, before the edges flatten and drop spores. Weigh it and log it in My grows.`],
  ['kitbonus', 'The bonus crop', 'Rest the kit, then grow a second crop the way the booklet describes. The clone plates are growing in the meantime.']
];

function whenCell(id, dates) {
  const day = `Day ${dayNumber(id)}`;
  return dates?.[id]?.date ? `${day} · ${displayDate(dates[id].date)}` : day;
}

export function startPage(state, kitCards) {
  const kit = catalog.get(R.parent.kitId), lionKit = catalog.get(R.second.kitId);
  const dates = state.plan?.arrival ? planDates(state.plan) : null;
  const checked = startChecklist.filter((_, i) => state.shopping?.[i]).length;
  return `<section class="panel start-intro">
    <p class="eyebrow">YOUR START</p>
    <h2>A ${escape(R.parent.name.toLowerCase())} kit, arriving ${displayDate(R.parent.arrives)}</h2>
    <p>Your ${escape(kit[1])} (${money(kit[3])}) starts the whole route. Fruit it to learn how mushrooms grow, clone a young mushroom from it onto agar, and that clone becomes the culture you grow from for years. ${R.second.name} comes the same way, from a ${escape(lionKit[1].toLowerCase())} bought on sale.</p>
    <p class="chips"><a class="chip" href="#plan/kit">Fruit the kit</a><a class="chip" href="#plan/clone">Clone day</a><a class="chip" href="#today">Your run sheet</a><a class="chip" href="#plan">The whole plan</a></p>
  </section>

  <div class="two start-two">
    <section class="panel" id="start-checklist">
      <h2>First-kit checklist</h2>
      <p class="help" id="start-check-count">${checked} of ${startChecklist.length} ready</p>
      <div class="stack">${startChecklist.map((item, i) => `<label class="inline"><input type="checkbox" data-shop="${i}" ${state.shopping?.[i] ? 'checked' : ''}> ${item}</label>`).join('')}</div>
    </section>
    <section class="panel" id="start-weeks">
      <h2>From the box to clone day</h2>
      ${dates ? '' : '<p class="help">Enter the day the kit arrives on the <a href="#today">Today</a> page and these get dates.</p>'}
      <ol class="steps start-steps">${firstWeeks().map(([id, title, text]) => `<li><span class="when">${whenCell(id, dates)}</span><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>
      ${sourcesLine('roots', 'labskills')}
    </section>
  </div>

  <section class="block" id="start-cards">
    ${sectionHeading('start-learn', 'YOUR FIRST KIT', 'Questions every first grow raises', 'Short cards to open in any order. They are also on the Learning cards page.')}
    <div class="lab-card-grid">${kitCards}</div>
  </section>

  <section class="block" id="start-next">
    <h2>Then</h2>
    <ul class="hub-grid">
      <li><a class="hub-card" href="#finder"><strong>Find your method</strong><span>Three questions, one suggestion for where to go after a kit.</span></a></li>
      <li><a class="hub-card" href="#lab"><strong>Cultivation Lab</strong><span>Every bench session in order, from the pot run to packing a bucket.</span></a></li>
      <li><a class="hub-card" href="#mushroom-tiers/guide"><strong>Six common mushrooms</strong><span>The common culinary mushrooms in one short list, each linked to its profile.</span></a></li>
      <li><a class="hub-card" href="#purchase"><strong>Shopping list</strong><span>The bench order, priced, with both kits and the fallback cultures.</span></a></li>
    </ul>
  </section>`;
}
