// Start here: the kit that starts the route, a first-kit checklist, the first weeks on one clock,
// and the first-kit learning cards. Restored on 2 December 2026 from the guide's first version, rewritten
// for the kit-and-clone start. Day numbers and dates come from route.js through calc.js.
import { R } from './route.js';
import { planDates, dayNumber } from './calc.js';
import { displayDate, escape, localDate } from './journal.js';
import { planOf } from './planner-model.js';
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

// The timeline orients a new grower. The linked plan cards carry the instructions.
const firstWeeks = [
  ['arrive', 'Set up the kit', '#plan/kit', 'Follow the kit booklet. If you’re cloning later, set up the bench while the kit grows.'],
  ['pins', 'Watch for pins', '#plan/kit', 'Pins are the first tiny mushrooms. Keep misting and watch how quickly they grow.'],
  ['clone', 'Clone a young mushroom', '#plan/clone', 'If you’re saving a culture, choose a young, firm mushroom before picking the rest.'],
  ['kitpick', 'Pick the rest', '#after-harvest/pick', 'Weigh what you pick and log it in the grow planner.'],
  ['kitbonus', 'Grow a bonus crop', '#plan/kit', 'Use the booklet to start a second crop while the clone plates grow.']
];

function whenCell(id, dates) {
  const day = `Day ${dayNumber(id)}`;
  return dates?.[id]?.date ? `${day} · ${displayDate(dates[id].date)}` : day;
}

function checklistGroup(title, items, offset, checkedItems) {
  const checked = items.filter((_, i) => checkedItems[i + offset]).length;
  return `<div class="start-check-group" data-checklist>
    <h3>${title}</h3><p class="help" data-check-count>${checked} of ${items.length} ready</p>
    <div class="stack">${items.map((item, i) => {
      const id = i + offset;
      return `<label class="inline"><input type="checkbox" data-shop="${id}" ${checkedItems[id] ? 'checked' : ''}> ${item}</label>`;
    }).join('')}</div>
  </div>`;
}

export function startPage(state, kitCards) {
  const kit = catalog.get(R.parent.kitId), lionKit = catalog.get(R.second.kitId);
  const dates = state.plan?.arrival ? planDates(planOf(state, localDate())) : null;
  const checkedItems = state.shopping ?? {};
  const kitChecks = 4;
  return `<section class="panel start-intro">
    <p class="eyebrow">YOUR START</p>
    <h2>A ${escape(R.parent.name.toLowerCase())} kit, arriving ${displayDate(R.parent.arrives)}</h2>
    <p>Your ${escape(kit[1])} (${money(kit[3])}) starts the whole route. Fruit it to learn how mushrooms grow, clone a young mushroom from it onto agar, and that clone becomes the culture you grow from for years. ${R.second.name} comes the same way, from a ${escape(lionKit[1].toLowerCase())} bought on sale.</p>
    <p class="chips"><a class="chip" href="#today">${dates ? 'Your run sheet' : 'Set your start date'}</a><a class="chip" href="#purchase">Shopping list</a><a class="chip" href="#plan">The whole plan</a></p>
  </section>

  <div class="two start-two">
    <section class="panel" id="start-checklist">
      <h2>First-kit checklist</h2>
      ${checklistGroup('Ready the kit', startChecklist.slice(0, kitChecks), 0, checkedItems)}
      ${checklistGroup('If you’ll clone from the kit', startChecklist.slice(kitChecks), kitChecks, checkedItems)}
    </section>
    <section class="panel" id="start-weeks">
      <h2>From the box to clone day</h2>
      ${dates ? '' : '<p class="help">Enter the day the kit arrives on the <a href="#today">Today</a> page and these get dates.</p>'}
      <ol class="steps start-steps">${firstWeeks.map(([id, title, href, text]) => `<li><span class="when">${whenCell(id, dates)}</span><h3><a href="${href}">${title}</a></h3><p>${text}</p></li>`).join('')}</ol>
      ${sourcesLine('roots', 'labskills')}
    </section>
  </div>

  <section class="block" id="start-cards">
    ${sectionHeading('start-learn', 'YOUR FIRST KIT', 'Questions every first grow raises', 'Short cards to open in any order. They are also on the Learning cards page.')}
    <div class="lab-card-grid">${kitCards}</div>
  </section>

  <section class="block" id="start-next">
    <h2>Choose what to do next</h2>
    <ul class="hub-grid">
      <li><a class="hub-card" href="#finder"><strong>Find your method</strong><span>Three questions, one suggestion for where to go after a kit.</span></a></li>
      <li><a class="hub-card" href="#lab"><strong>Cultivation Lab</strong><span>Every bench session in order, from the pot run to packing a bucket.</span></a></li>
      <li><a class="hub-card" href="#mushroom-tiers/guide"><strong>Six common mushrooms</strong><span>The common culinary mushrooms in one short list, each linked to its profile.</span></a></li>
    </ul>
  </section>`;
}
