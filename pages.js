// Page bodies for every route, as HTML strings. No DOM access, so the check script can render
// every page in Node and test its links. app.js puts the result on screen and wires the events.
import { modules } from './content.js';
import { link, calculatorsPage } from './tools.js';
import { routeData, siteMap, navLabel } from './site.js';
import { decisions } from './route.js';
import { renderGrows } from './journal.js';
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
import { sourcesPage } from './sources-page.js';
import { displayDate } from './journal.js';

export const cardIds = modules.flatMap(([id, , cards]) => cards.map((_, i) => id + '-' + (i + 1)));
export const readCount = state => cardIds.filter(id => state.read[id]).length;

const routeLink = route => `<a class="chip" href="#${route}">${navLabel(route)}</a>`;

function learnCard(state, id, [question, answer, details, refs, extra], index) {
  const cardId = id + '-' + (index + 1);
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
const deeper = [['grow-methods', 'Why a kit clone, a bank and a bucket'], ['starter-lab', 'The box, the pot, agar, broth and vials'], ['culture-bank', 'Every way to keep a strain for years'],
  ['mushroom-tiers', '41 mushrooms and a second culture'], ['after-harvest', 'Picking, storing, drying and cooking'], ['fix', 'What went wrong and what to do']];

function learnPage(state) {
  const total = cardIds.length, done = readCount(state);
  return `<div class="panel learn-progress"><p id="read-count">${done} of ${total} cards marked read</p>
      <progress id="read-progress" aria-label="Learning progress" value="${done}" max="${total}"></progress>
      <nav class="chips" aria-label="Learning topics">${modules.map(([id, title]) => `<a class="chip" href="#learn/${id}">${title}</a>`).join('')}</nav>
      <p class="plan-toggle">Open any card, or <button class="small-button" type="button" data-cards="open">open all</button> <button class="small-button" type="button" data-cards="close">close all</button></p></div>` +
    `<section class="block learn-deeper" aria-labelledby="deeper-title"><h2 id="deeper-title">Go deeper</h2><ul class="hub-grid">${deeper.map(([route, text]) => `<li><a class="hub-card" href="#${route}"><strong>${navLabel(route)}</strong><span>${text}</span></a></li>`).join('')}</ul></section>` +
    modules.map(([id, title, entries]) => `<section class="block" id="module-${id}"><h2>${title}</h2><div class="lab-card-grid">${entries.map((entry, index) => learnCard(state, id, entry, index)).join('')}</div></section>`).join('');
}

// A hub page: one card per destination in its menu group.
function hubPage(group, intro) {
  const routes = siteMap.find(([name]) => name === group)[1].filter(route => route !== group.toLowerCase());
  return `${intro}<ul class="hub-grid">${routes.map(route => `<li><a class="hub-card" href="#${route}"><strong>${navLabel(route)}</strong><span>${routeData[route][1]}</span></a></li>`).join('')}</ul>`;
}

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
    case 'today': return todayPage(state);
    case 'records': return recordsPage(state);
    case 'grows': return renderGrows(state);
    case 'bank-log': return bankLogPage(state);
    case 'purchase': return purchasePage(state.purchaseQuantities);
    case 'trials': return trialsPage(state);
    case 'calculators': return calculatorsPage(state);
    case 'reference': return hubPage('Reference', '');
    case 'grow-methods': return growMethodsPage();
    case 'starter-lab': return starterLabPage();
    case 'culture-bank': return cultureBankPage();
    case 'mushroom-tiers': return mushroomTierPage();
    case 'after-harvest': return afterHarvestPage();
    case 'learn': return learnPage(state);
    case 'kits': return kitsPage();
    case 'resources': return sourcesPage();
    case 'decision-log': return decisionLogPage();
    default: return '';
  }
}
