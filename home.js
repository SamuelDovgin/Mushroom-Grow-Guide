// The home page: the whole guide in order on one big card, topic cards to explore in any order, and
// where you are on the route and what your records say.
import { R, fixStages } from './route.js';
import { currentStage, harvestTotals } from './calc.js';
import { displayDate, grams, isBucketGrow, localDate, yieldOf } from './journal.js';
import { homeTasks } from './today.js';
import { planOf } from './planner-model.js';
import { backupNotice } from './backup.js';
import { checkDue, nextBankCheck } from './bank-log.js';
import { orderTotal, money, catalog } from './cart.js';
import { link } from './tools.js';
import { icons } from './plan-art.js';
import { modules } from './content.js';
import { cardIds } from './pages.js';
import { bucketEntries, handbookRevisions, inWords } from './bucket-plan.js';

const shortcuts = [
  ['planner', 'Grow planner', 'Track every culture and bucket, with each stage linked to its steps, its recipe and the research. Includes a timed grain soak, measured hydration, pressure cooking and cooling.', '#grows'],
  ['bucket', 'Bucket handbook', `Your living document for ${inWords(R.bucketPlan.buckets.length)} reusable ${R.bucketPlan.gallons}-gallon buckets: the recipe and every step to the last flush.`, '#bucket-plan'],
  ['chamber', 'Build the fruiting chamber', 'Cover a wire rack of its own for your buckets and humidify it: which enclosure, the build, the settings, the daily checks and the safety rules.', '#fruiting-chamber'],
  ['pot', 'Setup &amp; inventory', 'Check what you have and what to buy.', '#setup/current'],
  ['syringe', 'Best buys &amp; prices', 'What you still need, highlighted, with the best value overall from any store and Amazon’s best value and cheapest for every item.', '#purchase/best'],
  ['box', 'Build the still-air box', 'Where to cut the two arm holes in your 112 qt Homz tote, and how to hang the cuffs and chopstick-weighted flaps.', '#still-air-box/homz'],
  ['jar', 'Make your jar lids', 'Lay out and drill the plastic lids for broth and grain jars.', '#starter-lab/lids'],
  ['vault', 'Choose a storage method', 'Compare paths from what you have to long-term storage.', '#culture-bank/start'],
  ['vault', 'Bank long-term cultures', 'Record source plates and suggested vial and slant labels.', '#grows/add-vault'],
  ['jar', 'Broth recipe', `Jar A: ${R.broth.jarA.waterMl} mL distilled water + ${R.broth.jarA.maltG} g light dry malt extract. Jar B: ${R.broth.jarB.waterMl} mL + ${R.broth.jarB.maltG} g. Then the Instant Pot’s water and the steps.`, '#grows/recipe-broth'],
  ['jar', 'Make a working broth jar', 'See the Jar B recipe and log the vial, plate, or jar it came from.', '#grows/add-broth'],
  ['grain', 'Start a grain soak', `Start with ${R.grainJar.oysterDefaultRyeG} g of rye for one oyster bucket and track the next 24 hours.`, '#grows/add-grain'],
  ['grain', 'Make grain spawn', 'Go from clean culture to colonized grain.', '#plan/grain'],
  ['jar', 'Grain hydration calculator', 'Recommended rye per bucket, jar counts, and whether your drained rye is wet enough to cook.', '#calculators/grain'],
  ['energy', 'Substrate energy explorer', 'Why each mushroom gets its substrate, with a suggested spawn rate for any mix and the best recipe for each mushroom.', '#substrate-energy'],
  ['plate', 'Research &amp; evidence', 'Search papers and see what each study found.', '#paper-archive']
];

function quickLinks() {
  return `<nav class="home-block home-shortcuts sg-tokens" aria-labelledby="quick-links-title">
    <h2 id="quick-links-title">Quick links</h2>
    <ul class="home-shortcut-grid" role="list">${shortcuts.map(([icon, title, description, href]) => `<li><a class="hub-card home-shortcut" href="${href}">
      <span class="home-shortcut-top" aria-hidden="true">${icons[icon]}<span>→</span></span>
      <strong>${title}</strong><span>${description}</span>
    </a></li>`).join('')}</ul>
  </nav>`;
}

const stageNext = {
  kit: ['Fruit the kit', '#plan/kit'],
  bench: ['Set up the bench', '#plan/bench'],
  clone: ['Clone a young mushroom', '#plan/clone'],
  bank: ['Bank the clone', '#plan/bank'],
  grain: ['Make the first grain jars', '#plan/grain'],
  bucket: ['Fruit, pick and keep it rolling', '#bucket-plan/fruit']
};
const stages = [['kit', 'Kit'], ['bench', 'Bench'], ['clone', 'Clone'], ['bank', 'Bank'], ['grain', 'Grain'], ['bucket', 'Bucket']];

// [icon, title, what it is, main link, [label, href] links]
// Eight cards in the menu's order: Start, Learn, Lab, Grow, Records.
const topics = () => [
  ['mushrooms', 'Start here', `Your ${R.parent.name.toLowerCase()} kit arrives ${displayDate(R.parent.arrives)}. A checklist, the first weeks on one clock, and the questions every first grow raises.`, ['#start', 'Start here'],
    [['First-kit checklist', '#start/checklist'], ['From the box to clone day', '#start/weeks'], ['Fruit the kit', '#plan/kit'], ['Find your method', '#finder'], ['Kits compared', '#kits/compare']]],
  ['wedge', 'The plan', 'Your route from one kit to a vault in the fridge and rolling buckets, as cards you can open in any order.', ['#plan', 'Open the plan'],
    [['Eight rules before you start', '#plan/rules'], ['Clone day', '#plan/clone'], ['Fill the vault', '#plan/bank'], ['Fruit and pick', '#plan/harvest'], [`${R.second.name}, the second culture`, '#plan/lion'], ['The shopping list', '#purchase'], ['Stir plates: buying and using one', '#purchase/stir-plate'], ['Local pickup near Tinley Park', '#purchase/local'], ['Your Azure order', '#purchase/azure']]],
  ['slant', 'Learn the basics', `${cardIds.length} short cards, from your first kit to why cultures wear out. Open any card, mark it read, come back later.`, ['#learn', 'All learning cards'],
    modules.map(([id, title]) => [title, `#learn/${id}`])],
  ['grain', 'Species and more', `41 mushrooms compared, your second culture (${R.second.name.toLowerCase()}), why this route, and every source behind the guide.`, ['#mushroom-tiers', 'Choose a species'],
    [[`${R.second.name}, your second culture`, '#mushroom-tiers/lions-mane'], ['Six common mushrooms', '#mushroom-tiers/guide'], ['A strain for summer', '#mushroom-tiers/summer'], ['Why this route', '#grow-methods'], ['After the harvest', '#after-harvest'], ['Sources and evidence', '#resources']]],
  ['box', 'The lab', 'Every sitting at the bench in order, from the pot run to packing a bucket, and how each method works.', ['#lab', 'Cultivation Lab'],
    [['Your lab sessions', '#lab/order'], ['Clone day card', '#cards/clone'], ['Build a still-air box', '#still-air-box/build'], ['Make your jar lids', '#starter-lab/lids'], ['The Instant Pot cycle', '#starter-lab/pot'], ['Where agar is needed', '#starter-lab/agar-plan'], ['Recipes', '#recipes']]],
  ['vault', 'Culture bank', 'Why a vault of identical copies keeps a strain productive for years, and every way growers store one.', ['#culture-bank', 'How a culture bank works'],
    [['Start from what you have', '#culture-bank/start'], ['How a bank works', '#culture-bank/system'], ['Storage methods compared', '#culture-bank/methods'], ['Labels that last', '#culture-bank/labels'], ['Your bank log', '#bank-log']]],
  ['bucket', 'Grow and fix', 'What to do today, how to pack and fruit the bucket, and what went wrong when something does.', ['#today', 'Today’s run sheet'],
    [['Grow planner', '#grows'], ['Bucket handbook', '#bucket-plan'], ['Shelf fruiting chamber', '#fruiting-chamber'], ['Fix a problem', '#fix'], ...fixStages.filter(([id]) => ['plate', 'fruiting'].includes(id)).map(([id, title]) => [`Fix: ${title.toLowerCase()}`, `#fix/${id}`]), ['My setup', '#setup'], ['Size a bucket', '#calculators/bucket'], ['Suggest a spawn rate', '#substrate-energy/suggestion']]],
  ['jar', 'Your records', 'What each batch gave, traced to its culture; the vault tube by tube, trials, the decisions behind the plan and a backup file.', ['#records', 'Records'],
    [['Finished batches', '#grows/history'], ['Your vault, tube by tube', '#grows/lane-vault'], ['Bank log', '#bank-log'], ['Trials', '#trials'], ['Decision log', '#decision-log'], ['Export a backup file', '#records/backup']]]
];

// The big card at the top of home: the whole guide in the order a grower uses it, six stops, each
// with its pages. The stop that holds the current step of the route is marked.
const guideStops = () => [
  ['start', 'mushrooms', 'Get ready', 'Your kit, a first-kit checklist, and the one order for the bench.', [['Start here', '#start'], ['Find your method', '#finder'], ['Kits', '#kits'], ['Shopping list', '#purchase']]],
  ['plan', 'wedge', 'Know the plan', 'The whole route on one clock, from the kit to the next bucket, as cards.', [['The plan', '#plan'], ['Eight rules', '#plan/rules'], ['Clone day', '#plan/clone'], [R.second.name, '#plan/lion'], ['Decision log', '#decision-log']]],
  ['learn', 'slant', 'Learn the why', `${cardIds.length} short cards, and the pages that go deeper.`, [['Learning cards', '#learn'], ['Your first kit', '#learn/start'], ['Choose a species', '#mushroom-tiers'], ['Why this route', '#grow-methods'], ['Sources', '#resources']]],
  ['lab', 'box', 'At the bench', 'Every session in the still-air box, in order, each with a card to print.', [['Cultivation Lab', '#lab'], ['Bench cards', '#cards'], ['Bench and methods', '#starter-lab'], ['Recipes', '#recipes'], ['Culture bank', '#culture-bank']]],
  ['grow', 'bucket', 'Grow and fix', 'What to do today, and what to do when something looks wrong.', [['Grow planner', '#grows'], ['Today', '#today'], ['Fix a problem', '#fix'], ['My setup', '#setup'], ['Calculators', '#calculators'], ['After the harvest', '#after-harvest']]],
  ['records', 'jar', 'Keep records', 'What each batch gave, traced to its culture; the vault’s log, and a backup file.', [['Records and backup', '#records'], ['Finished batches', '#grows/history'], ['Bank log', '#bank-log'], ['Trials', '#trials']]]
];
// The stop each stage of the route belongs to: the kit is getting ready, the bench work runs through
// the first grain jars, and the bucket is growing.
const stopOfStage = { kit: 'start', bench: 'lab', clone: 'lab', bank: 'lab', grain: 'lab', bucket: 'grow' };

function guideCard(stage) {
  const here = stopOfStage[stage];
  return `<section class="home-block home-guide sg-tokens" aria-labelledby="guide-title">
      <div class="home-guide-head">
        <div><p class="eyebrow">THE WHOLE GUIDE, IN ORDER</p><h2 id="guide-title">From your kit to a vault and rolling buckets</h2>
          <p class="home-guide-lede">Six stops, in the order you’ll use them. Each opens the pages for that stage; the marked stop is where you are on the route now.</p></div>
        <div class="actions"><a class="button" href="#start">Start here</a></div>
      </div>
      <ol class="guide-stops">${guideStops().map(([id, icon, title, text, links], i) => `<li class="guide-stop${id === here ? ' is-here' : ''}"${id === here ? ' aria-current="step"' : ''}>
        <p class="guide-num"><span>${i + 1}</span>${id === here ? '<em>You are here</em>' : ''}</p>
        <h3><a href="${links[0][1]}"><span class="guide-stop-icon" aria-hidden="true">${icons[icon]}</span>${title}</a></h3>
        <p>${text}</p>
        <ul>${links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>
      </li>`).join('')}</ol>
    </section>`;
}

function numbers(state) {
  const buckets = state.grows.filter(isBucketGrow);
  const running = buckets.filter(grow => grow.stage !== 'Finished' && grow.stage !== 'Lost').length;
  const harvests = state.grows.flatMap(grow => grow.harvests.map(flush => [flush.date, flush.weight]));
  const last = harvests.sort((a, b) => b[0].localeCompare(a[0]))[0];
  const picked = buckets.filter(grow => grow.harvests.length);
  const perBucket = picked.length ? harvestTotals(picked).grams / picked.length : null;
  const vials = state.bank.filter(entry => entry.type === 'water').reduce((sum, entry) => sum + Math.max(0, entry.left), 0);
  return [
    ['Buckets running', running],
    ['Last harvest', last ? `${grams(last[1])}, ${displayDate(last[0])}` : '—'],
    ['Harvest per bucket', perBucket ? grams(Math.round(perBucket)) : '—'],
    ['Vault vials left', state.bank.length ? `${vials} of ${R.bank.vials}` : '—'],
    ['Vault check', checkDue(nextBankCheck(state))],
    ['Last backup', state.backupAt ? displayDate(state.backupAt) : 'Never']
  ];
}

// The bucket handbook, first in the topic grid and across its full width: what it covers, when it was last
// revised, how many of the four buckets are in the grow planner, and a link to every part.
function handbookCard(state) {
  const plan = R.bucketPlan;
  const entries = bucketEntries(state);
  const logged = entries.filter(entry => entry.grow).length;
  const picked = entries.reduce((sum, entry) => sum + (entry.grow ? yieldOf(entry.grow) : 0), 0);
  const links = [
    ['Your setup and buckets', 'setup'], ['Equipment', 'equipment'], ['Drilling the holes', 'holes'], ['Recipe by weight', 'recipe'],
    ['Heat-treat the pellets', 'prep'], ['From culture to bucket', 'pack'], ['Colonize and fruit', 'fruit'],
    ['Harvest and soaks', 'harvest'], ['What to expect', 'yield'], ['Cleaning and bleach', 'clean'],
    ['Troubleshooting', 'fix'], ['First four buckets', 'trial'], ['Revisions', 'log']
  ];
  return `<article class="topic-card topic-feature">
    <p class="eyebrow">YOUR LIVING DOCUMENT</p>
    <div class="topic-head">${icons.bucket}<h3><a href="#bucket-plan">Your bucket handbook</a></h3></div>
    <p>${R.parent.name} and ${R.second.name.toLowerCase()} in ${inWords(plan.buckets.length)} reusable ${plan.gallons}-gallon buckets (${plan.buckets.join(', ')}): your exact setup, where to drill each species, the recipe by weight, every step from pellets to the last flush, cleaning, and the records that revise it.</p>
    <p class="topic-feature-meta">Revised ${displayDate(handbookRevisions[0][0])} · ${logged} of ${plan.buckets.length} buckets in the planner${picked ? ` · ${grams(picked)} picked` : ''}</p>
    <ul class="topic-links">${links.map(([name, anchor]) => `<li><a href="#bucket-plan/${anchor}">${name}</a></li>`).join('')}</ul>
    <a class="topic-more" href="#bucket-plan">Open the handbook</a>
  </article>`;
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
  const stage = currentStage(planOf(state, localDate()), localDate());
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
    ${quickLinks()}
    ${guideCard(stage)}
    <section class="home-block" aria-labelledby="explore-title">
      <div class="section-head"><div><p class="eyebrow">EXPLORE</p><h2 id="explore-title">Pick a topic</h2></div><a class="text-link" href="#learn">${read} of ${cardIds.length} learning cards read</a></div>
      <div class="topic-grid sg-tokens">${handbookCard(state)}${topics().map(topicCard).join('')}</div>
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
        ${backup ? `<p class="callout warn">${backup} <a href="#records/backup">Export a backup file</a></p>` : ''}
      </article>
    </section>
    <section class="home-block home-decided" aria-labelledby="decided-title">
      <div class="section-head"><div><p class="eyebrow">DECIDED</p><h2 id="decided-title">Your three decisions</h2></div><a class="text-link" href="#decision-log">Decision log</a></div>
      <ul class="home-decisions">
        <li><strong>Strain:</strong> ${R.parent.name.toLowerCase()}, cloned from a young mushroom off your ${R.parent.kitName}. ${R.strain.name} from ${R.strain.seller} is the fallback if a clone fails. <a href="#plan/clone">How to clone it</a></li>
        <li><strong>Fruiting:</strong> ${inWords(R.bucketPlan.buckets.length)} reusable ${R.bucketPlan.gallons}-gallon buckets, two per species, of plain hardwood pellets under loose, clear washable bags, with the side holes left open, until a <a href="#fruiting-chamber">shelf fruiting chamber</a> takes over the humidity. <a href="#bucket-plan">Your bucket handbook</a></li>
        <li><strong>Second culture:</strong> ${R.second.name.toLowerCase()}, from a kit bought on sale and cloned the same way. The first bulk grow is a pellet-bucket trial. A ${catalog.get(R.second.catalogId)[4]} syringe is the culture fallback. <a href="#plan/lion">The plan for it</a></li>
      </ul>
    </section>
  </div>`;
}
