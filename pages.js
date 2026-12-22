// Page bodies for every route, as HTML strings. No DOM access, so the check script can render
// every page in Node and test its links. app.js puts the result on screen and wires the events.
import { modules } from './content.js';
import { link, calculatorsPage, finderPage } from './tools.js';
import { routeData, navLabel } from './site.js';
import { decisions } from './route.js';
import { growsPage, plannerLine } from './planner.js';
import { purchasePage } from './purchase.js';
import { mushroomTierPage } from './mushroom-tiers.js';
import { cultureBankPage } from './culture-bank.js';
import { bankLogPage } from './bank-log.js';
import { starterLabPage } from './starter-lab.js';
import { growMethodsPage } from './grow-methods.js';
import { planPage } from './plan.js';
import { todayPage } from './today.js';
import { recordsPage } from './records.js';
import { trialsPage } from './trials.js';
import { fixPage } from './fix.js';
import { cardsPage } from './session-cards.js';
import { kitsPage } from './kits.js';
import { afterHarvestPage } from './after-harvest.js';
import { paperArchivePage } from './paper-archive.js';
import { sourcesPage } from './sources-page.js';
import { startPage } from './start.js';
import { labPage } from './lab.js';
import { recipesPage } from './recipes.js';
import { setupPage } from './setup.js';
import { stillAirBoxPage } from './still-air-box.js';
import { bucketPlanPage } from './bucket-plan.js';
import { chamberPage } from './fruiting-chamber.js';
import { substrateEnergyPage } from './substrate-energy.js';
import { displayDate } from './journal.js';

// A card's id is its module and position, unless it carries its own as a sixth element (the restored cards do).
const cardIdOf = (moduleId, card, index) => card[5] || moduleId + '-' + (index + 1);
export const cardIds = modules.flatMap(([id, , cards]) => cards.map((card, i) => cardIdOf(id, card, i)));
export const readCount = state => cardIds.filter(id => state.read[id]).length;

const routeLink = route => `<a class="chip" href="#${route}">${navLabel(route)}</a>`;

function learnCard(state, id, entry, index) {
  const [question, answer, details, refs, extra] = entry;
  const cardId = cardIdOf(id, entry, index);
  const read = Boolean(state.read[cardId]);
  return `<details class="lab-card learn-card${read ? ' is-read' : ''}" id="card-${cardId}">
    <summary><h3 class="lab-card-heading">${question}</h3><span class="lab-answer">${answer}</span><span class="lab-open" aria-hidden="true">Read more</span><span class="read-badge">Read</span></summary>
    <div class="lab-detail"><p>${details}</p>
      ${refs.length ? '<p class="lab-sources">Sources · ' + refs.map(link).join(' · ') + '</p>' : ''}
      <div class="card-foot">${extra ? `<a class="chip" href="#${extra}">${navLabel(extra.split('/')[0])}</a>` : '<span></span>'}<label class="inline"><input type="checkbox" data-read="${cardId}" ${read ? 'checked' : ''}> Mark as read</label></div>
    </div>
  </details>`;
}

// Deeper pages a learner moves on to from the cards.
const deeper = [['start', 'Your kit, a checklist and the first weeks'], ['grow-methods', 'Why a kit clone, a bank and a bucket'], ['substrate-energy', 'Why each mushroom gets its substrate'], ['lab', 'Every bench session in order'],
  ['culture-bank', 'Every way to keep a strain for years'], ['mushroom-tiers', '41 mushrooms and a second culture'], ['recipes', 'Agar, broth, the pot run and the bucket'],
  ['after-harvest', 'Picking, storing, drying and cooking'], ['fix', 'What went wrong and what to do']];

// The cards of one module, for pages that show a module of their own (Start here, Recipes).
const moduleCards = (state, moduleId) => modules.find(([id]) => id === moduleId)[2].map((entry, index) => learnCard(state, moduleId, entry, index)).join('');

function learnPage(state) {
  const total = cardIds.length, done = readCount(state);
  return `<div class="panel learn-progress"><p id="read-count">${done} of ${total} cards marked read</p>
      <progress id="read-progress" aria-label="Learning progress" value="${done}" max="${total}"></progress>
      <nav class="chips" aria-label="Learning topics">${modules.map(([id, title]) => `<a class="chip" href="#learn/${id}">${title}</a>`).join('')}</nav>
      <p class="plan-toggle">Open any card, or <button class="small-button" type="button" data-cards="open">open all</button> <button class="small-button" type="button" data-cards="close">close all</button></p></div>` +
    `<section class="block learn-deeper" aria-labelledby="deeper-title"><h2 id="deeper-title">Go deeper</h2><ul class="hub-grid">${deeper.map(([route, text]) => `<li><a class="hub-card" href="#${route}"><strong>${navLabel(route)}</strong><span>${text}</span></a></li>`).join('')}</ul></section>` +
    modules.map(([id, title, entries]) => `<section class="block" id="module-${id}"><h2>${title}</h2><div class="lab-card-grid">${entries.map((entry, index) => learnCard(state, id, entry, index)).join('')}</div></section>`).join('');
}

// A hub page: one card per destination.
function hubPage(routes, intro = '') {
  return `${intro}<ul class="hub-grid">${routes.map(route => `<li><a class="hub-card" href="#${route}"><strong>${navLabel(route)}</strong><span>${routeData[route][1]}</span></a></li>`).join('')}</ul>`;
}
// The deeper pages behind the plan, from every menu group.
const referenceRoutes = ['grow-methods', 'substrate-energy', 'still-air-box', 'starter-lab', 'culture-bank', 'mushroom-tiers', 'kits', 'recipes', 'after-harvest', 'resources', 'paper-archive', 'decision-log'];

function decisionLogPage() {
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Decision log">
    <table class="oyster-table oyster-table-wide decision-table"><caption>Decisions behind the plan, newest first</caption>
      <thead><tr><th scope="col">Date</th><th scope="col">Decision</th><th scope="col">Why</th><th scope="col">Pages it touched</th></tr></thead>
      <tbody>${decisions.map(([date, decision, why, pages, replaced], i) => `<tr id="decision-${i + 1}"${replaced ? ' class="is-replaced"' : ''}><th scope="row">${displayDate(date)}</th><td>${decision}${replaced ? ` <em class="replaced-note">Replaced ${displayDate(replaced)}</em>` : ''}</td><td>${why}</td><td>${pages.map(routeLink).join(' ')}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="help">When a decision changes, add a row here first, then change the value in <code>route.js</code>. Every page prints the route’s numbers from that one file.</p>`;
}

export function renderPage(route, state) {
  switch (route) {
    case 'plan': return planPage(state);
    case 'cards': return cardsPage();
    case 'fix': return fixPage();
    case 'today': return plannerLine(state) + todayPage(state);
    case 'bucket-plan': return bucketPlanPage(state);
    case 'fruiting-chamber': return chamberPage(state);
    case 'records': return recordsPage(state);
    case 'grows': return growsPage(state);
    case 'bank-log': return bankLogPage(state);
    case 'purchase': return purchasePage(state);
    case 'trials': return trialsPage(state);
    case 'calculators': return calculatorsPage(state);
    case 'reference': return hubPage(referenceRoutes);
    case 'start': return startPage(state, moduleCards(state, 'start'));
    case 'finder': return finderPage();
    case 'lab': return labPage();
    case 'still-air-box': return stillAirBoxPage();
    case 'recipes': return recipesPage(moduleCards(state, 'recipes'));
    case 'setup': return setupPage(state);
    case 'grow-methods': return growMethodsPage();
    case 'substrate-energy': return substrateEnergyPage(state);
    case 'starter-lab': return starterLabPage();
    case 'culture-bank': return cultureBankPage(state);
    case 'mushroom-tiers': return mushroomTierPage();
    case 'after-harvest': return afterHarvestPage();
    case 'learn': return learnPage(state);
    case 'kits': return kitsPage();
    case 'resources': return sourcesPage();
    case 'paper-archive': return paperArchivePage();
    case 'decision-log': return decisionLogPage();
    default: return '';
  }
}
