// The home page: topic cards to learn from and explore in any order, plus where you are on the
// route and what your records say.
import { R, fixStages } from './route.js';
import { stages, currentStage, harvestTotals } from './calc.js';
import { displayDate, grams } from './journal.js';
import { homeTasks, taskText } from './today.js';
import { backupNotice } from './records.js';
import { nextBankCheck } from './bank-log.js';
import { orderTotal, money, catalog } from './cart.js';
import { link } from './tools.js';
import { icons } from './plan-art.js';
import { modules } from './content.js';
import { cardIds } from './pages.js';

const stageNext = {
  kit: ['Fruit the kit', '#plan/kit'],
  bench: ['Set up the bench', '#plan/bench'],
  clone: ['Clone a young mushroom', '#plan/clone'],
  bank: ['Bank the clone', '#plan/bank'],
  grain: ['Grow the first grain bag', '#plan/grain'],
  bucket: ['Fruit, pick and keep it rolling', '#plan/harvest']
};

// [icon, title, what it is, main link, [label, href] links]
// Eight cards in the menu's order: Start, Learn, Lab, Grow, Records.
const topics = () => [
  ['mushrooms', 'Start here', `Your ${R.parent.name.toLowerCase()} kit arrives ${displayDate(R.parent.arrives)}. A checklist, the first weeks on one clock, and the questions every first grow raises.`, ['#start', 'Start here'],
    [['First-kit checklist', '#start/checklist'], ['From the box to clone day', '#start/weeks'], ['Fruit the kit', '#plan/kit'], ['Find your method', '#finder'], ['Kits compared', '#kits/compare']]],
  ['wedge', 'The plan', 'Your route from one kit to a vault in the fridge and rolling buckets, as cards you can open in any order.', ['#plan', 'Open the plan'],
    [['Eight rules before you start', '#plan/rules'], ['Clone day', '#plan/clone'], ['Fill the vault', '#plan/bank'], ['Fruit and pick', '#plan/harvest'], [`${R.second.name}, the second culture`, '#plan/lion'], ['The shopping list', '#purchase']]],
  ['slant', 'Learn the basics', `${cardIds.length} short cards, from your first kit to why cultures wear out. Open any card, mark it read, come back later.`, ['#learn', 'All learning cards'],
    modules.map(([id, title]) => [title, `#learn/${id}`])],
  ['grain', 'Species and more', `41 mushrooms compared, your second culture (${R.second.name.toLowerCase()}), why this route, and every source behind the guide.`, ['#mushroom-tiers', 'Choose a species'],
    [[`${R.second.name}, your second culture`, '#mushroom-tiers/lions-mane'], ['Six common mushrooms', '#mushroom-tiers/guide'], ['A strain for summer', '#mushroom-tiers/summer'], ['Why this route', '#grow-methods'], ['After the harvest', '#after-harvest'], ['Sources and evidence', '#resources']]],
  ['box', 'The lab', 'Every sitting at the bench in order, from the pot run to packing a bucket, and how each method works.', ['#lab', 'Cultivation Lab'],
    [['Your lab sessions', '#lab/order'], ['Clone day card', '#cards/clone'], ['Build a still-air box', '#starter-lab/box'], ['The Instant Pot cycle', '#starter-lab/pot'], ['Where agar is needed', '#starter-lab/agar-plan'], ['Recipes', '#recipes']]],
  ['vault', 'Culture bank', 'Why a vault of identical copies keeps a strain productive for years, and every way growers store one.', ['#culture-bank', 'How a culture bank works'],
    [['How a bank works', '#culture-bank/system'], ['Storage methods compared', '#culture-bank/methods'], ['Labels that last', '#culture-bank/labels'], ['Your bank log', '#bank-log']]],
  ['bucket', 'Grow and fix', 'What to do today, how to pack and fruit the bucket, and what went wrong when something does.', ['#today', 'Today’s run sheet'],
    [['Pack the bucket', '#plan/bucket'], ['Fix a problem', '#fix'], ...fixStages.filter(([id]) => ['plate', 'fruiting'].includes(id)).map(([id, title]) => [`Fix: ${title.toLowerCase()}`, `#fix/${id}`]), ['My setup', '#setup'], ['Size a bucket', '#calculators/bucket']]],
  ['jar', 'Your records', 'Every batch traced to its culture, the bank log, trials, the decisions behind the plan and a backup file.', ['#records', 'Records'],
    [['My grows', '#grows'], ['Bank log', '#bank-log'], ['Trials', '#trials'], ['Decision log', '#decision-log'], ['Save a backup file', '#records/backup']]]
];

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

function topicCard([icon, title, text, [href, label], links]) {
  return `<article class="topic-card">
    <div class="topic-head">${icons[icon]}<h3><a href="${href}">${title}</a></h3></div>
    <p>${text}</p>
    <ul class="topic-links">${links.map(([name, to]) => `<li><a href="${to}">${name}</a></li>`).join('')}</ul>
    <a class="topic-more" href="${href}">${label}</a>
  </article>`;
}

export function homePage(state) {
  const stage = currentStage(state.plan);
  const index = stages.findIndex(([id]) => id === stage);
  const [nextTitle, nextHref] = stageNext[stage];
  const tasks = homeTasks(state);
  const backup = backupNotice(state);
  const read = cardIds.filter(id => state.read[id]).length;
  return `<section class="home-now" aria-labelledby="now-title">
    <div class="shell home-now-inner">
      <div class="home-now-copy">
        <p class="eyebrow">THE MUSHROOM LAB · ${R.parent.name.toUpperCase()} · ${R.second.name.toUpperCase()}</p>
        <h1 id="now-title" tabindex="-1">Fruit a kit, clone it, and grow from it for years.</h1>
        <p class="lede">Short cards to learn from, a plan to follow when you’re ready, and records that keep your culture going. Start anywhere.</p>
        <div class="actions"><a class="button light" href="#start">Start with your kit</a><a class="button ghost" href="#plan">Open the plan</a><a class="button ghost" href="#learn">Learning cards</a></div>
        <dl class="home-facts"><div><dt>First order</dt><dd>${money(orderTotal(['now']).cents)}</dd></div><div><dt>First harvest</dt><dd>From the kit, ${R.timing.kitHarvest} after it arrives</dd></div><div><dt>First bucket</dt><dd>About ${R.timing.bucketHarvest} after the kit arrives</dd></div><div><dt>Daily care</dt><dd>Mist under the bag ${R.bucket.mist} once pins show</dd></div></dl>
      </div>
      <figure class="home-photo"><img src="./assets/oyster.jpg" alt="Overlapping fan-shaped oyster mushroom caps"><figcaption><i>Pleurotus ostreatus</i> · ${link('photo')}</figcaption></figure>
    </div>
  </section>
  <div class="shell home-body">
    <section class="home-block" aria-labelledby="explore-title">
      <div class="section-head"><div><p class="eyebrow">EXPLORE</p><h2 id="explore-title">Pick a topic</h2></div><a class="text-link" href="#learn">${read} of ${cardIds.length} learning cards read</a></div>
      <div class="topic-grid sg-tokens">${topics().map(topicCard).join('')}</div>
    </section>
    <section class="home-block home-cards" aria-label="Where you are and your numbers">
      <article class="topic-card home-where">
        <p class="eyebrow">WHERE YOU ARE</p>
        <h3>Next: ${nextTitle.toLowerCase()}</h3>
        <ol class="route-strip" aria-label="Where you are on the route">${stages.map(([id, label], i) => `<li class="${i < index ? 'is-done' : i === index ? 'is-now' : ''}"${i === index ? ' aria-current="step"' : ''}><span>${i + 1}</span>${label}</li>`).join('')}</ol>
        ${tasks ? `<ul class="home-tasks">${tasks}</ul>` : `<p class="help">Enter the day the kit arrives on the <a href="#today">Today</a> page and every task gets a date.</p>`}
        <p class="home-where-links"><a href="${nextHref}">This step in the plan</a> · <a href="#today">Full run sheet</a></p>
      </article>
      <article class="topic-card home-numbers-card">
        <p class="eyebrow">YOUR NUMBERS</p>
        <h3>From your records</h3>
        <dl class="metrics home-numbers">${numbers(state).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
        ${backup ? `<p class="callout warn">${backup} <a href="#records/backup">Save a backup file</a></p>` : ''}
      </article>
    </section>
    <section class="home-block home-decided" aria-labelledby="decided-title">
      <div class="section-head"><div><p class="eyebrow">DECIDED</p><h2 id="decided-title">Your three decisions</h2></div><a class="text-link" href="#decision-log">Decision log</a></div>
      <ul class="home-decisions">
        <li><strong>Strain:</strong> ${R.parent.name.toLowerCase()}, cloned from a young mushroom off your ${R.parent.kitName}. ${R.strain.name} from ${R.strain.seller} is the fallback if a clone fails. <a href="#plan/clone">How to clone it</a></li>
        <li><strong>Fruiting:</strong> a drilled ${R.bucket.gallons}-gallon bucket of plain hardwood pellets under a loose clear bag. <a href="#grow-methods/fruiting">Why</a></li>
        <li><strong>Second culture:</strong> ${R.second.name.toLowerCase()}, from a kit bought on sale and cloned the same way, fruited from sterile supplemented bags. A ${catalog.get(R.second.catalogId)[4]} syringe is the fallback. <a href="#plan/lion">The plan for it</a></li>
      </ul>
    </section>
  </div>`;
}

export { taskText };
