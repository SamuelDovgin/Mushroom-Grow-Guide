import { localDate } from './journal.js';
import { homeTask } from './today.js';
import { backupNotice } from './records.js';
import { sources } from './content.js';

const journeys = [
  ['Just starting', 'Pick a kit and get to your first harvest.', [
    ['#start', 'Start your first grow', 'A first-kit checklist and what to expect.'],
    ['#kits/compare', 'Compare kits', 'See ready-to-fruit kits side by side.'],
    ['#mushroom-tiers', 'Choose a species', 'Compare mushrooms for your space and season.'],
    ['#purchase', 'Shopping list', 'Compare four lists and check off what you have.']
  ]],
  ['Making your own', 'Save a culture, make spawn, and fill your own buckets.', [
    ['#plan', 'See the full plan', 'Follow the route from kit to bucket.'],
    ['#lab', 'Cultivation Lab', 'Bench sessions, recipes, and printable cards.'],
    ['#starter-lab', 'Set up your bench', 'Compare jars, lids, and other equipment.'],
    ['#culture-bank', 'Culture bank', 'Compare ways to store and restart a culture.']
  ]],
  ['Growing now', 'Track harvests, fix problems, and plan the next batch.', [
    ['#today', 'Today’s run sheet', 'See what’s due and what to check next.'],
    ['#grows', 'My grows', 'Log batches, harvest weights, and costs.'],
    ['#fix', 'Fix a problem', 'Look up symptoms and decide what to do.'],
    ['#calculators', 'Growing calculators', 'Size a bucket and plan when to start the next one.']
  ]]
];

function journeyCard([title, description, links]) {
  return `<article class="journey">
    <h3>${title}</h3>
    <p>${description}</p>
    <ul role="list">${links.map(([href, label, note]) =>
      `<li><a href="${href}"><strong>${label}</strong><span>${note}</span></a></li>`).join('')}</ul>
  </article>`;
}

export function homePage(state) {
  const { arrival } = state.plan;
  const started = Boolean(arrival) && arrival <= localDate();
  const firstHref = started ? '#today' : '#start/checklist';
  const firstLabel = started ? 'Open your run sheet' : arrival ? 'Get ready for your kit' : 'Start your first grow';
  const backup = backupNotice(state);

  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title" tabindex="-1">Grow your own <em>gourmet mushrooms.</em></h1>
      <p class="lede">From your first countertop kit to a culture you keep for years. Learn what to buy, how to grow it, and what to change next time.</p>
      <div class="actions">
        <a class="button light" href="${firstHref}">${firstLabel}</a>
        <a class="button ghost" href="#culture-bank">Keep a culture for years</a>
      </div>
      ${started ? homeTask(state) : ''}
    </div>
    <figure class="hero-photo">
      <img src="./assets/oyster.jpg" width="1350" height="815" fetchpriority="high" alt="Overlapping fan-shaped oyster mushroom caps">
      <figcaption><i>Pleurotus ostreatus</i> · <a href="${sources.photo[1]}">Photo credit</a></figcaption>
    </figure>
  </section>
  <div class="shell home-body">
    <section aria-labelledby="paths-title">
      <div class="section-head">
        <h2 id="paths-title">Pick up where you are</h2>
        <a class="text-link" href="#learn">Browse learning cards</a>
      </div>
      <div class="journey-grid">${journeys.map(journeyCard).join('')}</div>
    </section>
    <section class="feature-band" aria-labelledby="bank-title">
      <div class="feature-copy">
        <h2 id="bank-title">Keep a culture. Grow it again.</h2>
        <p>Keep backup copies of your original culture so you can start fresh for future grows. Use the guide to choose a storage method and see how it fits into a bucket grow.</p>
      </div>
      <div class="actions">
        <a class="button light" href="#culture-bank/methods">Compare storage methods</a>
        <a class="button ghost" href="#plan/bank">See the banking step</a>
      </div>
    </section>
    <section class="home-journal" aria-labelledby="journal-title">
      <div>
        <h2 id="journal-title">Make every harvest count.</h2>
        <p>Log harvests and see how much each grow costs.</p>
        ${backup ? `<p class="home-backup">${backup} <a href="#records/backup">Save a backup</a></p>` : ''}
      </div>
      <a class="button" href="#grows">Open my grows</a>
    </section>
  </div>`;
}
