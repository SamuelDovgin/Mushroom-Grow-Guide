// The home page gives the next action, the six milestones, and a short topic index.
import { currentStage } from './calc.js';
import { localDate } from './journal.js';
import { homeTask } from './today.js';
import { backupNotice } from './records.js';
import { link } from './tools.js';
import { icons } from './plan-art.js';

// [icon, title, three links]. Each link: [page name, what is on it, href]. Every link lands on a
// page with content of its own; the menu lists the rest.
const topics = [
  ['mushrooms', 'First grow', [
    ['Start here', 'Checklist and the first weeks', '#start'],
    ['Find your method', 'Three questions, one suggestion', '#finder'],
    ['Compare kits', 'Kits side by side', '#kits/compare']
  ]],
  ['bucket', 'Manage a grow', [
    ['Pack a bucket', 'Pellets and grain spawn into a bucket', '#plan/bucket'],
    ['After the harvest', 'Pick, store, dry and cook', '#after-harvest'],
    ['My setup', 'Your cultures, bench and room', '#setup']
  ]],
  ['box', 'Bench and recipes', [
    ['Cultivation Lab', 'Every bench session in order', '#lab'],
    ['Bench and methods', 'Still-air box, pot, agar and vials', '#starter-lab'],
    ['Recipes', 'Agar, broth, the pot run, one bucket', '#recipes']
  ]],
  ['vault', 'Culture storage', [
    ['How a culture bank works', 'One vault of identical copies', '#culture-bank'],
    ['Compare storage methods', 'How long each one keeps a culture', '#culture-bank/methods'],
    ['How fast cultures wear out', 'What the studies measured', '#culture-bank/wearout']
  ]],
  ['slant', 'Learn and compare', [
    ['Learning cards', 'Short answers, one card each', '#learn'],
    ['Choose a species', 'What to grow after oysters', '#mushroom-tiers'],
    ['Why this route', 'The evidence behind each choice', '#grow-methods']
  ]],
  ['jar', 'Records and backup', [
    ['Records dashboard', 'Your totals and the backup file', '#records'],
    ['My grows', 'Every batch and every harvest', '#grows'],
    ['Bank log', 'What is in the vault and what is due', '#bank-log']
  ]]
];

const steps = [
  ['kit', 'Fruit the kit', '#plan/kit'],
  ['bench', 'Set up the bench', '#plan/bench'],
  ['clone', 'Clone a mushroom', '#plan/clone'],
  ['bank', 'Store the culture', '#plan/bank'],
  ['grain', 'Grow the grain bag', '#plan/grain'],
  ['bucket', 'Fruit and harvest', '#plan/harvest']
];

function routeStrip(stage) {
  return `<ol class="route-strip" role="list">${steps.map(([id, label, href], i) => {
    const current = id === stage;
    return `<li><a href="${href}"${current ? ' aria-current="step"' : ''}>
      <span class="route-num" aria-hidden="true">${i + 1}</span>
      <span>${label}</span>${current ? '<small>Current stage</small>' : ''}
    </a></li>`;
  }).join('')}</ol>`;
}

function topicCard([icon, title, links], backup) {
  return `<article class="topic-card">
    <div class="topic-head">${icons[icon]}<h3>${title}</h3></div>
    <ul class="topic-links" role="list">${links.map(([label, hint, href]) => `<li><a href="${href}"><span>${label}</span><small>${hint}</small></a></li>`).join('')}</ul>
    ${backup ? `<p class="topic-note">${backup} <a href="#records/backup">Save a backup</a></p>` : ''}
  </article>`;
}

export function homePage(state) {
  // Three states: no start date saved, a date saved for a kit that has not arrived, and a grow under way.
  const today = localDate();
  const arrival = state.plan.arrival;
  const waiting = Boolean(arrival) && arrival > today;
  const started = Boolean(arrival) && !waiting;
  const stage = currentStage(state.plan, today);
  const task = homeTask(state);
  const backup = backupNotice(state);
  const lede = started ? 'Pick up your grow from the dated run sheet.'
    : waiting ? 'Your kit hasn’t arrived yet. Tick off the first-kit checklist while you wait.'
    : 'Harvest from a kit first. When you’re ready, use that kit to start a culture and grow your own buckets.';
  const [firstHref, firstLabel] = started ? ['#today', 'Open your run sheet']
    : ['#start/checklist', waiting ? 'Get ready for your kit' : 'Start with your kit'];
  return `<section class="home-now" aria-labelledby="now-title">
    <div class="shell home-now-inner">
      <div class="home-now-copy">
        <h1 id="now-title" tabindex="-1">Grow your first oyster mushrooms</h1>
        <p class="lede">${lede}</p>
        <div class="actions">
          <a class="button light" href="${firstHref}">${firstLabel}</a>
          <a class="button ghost" href="#purchase">Shopping list</a>
          <a class="button ghost" href="#fix">Fix a problem</a>
        </div>
        ${task}
      </div>
      <figure class="home-photo"><img src="./assets/oyster.jpg" alt="Overlapping fan-shaped oyster mushroom caps"><figcaption><i>Pleurotus ostreatus</i> · ${link('photo')}</figcaption></figure>
    </div>
  </section>
  <div class="shell home-body">
    <section class="home-block home-route" aria-labelledby="route-title">
      <div class="section-head"><h2 id="route-title">Your growing route</h2><a class="text-link" href="#plan">Full plan</a></div>
      ${routeStrip(stage)}
    </section>
    <section class="home-block" aria-labelledby="explore-title">
      <div class="section-head"><h2 id="explore-title">Pick a topic</h2></div>
      <div class="topic-grid sg-tokens">${topics.map(topic => topicCard(topic, topic[0] === 'jar' ? backup : '')).join('')}</div>
    </section>
  </div>`;
}
