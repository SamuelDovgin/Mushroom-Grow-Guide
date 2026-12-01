import { modules, sources, species, suppliers, labTopics } from './content.js';
import { initialState, saveState, localDate, renderGrows, renderCalendar, submitJournal } from './journal.js';
import { calculators, cooking, finder, link, refreshTool } from './tools.js';
import { labPage } from './lab.js';
import { oysterGuide } from './oyster-guide.js';
import { filterMushroomTiers, mushroomTierPage } from './mushroom-tiers.js';
import { purchasePage, refreshPurchasePage, updatePurchaseQuantity } from './purchase.js';

const state = initialState();
state.purchaseQuantities ??= {};
const home = document.querySelector('#home');
const view = document.querySelector('#view');
const cardIds = modules.flatMap(([id,,cards]) => cards.map((_,i) => id + '-' + (i+1)));
const totalCards = cardIds.length;
const readCount = () => cardIds.filter(id => state.read[id]).length;
document.querySelector('.section-head a[href="#learn"]').textContent = `Browse all ${totalCards} cards`;
const paths = [
  ['start', 'Start growing', 'Compare beginner kits and set up your first block.', '✿'],
  ['purchase', 'Shop cultivation supplies', 'Compare product prices and build a shopping list for your setup.', '▤'],
  ['mushroom-tiers', 'Mushroom tier list', 'Compare varieties by ease, harvest reliability, flavor, and what growers recommend.', '≋'],
  ['fundamentals', 'Understand mushrooms', 'Learn the life cycle and the terms growers use.', '◌'],
  ['environment', 'Set up your growing space', 'Get temperature, humidity, and airflow working together.', '◒'],
  ['recipes', 'Make your own grow bags', 'Try a bucket or scale a substrate recipe.', '▥'],
  ['lab', 'Cultivation Lab', 'Keep a culture library, make agar and use your Instant Pot.', '◉'],
  ['oyster-guide', 'Grow blue oysters from one syringe', 'Keep a backup culture and compare three small fruiting blocks.', '◌'],
  ['troubleshoot', 'Troubleshoot a grow', 'Diagnose stalled fruiting and check for contamination.', '⌕'],
  ['equipment', 'Build a growing system', 'Choose equipment and stagger batches for repeat harvests.', '▤']
];
document.querySelector('#paths').innerHTML = paths.map(([route, title, description, symbol]) =>
  `<a class="path" href="#${route}"><span class="path-symbol" aria-hidden="true">${symbol}</span><h3>${title}</h3><p>${description}</p></a>`).join('');

const routeData = {
  start: ['Start here', 'Buy one fully colonized kit, set it up, and learn from your first harvest.'],
  learn: ['The learning guide', `Explore ${totalCards} questions from buying a kit through planning repeat harvests.`],
  fundamentals: ['Understand mushrooms', 'The life cycle, the growing material, and the terms you’ll see in every guide.'],
  environment: ['Set up your growing space', 'Know what to do when your kit arrives and what to watch for each day.'],
  harvest: ['Harvest and yield', 'Know when to pick, how to try a second flush, and how to measure your harvest.'],
  species: ['Species guide', 'Compare common culinary mushrooms before choosing a kit or an outdoor project.'],
  'mushroom-tiers': ['Mushroom tier list', 'Compare S–F rankings for home growing. Open any mushroom to see how it grows, what it tastes like, and what you can expect from a harvest.'],
  suppliers: ['Compare starter kits', 'Prices in USD are snapshots from vendor listings checked November 30, 2026. Check the listing for current stock and shipping at checkout.'],
  purchase: ['Cultivation shopping list', 'Compare kits, cultures, media, substrate, equipment, and harvest supplies. Add what you need to estimate your cost.'],
  recipes: ['Cultivation recipes', 'Start with a published protocol for the species, spawn, and substrate you plan to use.'],
  lab: ['Cultivation Lab', 'Buy a gourmet culture once. Preserve it, prepare fresh media, and grow successive batches with a small home lab.'],
  'oyster-guide': ['Grow blue oysters from one syringe', 'Save a master culture, expand grain spawn, and compare hardwood, coir and soy hull blocks.'],
  troubleshoot: ['Troubleshooting', 'Check symptoms against your kit instructions and change one condition at a time.'],
  equipment: ['Equipment and planning', 'Start with what you have and add equipment as your grows get more consistent.'],
  grows: ['My grows', 'Keep track of active batches, harvest weights, and growing costs.'],
  calendar: ['Care calendar', 'Today’s tasks and harvest windows for your active batches.'],
  calculators: ['Growing calculators', 'Scale substrate recipes, estimate grain spawn expansion, and compare harvest cost and biological efficiency.'],
  cooking: ['Cook your harvest', 'Enter your fresh mushroom weight to scale a simple skillet recipe.'],
  resources: ['Sources and reading', 'University extension guides, supplier directions, and community experiences.'],
  finder: ['Find your growing method', 'Choose your priorities, budget, and growing temperature.']
};

const routeLink = route => `<a class="chip" href="#${route}">${routeData[route][0]}</a>`;
const section = (title, html) => `<section class="block"><h2>${title}</h2>${html}</section>`;

function cards(route) {
  return modules.filter(([id]) => route === 'learn' || id === route).map(([id, title, entries]) =>
    `<section class="block" id="module-${id}"><h2>${title}</h2><div class="stack">${entries.map(([question, answer, details, refs, extra], index) => {
      const cardId = id + '-' + (index + 1);
      return `<article class="card" id="card-${cardId}">
        <details><summary><h3>${question}</h3></summary>
          <div class="card-body"><p>${details}</p>
            ${refs.length ? '<p class="help">Sources · ' + refs.map(link).join(' · ') + '</p>' : ''}
            ${extra ? routeLink(extra) : ''}
            <label class="inline"><input type="checkbox" data-read="${cardId}" ${state.read[cardId] ? 'checked' : ''}> Mark as read</label>
          </div>
        </details><p>${answer}</p>
      </article>`;
    }).join('')}</div></section>`).join('');
}

function shopping() {
  const items = ['Choose a ready-to-fruit oyster kit', 'Confirm the strain suits your room temperature', 'Check whether the kit includes a mister', 'Set aside a washable tray and a kitchen scale'];
  return `<div class="two">
    <section class="panel"><h2>First-grow checklist</h2><div class="stack">${items.map((item, index) =>
      `<label class="inline"><input type="checkbox" data-shop="${index}" ${state.shopping[index] ? 'checked' : ''}> ${item}</label>`).join('')}</div></section>
    <section class="panel"><h2>From delivery to harvest</h2><p><strong>Day 1</strong> Read the directions and activate the kit.</p><p><strong>Each day</strong> Check the fruiting opening, mist as directed, and look for pins.</p><p><strong>About weeks 1–3</strong> Check caps daily and harvest when mature.</p><p class="chips">${routeLink('suppliers')}${routeLink('purchase')}${routeLink('environment')}${routeLink('harvest')}${routeLink('mushroom-tiers')}</p></section></div>`;
}

function renderContent(route) {
  switch (route) {
    case 'start': return shopping() + cards(route);
    case 'learn':
      return `<div class="panel"><p id="read-count">${readCount()} of ${totalCards} cards marked read</p>
        <progress id="read-progress" aria-label="Learning progress" value="${readCount()}" max="${totalCards}"></progress>
        <div class="chips">${modules.map(([id, title]) => `<a class="chip" href="#learn/${id}">${title}</a>`).join('')}</div></div>` + cards(route);
    case 'species':
      return `<p class="tier-route-link"><a class="button" href="#mushroom-tiers">Compare the mushroom tiers</a></p>` + '<div class="grid">' + species.map(([title, scientific, description]) =>
        `<article class="panel"><h2>${title}</h2><p><i>${scientific}</i></p><p>${description}</p></article>`).join('') + '</div>' +
        section('Species references', '<p>' + link('utah') + ' · ' + link('cornell') + '</p>');
    case 'mushroom-tiers': return mushroomTierPage();
    case 'purchase': return purchasePage(state.purchaseQuantities);
    case 'suppliers':
      return '<p class="purchase-entry">' + routeLink('purchase') + '</p><div class="grid">' + suppliers.map(([key, role, price, description]) =>
        `<article class="panel"><p class="eyebrow">${role}</p><h2>${sources[key][0].split(' · ')[0]}</h2><p class="price">${price}</p><p>${description}</p><p>${link(key)}</p></article>`).join('') + '</div>';
    case 'grows': return renderGrows(state) + cards(route);
    case 'calendar': return renderCalendar(state);
    case 'calculators': return calculators();
    case 'cooking': return cooking() + cards(route);
    case 'finder': return finder();
    case 'resources':
      return '<ul class="stack panel">' + Object.keys(sources).map(key => '<li>' + link(key) + '</li>').join('') + '</ul>';
    case 'lab': return '<p class="purchase-entry">' + routeLink('purchase') + '</p>' + labPage(link, routeLink);
    case 'oyster-guide': return oysterGuide();
    case 'equipment': return '<p class="purchase-entry">' + routeLink('purchase') + '</p>' + cards(route);
    case 'recipes':
      return `<div class="grid">
        <article class="panel"><h2>Hardwood-chip oyster bucket</h2><p>Start with a bucket, hardwood chips, and purchased spawn. Allow several weeks for colonization and fruiting.</p><p>${link('bucket')}</p></article>
        <article class="panel"><h2>Straw oyster bags</h2><p>Follow the extension protocol for preparing straw and using purchased spawn. Allow several weeks from setup.</p><p>${link('straw')}</p></article>
        <article class="panel"><h2>Low-tech pellet blocks</h2><p>Follow the kit’s supplied instructions for eight PoHu oyster blocks. Check colonization before fruiting.</p><p>${link('pellet')}</p></article></div>` + '<div class="panel block"><h2>Ready to make cultures and substrate?</h2><p>Scale three blue oyster block recipes or visit the Cultivation Lab for agar, Instant Pot media and grain spawn.</p><p class="chips"><a class="chip" href="#oyster-guide/recipes">Blue oyster block recipes</a>' + routeLink('lab') + '</p></div>' + cards(route);
    default: return cards(route);
  }
}

function getRoute() {
  const [route, anchor] = location.hash.slice(1).split('/');
  return [Object.hasOwn(routeData, route) ? route : 'home', anchor];
}

function render({ navigate = false, message = '', batchId = '' } = {}) {
  const [route, anchor] = getRoute();
  const isHome = route === 'home';
  view.hidden = isHome;
  home.hidden = !isHome;
  document.querySelectorAll('nav a').forEach(item => {
    if (item.hash === '#' + route) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  if (!isHome) {
    const [title, intro] = routeData[route];
    view.innerHTML = `<header class="page-head"><p class="eyebrow"><a href="#home">FIELD GUIDE</a></p><h1 tabindex="-1">${title}</h1><p>${intro}</p></header>` +
      (route === 'grows' ? '<p class="status" role="status"></p>' : '') + renderContent(route);
    if (message) view.querySelector('.status').textContent = message;
    view.querySelectorAll('[data-tool]').forEach(refreshTool);
    if (route === 'purchase') refreshPurchasePage(view, state.purchaseQuantities);
  }
  document.title = isHome ? 'The Mushroom Lab | Home cultivation field guide' : routeData[route][0] + ' | The Mushroom Lab';
  if (batchId) {
    const record = document.getElementById('batch-' + batchId);
    record?.querySelector('details')?.setAttribute('open', '');
    record?.querySelector('summary')?.focus();
  }
  if (navigate) {
    const anchorPrefix = { learn: 'module-', lab: 'lab-', 'oyster-guide': 'oyster-', 'mushroom-tiers': 'mushroom-tiers/' }[route] ?? 'batch-';
    const target = anchor && document.getElementById(anchorPrefix + anchor);
    if (target) target.scrollIntoView();
    else {
      (isHome ? home.querySelector('h1') : view.querySelector('h1'))?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
}

function persist() {
  if (saveState(state)) return '';
  return ' Browser storage is unavailable. Changes will last until you close or reload this page.';
}

view.addEventListener('input', event => {
  if (event.target.form?.dataset.tool) refreshTool(event.target.form);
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
  if (form.dataset.tool) return refreshTool(form);
  if (!form.dataset.form) return;
  const message = submitJournal(form, state);
  if (message.endsWith('added.') || message.endsWith('updated.') || message.endsWith('saved.')) {
    render({ message: message + persist(), batchId: form.dataset.id ?? state.grows[0].id });
  } else {
    view.querySelector('.status').textContent = message;
  }
});

view.addEventListener('click', event => {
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

window.addEventListener('hashchange', event => {
  if (location.hash === '#main') return;
  const [route, anchor] = getRoute();
  const previousRoute = new URL(event.oldURL).hash.slice(1).split('/')[0];
  if ((route === 'mushroom-tiers' || route === 'oyster-guide') && route === previousRoute) {
    const prefix = route === 'oyster-guide' ? 'oyster-' : 'mushroom-tiers/';
    const target = document.getElementById(prefix + anchor);
    if (target && !target.hidden) {
      const heading = target.querySelector('h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      target.scrollIntoView();
    } else {
      view.querySelector('h1').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }
  render({ navigate: true });
});
render({ navigate: Boolean(location.hash) });
