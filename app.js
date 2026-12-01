import { modules, sources, species, suppliers } from './content.js';
import { initialState, saveState, localDate, renderGrows, renderCalendar, submitJournal } from './journal.js';
import { calculators, cooking, finder, link, refreshTool } from './tools.js';
import { labPage } from './lab.js';
import { setupPage } from './my-setup.js';
import { oysterGuide } from './oyster-guide.js';
import { filterMushroomTiers, mushroomTierPage } from './mushroom-tiers.js';
import { purchasePage, refreshPurchasePage, updatePurchaseQuantity } from './purchase.js';
import { cultureBankPage, bankTracker, refreshBankPlan, submitBank, bankAction, initLifeChart } from './culture-bank.js';
import { starterLabPage, addStarterKit } from './starter-lab.js';
import { growMethodsPage, addItems } from './grow-methods.js';
import { processPage } from './process-map.js';
import { homeDecisions } from './decisions.js';
import { syringeGuide } from './syringe-guide.js';

const state = initialState();
state.purchaseQuantities ??= {};
state.bank ??= [];
const home = document.querySelector('#home');
const view = document.querySelector('#view');
const cardIds = modules.flatMap(([id,,cards]) => cards.map((_,i) => id + '-' + (i+1)));
const totalCards = cardIds.length;
const readCount = () => cardIds.filter(id => state.read[id]).length;

// [page title, intro, short label for menus]
const routeData = {
  start: ['Start here', 'Buy one fully colonized kit, set it up, and learn from your first harvest.', 'Start your first grow'],
  'grow-methods': ['Beginner grow methods', 'Kits, pellet buckets, straw, sterile bags, one-box tubs and outdoor beds compared with the research, plus one recommendation for growing from your syringe.', 'Compare grow methods'],
  learn: ['The learning guide', `Explore ${totalCards} questions from buying a kit through planning repeat harvests.`, 'All learning cards'],
  fundamentals: ['Understand mushrooms', 'The life cycle, the growing material, and the terms you’ll see in every guide.', 'How mushrooms grow'],
  environment: ['Set up your growing space', 'Know what to do when your kit arrives and what to watch for each day.', 'Fruiting your first bag'],
  harvest: ['Harvest and yield', 'Know when to pick, how to try a second flush, and how to measure your harvest.'],
  species: ['Species guide', 'Compare common culinary mushrooms before choosing a kit or an outdoor project.'],
  'mushroom-tiers': ['Mushroom tier list', 'Compare S–F rankings for home growing. Open any mushroom to see how it grows, what it tastes like, and what you can expect from a harvest.'],
  suppliers: ['Compare starter kits', 'Prices in USD are snapshots from vendor listings checked November 30, 2026. Check the listing for current stock and shipping at checkout.', 'Starter kits'],
  purchase: ['Cultivation shopping list', 'Compare kits, cultures, media, substrate, equipment, and harvest supplies. Add what you need to estimate your cost.', 'Shopping list'],
  recipes: ['Cultivation recipes', 'Start with a published protocol for the species, spawn, and substrate you plan to use.', 'Recipes'],
  syringe: ['From one syringe to years of harvests', 'The whole plan in pictures: build a backup vault from one syringe, keep a working culture going from it, and grow buckets of oysters. Easy to show anyone helping you.', 'One syringe, step by step'],
  process: ['Your full process, start to finish', 'Every stage from an empty table to a harvest and back to the bank, with links to the steps and the research behind each one.', 'Full process map'],
  lab: ['Cultivation Lab', 'Jars and lids, agar, liquid culture, grain spawn and the limits of an Instant Pot — the equipment side of making your own spawn.'],
  'starter-lab': ['Beginner lab setup', 'What to buy, how to build a still-air box, how long to run the Instant Pot, and how to make agar and water vials. No flow hood needed.'],
  'culture-bank': ['Culture bank', 'Buy a strain once. Store it several ways, draw a fresh working culture from the bank whenever you need one, and keep every grow a few transfers from the original.'],
  setup: ['My setup', 'Your current two-jar blue oyster plan and the target routine you are building toward.'],
  'oyster-guide': ['Grow blue oysters from one syringe', 'Save a master culture, expand grain spawn, and compare hardwood, coir and soy hull blocks.', 'Blue oyster guide'],
  troubleshoot: ['Troubleshooting', 'Check symptoms against your kit instructions and change one condition at a time.'],
  equipment: ['Equipment and planning', 'Start with what you have and add equipment as your grows get more consistent.', 'Equipment'],
  grows: ['My grows', 'Keep track of active batches, harvest weights, and growing costs.'],
  calendar: ['Care calendar', 'Today’s tasks and harvest windows for your active batches.'],
  calculators: ['Growing calculators', 'Scale substrate recipes, estimate grain spawn expansion, and compare harvest cost and biological efficiency.', 'Calculators'],
  cooking: ['Cook your harvest', 'Enter your fresh mushroom weight to scale a simple skillet recipe.', 'Cooking'],
  resources: ['Sources and reading', 'University extension guides, supplier directions, research papers, and community experiences.', 'Sources'],
  finder: ['Find your growing method', 'Choose your priorities, budget, and growing temperature.', 'Find your method']
};
const navLabel = route => routeData[route][2] ?? routeData[route][0];

const siteMap = [
  ['Get started', ['start', 'grow-methods', 'finder', 'mushroom-tiers', 'species', 'suppliers', 'purchase']],
  ['Make your own', ['syringe', 'process', 'starter-lab', 'culture-bank', 'lab', 'oyster-guide', 'recipes', 'equipment', 'setup']],
  ['Learn', ['learn', 'fundamentals', 'environment', 'harvest', 'troubleshoot', 'cooking']],
  ['Track and plan', ['grows', 'calendar', 'calculators', 'resources']]
];
const groupOf = route => siteMap.find(([, routes]) => routes.includes(route))?.[0] ?? '';
const mapLinks = routes => '<ul>' + routes.map(route => `<li><a href="#${route}">${navLabel(route)}</a></li>`).join('') + '</ul>';
document.querySelector('.site-menu-inner').innerHTML = siteMap.map(([group, routes]) =>
  `<div class="menu-group"><p class="menu-group-title">${group}</p>${mapLinks(routes)}</div>`).join('');
document.querySelector('.footer-map').innerHTML = siteMap.map(([group, routes]) =>
  `<div><p class="menu-group-title">${group}</p>${mapLinks(routes)}</div>`).join('');

const journeys = [
  ['Just starting', 'Buy a kit, learn the basics and get a first harvest.', [
    ['start', 'Start your first grow', 'Pick a ready-to-fruit kit and set it up.'],
    ['grow-methods', 'Compare grow methods', 'Kits, bags, buckets and tubs, with one pick for you.'],
    ['mushroom-tiers', 'Mushroom tier list', 'Compare varieties by ease, harvest and flavor.'],
    ['purchase', 'Shopping list', 'Price out kits, cultures and supplies.']
  ]],
  ['Making your own', 'Keep a culture, make spawn and fill your own buckets.', [
    ['syringe', 'One syringe, step by step', 'The whole plan in pictures, from vault to bucket.'],
    ['process', 'Full process map', 'Every stage in order, with the research behind each.'],
    ['starter-lab', 'Beginner lab setup', 'What to buy, a still-air box, agar and Instant Pot times.'],
    ['culture-bank', 'Culture bank', 'Store one strain for years and draw working cultures from it.']
  ]],
  ['Growing now', 'Track batches, fix problems and plan the next round.', [
    ['grows', 'My grows', 'Log batches, flushes and costs.'],
    ['calendar', 'Care calendar', 'Today’s tasks for each active batch.'],
    ['troubleshoot', 'Troubleshooting', 'Diagnose slow kits and contamination.'],
    ['calculators', 'Calculators', 'Scale substrate and estimate spawn.']
  ]]
];
document.querySelector('#decisions').innerHTML = homeDecisions();
document.querySelector('#paths').innerHTML = journeys.map(([title, description, links]) =>
  `<section class="journey"><h3>${title}</h3><p>${description}</p><ul>${links.map(([route, label, note]) =>
    `<li><a href="#${route}"><strong>${label}</strong><span>${note}</span></a></li>`).join('')}</ul></section>`).join('');
document.querySelector('.section-head a[href="#learn"]').textContent = `Browse all ${totalCards} cards`;

const routeLink = route => `<a class="chip" href="#${route}">${navLabel(route)}</a>`;
const section = (title, html) => `<section class="block"><h2>${title}</h2>${html}</section>`;

function learnCard(id, [question, answer, details, refs, extra], index) {
  const cardId = id + '-' + (index + 1);
  const read = Boolean(state.read[cardId]);
  return `<details class="lab-card learn-card${read ? ' is-read' : ''}" id="card-${cardId}">
    <summary><h3 class="lab-card-heading">${question}</h3><span class="lab-answer">${answer}</span><span class="lab-open" aria-hidden="true">Read more</span><span class="read-badge">Read</span></summary>
    <div class="lab-detail"><p>${details}</p>
      ${refs.length ? '<p class="lab-sources">Sources · ' + refs.map(link).join(' · ') + '</p>' : ''}
      <div class="card-foot">${extra ? routeLink(extra) : '<span></span>'}<label class="inline"><input type="checkbox" data-read="${cardId}" ${read ? 'checked' : ''}> Mark as read</label></div>
    </div>
  </details>`;
}

function cards(route) {
  return modules.filter(([id]) => route === 'learn' || id === route).map(([id, title, entries]) =>
    `<section class="block" id="module-${id}"><h2>${title}</h2><div class="lab-card-grid">${entries.map((entry, index) => learnCard(id, entry, index)).join('')}</div></section>`).join('');
}

function shopping() {
  const items = ['Choose a ready-to-fruit oyster kit', 'Confirm the strain suits your room temperature', 'Check whether the kit includes a mister', 'Set aside a washable tray and a kitchen scale'];
  return `<div class="two">
    <section class="panel"><h2>First-grow checklist</h2><div class="stack">${items.map((item, index) =>
      `<label class="inline"><input type="checkbox" data-shop="${index}" ${state.shopping[index] ? 'checked' : ''}> ${item}</label>`).join('')}</div></section>
    <section class="panel"><h2>From delivery to harvest</h2><p><strong>Day 1</strong> Read the directions and activate the kit.</p><p><strong>Each day</strong> Check the fruiting opening, mist as directed, and look for pins.</p><p><strong>About weeks 1–3</strong> Check caps daily and harvest when mature.</p><p class="chips">${routeLink('grow-methods')}${routeLink('suppliers')}${routeLink('purchase')}${routeLink('environment')}${routeLink('harvest')}${routeLink('mushroom-tiers')}</p></section></div>`;
}

function renderContent(route) {
  switch (route) {
    case 'start': return shopping() + cards(route);
    case 'learn':
      return `<div class="panel learn-progress"><p id="read-count">${readCount()} of ${totalCards} cards marked read</p>
        <progress id="read-progress" aria-label="Learning progress" value="${readCount()}" max="${totalCards}"></progress>
        <nav class="chips" aria-label="Learning topics">${modules.map(([id, title]) => `<a class="chip" href="#learn/${id}">${title}</a>`).join('')}</nav></div>` + cards(route);
    case 'species':
      return `<p class="page-actions"><a class="button" href="#mushroom-tiers">Compare the mushroom tiers</a></p>` + '<div class="grid">' + species.map(([title, scientific, description]) =>
        `<article class="panel"><h2>${title}</h2><p><i>${scientific}</i></p><p>${description}</p></article>`).join('') + '</div>' +
        section('Species references', '<p>' + link('utah') + ' · ' + link('cornell') + '</p>');
    case 'mushroom-tiers': return mushroomTierPage();
    case 'purchase': return purchasePage(state.purchaseQuantities);
    case 'suppliers':
      return '<p class="page-actions">' + routeLink('purchase') + '</p><div class="grid">' + suppliers.map(([key, role, price, description]) =>
        `<article class="panel"><p class="eyebrow">${role}</p><h2>${sources[key][0].split(' · ')[0]}</h2><p class="price">${price}</p><p>${description}</p><p>${link(key)}</p></article>`).join('') + '</div>';
    case 'grows': return renderGrows(state) + cards(route);
    case 'calendar': return renderCalendar(state);
    case 'calculators': return calculators();
    case 'cooking': return cooking() + cards(route);
    case 'finder': return finder();
    case 'resources':
      return '<ul class="source-list panel">' + Object.keys(sources).map(key => '<li>' + link(key) + '</li>').join('') + '</ul>';
    case 'lab': return labPage(link, routeLink);
    case 'culture-bank': return cultureBankPage(state);
    case 'starter-lab': return starterLabPage();
    case 'grow-methods': return growMethodsPage();
    case 'process': return processPage();
    case 'syringe': return syringeGuide({ site: true });
    case 'setup': return setupPage(link);
    case 'oyster-guide': return oysterGuide();
    case 'equipment': return '<p class="page-actions">' + routeLink('purchase') + '</p>' + cards(route);
    case 'recipes':
      return `<div class="grid">
        <article class="panel"><h2>Hardwood-chip oyster bucket</h2><p>Start with a bucket, hardwood chips, and purchased spawn. Allow several weeks for colonization and fruiting.</p><p>${link('bucket')}</p></article>
        <article class="panel"><h2>Straw oyster bags</h2><p>Follow the extension protocol for preparing straw and using purchased spawn. Allow several weeks from setup.</p><p>${link('straw')}</p></article>
        <article class="panel"><h2>Low-tech pellet blocks</h2><p>Follow the kit’s supplied instructions for eight PoHu oyster blocks. Check colonization before fruiting.</p><p>${link('pellet')}</p></article></div>` + '<div class="panel block"><h2>Ready to make cultures and substrate?</h2><p>Scale three blue oyster block recipes, keep a strain in a culture bank, or visit the Cultivation Lab for agar, Instant Pot media and grain spawn.</p><p class="chips"><a class="chip" href="#grow-methods">Compare grow methods</a><a class="chip" href="#oyster-guide/recipes">Blue oyster block recipes</a>' + routeLink('culture-bank') + routeLink('lab') + '</p></div>' + cards(route);
    default: return cards(route);
  }
}

// Old links that moved when the personal plan got its own page.
const legacyHashes = { 'lab/target-setup': 'setup/target', 'lab/current-setup': 'setup/current' };
const anchorPrefix = { learn: 'module-', lab: 'lab-', 'oyster-guide': 'oyster-', 'mushroom-tiers': 'mushroom-tiers/', 'culture-bank': 'bank-', setup: 'setup-', 'starter-lab': 'starter-', 'grow-methods': 'grow-', process: 'process-', syringe: 'syringe-' };
// Pages where an in-page link should scroll instead of re-rendering.
const documentRoutes = new Set(['learn', 'lab', 'oyster-guide', 'mushroom-tiers', 'culture-bank', 'setup', 'starter-lab', 'grow-methods', 'process', 'syringe']);

function getRoute() {
  let hash = location.hash.slice(1);
  if (legacyHashes[hash]) {
    hash = legacyHashes[hash];
    history.replaceState(null, '', '#' + hash);
  }
  const [route, anchor] = hash.split('/');
  return [Object.hasOwn(routeData, route) ? route : 'home', anchor];
}

const anchorTarget = (route, anchor) => anchor ? document.getElementById((anchorPrefix[route] ?? 'batch-') + anchor) : null;

function focusTarget(target) {
  const heading = target.matches('h1, h2, h3') ? target
    : target.matches('details') ? target.querySelector('summary') : target.querySelector('h2, h3') ?? target;
  if (!heading.matches('summary') && !heading.hasAttribute('tabindex')) heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  target.scrollIntoView();
}

// Table of contents: highlight the section currently under the header.
let tocTargets = [];
function setupToc(route) {
  const toc = view.querySelector('.toc');
  tocTargets = toc ? [...toc.querySelectorAll('a')].map(item => [anchorTarget(route, item.hash.split('/')[1]), item]).filter(([target]) => target) : [];
  updateToc();
}
let currentTocLink = null;
const wideLayout = matchMedia('(min-width: 1100px)');
// Everything above this line on screen is covered by the sticky header (and the contents bar on narrow screens).
function stickyOffset() {
  const header = document.querySelector('.header').getBoundingClientRect().bottom;
  const toc = !wideLayout.matches && view.querySelector('.toc');
  return Math.max(header, toc ? toc.getBoundingClientRect().bottom : 0) + 24;
}
function updateToc() {
  if (!tocTargets.length) return;
  const offset = stickyOffset();
  let current = tocTargets[0][1];
  for (const [target, item] of tocTargets) {
    if (target.getBoundingClientRect().top - offset <= 0) current = item;
    else break;
  }
  if (current === currentTocLink) return;
  currentTocLink = current;
  for (const [, item] of tocTargets) {
    if (item === current) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  }
  const row = current.closest('.toc-list');
  if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: current.offsetLeft - row.clientWidth / 2 + current.clientWidth / 2 });
}
let tocFrame = 0;
window.addEventListener('scroll', () => {
  if (tocFrame) return;
  tocFrame = requestAnimationFrame(() => { tocFrame = 0; updateToc(); });
}, { passive: true });

function render({ navigate = false, message = '', batchId = '' } = {}) {
  const [route, anchor] = getRoute();
  const isHome = route === 'home';
  view.hidden = isHome;
  home.hidden = !isHome;
  document.querySelectorAll('.header a, .footer a').forEach(item => {
    if (item.hash === '#' + route) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  currentTocLink = null;
  if (!isHome) {
    const [title, intro] = routeData[route];
    const group = groupOf(route);
    view.innerHTML = `<header class="page-head"><p class="crumbs"><a href="#home">Home</a>${group ? `<span aria-hidden="true">/</span><span>${group}</span>` : ''}</p><h1 tabindex="-1">${title}</h1><p class="page-intro">${intro}</p></header>` +
      (route === 'grows' ? '<p class="status" role="status"></p>' : '') + renderContent(route);
    if (message) view.querySelector('.status').textContent = message;
    view.querySelectorAll('[data-tool]').forEach(refreshAnyTool);
    if (route === 'purchase') refreshPurchasePage(view, state.purchaseQuantities);
    if (route === 'culture-bank') initLifeChart(view);
  } else {
    tocTargets = [];
  }
  document.title = isHome ? 'The Mushroom Lab | Home cultivation field guide' : routeData[route][0] + ' | The Mushroom Lab';
  if (batchId) {
    const record = document.getElementById('batch-' + batchId);
    record?.querySelector('details')?.setAttribute('open', '');
    record?.querySelector('summary')?.focus();
  }
  if (navigate) {
    const target = anchorTarget(route, anchor);
    if (target) {
      if (target.matches('details')) target.open = true;
      focusTarget(target);
    } else {
      (isHome ? home.querySelector('h1') : view.querySelector('h1'))?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  if (!isHome) setupToc(route);
}

function refreshAnyTool(form) {
  if (form.dataset.tool === 'bank') refreshBankPlan(form);
  else refreshTool(form);
}

function persist() {
  if (saveState(state)) return '';
  return ' Browser storage is unavailable. Changes will last until you close or reload this page.';
}

function redrawBank(message = '', focusId = '') {
  const tracker = view.querySelector('[data-bank-tracker]');
  if (!tracker) return;
  tracker.outerHTML = bankTracker(state, message);
  const status = view.querySelector('[data-bank-status]');
  const focus = focusId ? document.getElementById('bank-entry-' + focusId) : null;
  (focus?.querySelector('h3') ?? status)?.focus({ preventScroll: Boolean(focus) });
}

view.addEventListener('input', event => {
  if (event.target.form?.dataset.tool) refreshAnyTool(event.target.form);
  if (event.target.form?.hasAttribute('data-tier-filters')) filterMushroomTiers(event.target.form);
  if (event.target.form?.hasAttribute('data-purchase-filters') || event.target.hasAttribute('data-purchase-only')) {
    refreshPurchasePage(view, state.purchaseQuantities);
  }
});

view.addEventListener('change', event => {
  const { dataset, checked } = event.target;
  if (dataset.purchaseSelect || dataset.purchaseQuantity) {
    updatePurchaseQuantity(event.target, state.purchaseQuantities);
    refreshPurchasePage(view, state.purchaseQuantities, { filter: Boolean(dataset.purchaseSelect) });
    const notice = persist();
    if (notice) view.querySelector('[data-purchase-total]').textContent += notice;
  }
  if (dataset.read) {
    state.read[dataset.read] = checked;
    event.target.closest('.learn-card')?.classList.toggle('is-read', checked);
    const progress = document.querySelector('#read-progress');
    if (progress) {
      progress.value = readCount();
      document.querySelector('#read-count').textContent = progress.value + ' of ' + totalCards + ' cards marked read';
    }
    persist();
  }
  if ('shop' in dataset) {
    state.shopping[dataset.shop] = checked;
    persist();
  }
  if (dataset.task) {
    const today = localDate();
    state.tasks[today] ??= {};
    state.tasks[today][dataset.task] = checked;
    const progress = document.querySelector('#task-progress');
    progress.value = view.querySelectorAll('[data-task]:checked').length;
    document.querySelector('#task-count').textContent = progress.value + ' of ' + progress.max + ' tasks complete';
    persist();
  }
});

view.addEventListener('submit', event => {
  const form = event.target;
  event.preventDefault();
  if (form.dataset.tool) return refreshAnyTool(form);
  if (form.dataset.form === 'bank') {
    const [message, id] = submitBank(form, state);
    return redrawBank(message + (id ? persist() : ''), id);
  }
  if (!form.dataset.form) return;
  const message = submitJournal(form, state);
  if (message.endsWith('added.') || message.endsWith('updated.') || message.endsWith('saved.')) {
    render({ message: message + persist(), batchId: form.dataset.id ?? state.grows[0].id });
  } else {
    view.querySelector('.status').textContent = message;
  }
});

// "Add to my shopping list" buttons, on guide pages and the home page.
function addItemsFrom(itemsButton) {
  const added = addItems(itemsButton.dataset.addItems, state.purchaseQuantities);
  const notice = persist();
  itemsButton.closest('.grow-kit, .decision-card, section').querySelector('[data-items-status]').innerHTML = (added
    ? `Added ${added} ${added === 1 ? 'item' : 'items'} to your shopping list. `
    : 'Already on your shopping list. ') + '<a href="#purchase">Open the shopping list</a>' + notice;
}
home.addEventListener('click', event => {
  const itemsButton = event.target.closest('[data-add-items]');
  if (itemsButton) addItemsFrom(itemsButton);
});

view.addEventListener('click', event => {
  const itemsButton = event.target.closest('[data-add-items]');
  if (itemsButton) {
    addItemsFrom(itemsButton);
    return;
  }
  if (event.target.closest('[data-add-kit]')) {
    const added = addStarterKit(state.purchaseQuantities);
    const notice = persist();
    view.querySelector('[data-kit-status]').innerHTML = (added
      ? `Added ${added} ${added === 1 ? 'item' : 'items'} to your shopping list. `
      : 'Everything was already on your shopping list. ') + '<a href="#purchase">Open the shopping list</a>' + notice;
    return;
  }
  const bankButton = event.target.closest('[data-bank-action]');
  if (bankButton) {
    const result = bankAction(bankButton, state, window.confirm.bind(window));
    if (result) redrawBank(result[0] + persist(), result[1]);
    return;
  }
  const button = event.target.closest('[data-remove-grow], [data-remove-flush]');
  if (!button) return;
  if (button.dataset.removeGrow && window.confirm('Delete this batch and all its harvest entries?')) {
    state.grows = state.grows.filter(grow => grow.id !== button.dataset.removeGrow);
    render({ message: 'Batch deleted.' + persist() });
  }
  if (button.dataset.removeFlush && window.confirm('Remove this harvest entry?')) {
    const grow = state.grows.find(batch => batch.id === button.dataset.id);
    grow.harvests = grow.harvests.filter(flush => flush.id !== button.dataset.removeFlush);
    render({ message: 'Harvest removed.' + persist(), batchId: grow.id });
  }
});

// Site menu
const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-menu');
function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
}
menuButton.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.hidden && !event.target.closest('.header')) setMenu(false);
});

window.addEventListener('hashchange', event => {
  setMenu(false);
  if (location.hash === '#main') return;
  const [route, anchor] = getRoute();
  const previousRoute = new URL(event.oldURL).hash.slice(1).split('/')[0];
  if (documentRoutes.has(route) && route === previousRoute) {
    const target = anchorTarget(route, anchor);
    if (target && !target.hidden) {
      if (target.matches('details')) target.open = true;
      focusTarget(target);
    } else {
      view.querySelector('h1').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }
  render({ navigate: true });
});
render({ navigate: Boolean(location.hash) });
