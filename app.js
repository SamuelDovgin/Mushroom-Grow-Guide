// Puts pages on screen and wires their events. Page HTML comes from pages.js; routes from site.js.
import { initialState, saveState, localDate, submitJournal, displayDate, growForm } from './journal.js';
import { refreshTool } from './tools.js';
import { copyGrainTool } from './grain-hydration.js';
import { filterPapers } from './paper-archive.js';
import { filterMushroomTiers } from './mushroom-tiers.js';
import { refreshPurchasePage, updatePurchaseQuantity, refreshListSums, stillNeeded, refreshGear } from './purchase.js';
import { refreshSabTotal } from './still-air-box.js';
import { sortRankList, showPath } from './storage-paths.js';
import { refreshBankPlan, submitBank, bankAction, bankTracker } from './bank-log.js';
import { initLifeChart } from './culture-bank.js';
import { initEnergyPage } from './substrate-energy.js';
import { addItems } from './cart.js';
import { homePage } from './home.js';
import { applyPlanAction } from './today.js';
import { applyGrowAction, applyPrepTick } from './planner.js';
import { applyTrialAction } from './trials.js';
import { backupJson, backupFileName, parseBackup } from './records.js';
import { routeData, siteMap, primaryNav, navLabel, groupOf, groupHome, parseHash, anchorPrefix, documentRoutes } from './site.js';
import { renderPage, cardIds, readCount } from './pages.js';
import { parsePlace, lastKey } from './resume.js';

const state = initialState();
state.purchaseQuantities ??= {};
state.bank ??= [];
const home = document.querySelector('#home');
const view = document.querySelector('#view');
const totalCards = cardIds.length;

/* ---------- Menus ---------- */
const mapLinks = routes => '<ul>' + routes.map(route => `<li><a href="#${route}">${navLabel(route)}</a></li>`).join('') + '</ul>';
document.querySelector('.primary-nav').innerHTML = primaryNav.map(([route, label]) => `<a href="#${route}">${label}</a>`).join('');
document.querySelector('.site-menu-inner').innerHTML = `<div class="menu-group"><p class="menu-group-title">Home</p><ul><li><a href="#home">Home</a></li></ul></div>` +
  siteMap.map(([group, routes]) => `<div class="menu-group"><p class="menu-group-title">${group}</p>${mapLinks(routes)}</div>`).join('');
document.querySelector('.footer-map').innerHTML = siteMap.map(([group, routes]) =>
  `<div><p class="menu-group-title">${group}</p>${mapLinks(routes)}</div>`).join('');

function renderHome() {
  home.innerHTML = homePage(state);
}

/* ---------- Routing ---------- */
function getRoute() {
  const [route, anchor, redirected] = parseHash(location.hash.slice(1));
  if (redirected) history.replaceState(history.state, '', '#' + redirected);
  return [route, anchor];
}

const anchorTarget = (route, anchor) => anchor ? document.getElementById((anchorPrefix[route] ?? '') + anchor) : null;

// Opens every fold around an element, so a link to a card inside a closed fold (a finished batch in My grows, a field
// in a card's fold) has something to scroll to.
function openAround(element) {
  for (let fold = element?.parentElement?.closest('details'); fold; fold = fold.parentElement?.closest('details')) fold.open = true;
}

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

// The route on screen, so a redraw can tell that the page stays My grows.
let shownRoute = '';
function render({ navigate = false, message = '', batchId = '', focus = '' } = {}) {
  const [route, anchor] = getRoute();
  const isHome = route === 'home';
  // A redraw of My grows, after a move or a save, keeps every card's fold that was open (a batch's Details and Edit
  // batch, a vault card's Next check and history) open. Edit batch inside it closes, as do the other folds, unless
  // what gets focus below is in one.
  const keepOpen = route === 'grows' && shownRoute === 'grows' ? [...view.querySelectorAll('details.planner-more[open]')].map(fold => fold.id) : [];
  shownRoute = route;
  view.hidden = isHome;
  home.hidden = !isHome;
  const group = groupOf(route);
  document.querySelectorAll('.header a, .footer a').forEach(item => {
    const target = item.hash.slice(1);
    // A group's name in the top bar marks every page in that group. "Today" names one page, so it marks only that page.
    const current = target === route || (item.closest('.primary-nav') && target === groupHome[group] && item.textContent === group);
    if (current) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  currentTocLink = null;
  if (!isHome) {
    const [title, intro, , checked] = routeData[route];
    const landing = groupHome[group];
    view.innerHTML = `<header class="page-head"><p class="crumbs"><a href="#home">Home</a>${group && landing !== route ? `<span aria-hidden="true">/</span><a href="#${landing}">${group}</a>` : ''}</p><h1 tabindex="-1">${title}</h1><p class="page-intro">${intro}</p>${checked ? `<p class="checked-line">Last checked against the plan ${displayDate(checked)} · <a href="#decision-log">Decision log</a></p>` : ''}</header>` +
      '<p class="status" role="status" data-page-status></p>' + renderPage(route, state);
    if (message) view.querySelector('[data-page-status]').textContent = message;
    for (const id of keepOpen) {
      const fold = document.getElementById(id);
      if (fold) fold.open = true;
    }
    view.querySelectorAll('[data-tool]').forEach(refreshAnyTool);
    if (route === 'purchase') refreshPurchasePage(view, state.purchaseQuantities);
    if (route === 'culture-bank') initLifeChart(view);
    if (route === 'substrate-energy') initEnergyPage(view, state);
  } else {
    tocTargets = [];
    renderHome();
  }
  document.title = isHome ? 'The Mushroom Lab | Home cultivation field guide' : routeData[route][0] + ' | The Mushroom Lab';
  if (batchId) {
    // On the batch's card, a planner move, an edit or a new batch focuses its heading, the weigh-out sheet its Save
    // button, a harvest the harvest log, and a move whose message sends you to Edit batch that fold's button. The folds
    // around what gets focus open too, Finished and lost included.
    const target = document.getElementById('batch-' + batchId)?.querySelector(focus || '.planner-harvests > summary');
    openAround(target);
    target?.focus();
  }
  if (navigate) {
    const target = anchorTarget(route, anchor);
    if (target) {
      if (target.matches('details')) target.open = true;
      openAround(target);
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
  else refreshTool(form, state);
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

/* ---------- Run sheet, trials, backup, printing ---------- */
function rerender(message, focusSelector) {
  const y = window.scrollY;
  render({ message });
  window.scrollTo(0, y);
  if (focusSelector) view.querySelector(focusSelector)?.focus({ preventScroll: true });
}

function planAction(action) {
  const message = applyPlanAction(state, action);
  if (!message) return;
  rerender(message + persist());
}

function trialAction(action) {
  const [message, id] = applyTrialAction(state, action);
  rerender(message + (message ? persist() : ''), id ? `#trial-${id} h3` : '');
}

function saveBackup() {
  state.backupAt = localDate();
  const notice = persist();
  const blob = new Blob([backupJson(state)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = backupFileName();
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  rerender(`Backup file saved as ${backupFileName()}. Keep it somewhere that is backed up.` + notice);
}

function loadBackup(input) {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const [restored, exportedAt] = parseBackup(String(reader.result));
      const when = exportedAt ? ' saved ' + new Date(exportedAt).toLocaleString() : '';
      if (!window.confirm(`Replace everything saved in this browser with the backup${when}? This can’t be undone.`)) { input.value = ''; return; }
      for (const key of Object.keys(state)) delete state[key];
      Object.assign(state, restored);
      rerender('Backup restored.' + persist());
    } catch (error) {
      view.querySelector('[data-page-status]').textContent = error.message;
      input.value = '';
    }
  };
  reader.readAsText(file);
}

function printCard(id) {
  document.body.dataset.print = id;
  const clear = () => { delete document.body.dataset.print; window.removeEventListener('afterprint', clear); };
  window.addEventListener('afterprint', clear);
  window.print();
  setTimeout(clear, 1000);
}

/* ---------- Events ---------- */
view.addEventListener('input', event => {
  if (event.target.form?.hasAttribute('data-sab-shopping')) refreshSabTotal(event.target.form);
  if (event.target.form?.dataset.tool) refreshAnyTool(event.target.form);
  if (event.target.form?.hasAttribute('data-tier-filters')) filterMushroomTiers(event.target.form);
  if (event.target.form?.hasAttribute('data-paper-filters')) filterPapers(event.target.form);
  if (event.target.form?.hasAttribute('data-purchase-filters') || event.target.hasAttribute('data-purchase-only')) {
    refreshPurchasePage(view, state.purchaseQuantities);
  }
});

view.addEventListener('change', event => {
  const { dataset, checked } = event.target;
  if (dataset.planDate) return planAction({ date: [dataset.planDate, event.target.value] });
  if (dataset.trialArm) {
    const [id, arm] = dataset.trialArm.split(':');
    return trialAction({ arm: [id, arm, event.target.value] });
  }
  if (dataset.trialResult) { applyTrialAction(state, { result: [dataset.trialResult, event.target.value] }); persist(); return; }
  if ('backupLoad' in dataset) return loadBackup(event.target);
  if ('storeStart' in dataset) {
    state.storeStart = event.target.value;
    persist();
    showPath(view, state.storeStart);
    return;
  }
  if ('storeSort' in dataset) {
    state.storeSort = event.target.value;
    persist();
    sortRankList(view, state.storeSort);
    return;
  }
  if ('listVariant' in dataset) {
    state.listVariant = event.target.value;
    persist();
    render();
    view.querySelector('[data-list-variant]:checked')?.focus({ preventScroll: true });
    return;
  }
  if (dataset.have) {
    state.have[dataset.have] = checked;
    persist();
    // The same item can be ticked in Your list and in Best buys, so keep every copy in step.
    for (const box of view.querySelectorAll('[data-have]')) if (box.dataset.have === dataset.have) box.checked = checked;
    refreshListSums(view, state);
    refreshGear(view, state);
    return;
  }
  if ('listHideHave' in dataset) {
    state.listHideHave = checked;
    persist();
    view.querySelector('#purchase-lists')?.classList.toggle('hide-have', checked);
    return;
  }
  if (dataset.purchaseSelect || dataset.purchaseQuantity) {
    updatePurchaseQuantity(event.target, state.purchaseQuantities);
    refreshPurchasePage(view, state.purchaseQuantities, { filter: Boolean(dataset.purchaseSelect) });
    const notice = persist();
    if (notice) view.querySelector('[data-purchase-total]').textContent += notice;
  }
  if (dataset.shop) {
    state.shopping[dataset.shop] = checked;
    const group = event.target.closest('[data-checklist]');
    if (group) group.querySelector('[data-check-count]').textContent = `${group.querySelectorAll('[data-shop]:checked').length} of ${group.querySelectorAll('[data-shop]').length} ready`;
    persist();
  }
  if (dataset.read) {
    state.read[dataset.read] = checked;
    event.target.closest('.learn-card')?.classList.toggle('is-read', checked);
    const progress = document.querySelector('#read-progress');
    if (progress) {
      progress.value = readCount(state);
      document.querySelector('#read-count').textContent = progress.value + ' of ' + totalCards + ' cards marked read';
    }
    persist();
  }
  // A tick on a prep list in My grows saves with its batch.
  if (dataset.prep) {
    if (applyPrepTick(state, { id: dataset.id, step: dataset.prep, checked })) persist();
    return;
  }
  // A batch form shows the fields of its method's kind, so a new Method redraws it with what was typed, and a field the
  // new kind doesn't show goes, carrying nothing into the save.
  const growFormElement = event.target.name === 'method' ? event.target.closest('form[data-form="grow"]') : null;
  if (growFormElement) {
    const grow = state.grows.find(batch => batch.id === growFormElement.dataset.id);
    const holder = document.createElement('div');
    holder.innerHTML = growForm(state, grow, Object.fromEntries(new FormData(growFormElement)));
    const redrawn = holder.firstElementChild;
    growFormElement.replaceWith(redrawn);
    redrawn.querySelector('[name="method"]').focus();
    return;
  }
  if (dataset.task) {
    const today = localDate();
    state.tasks[today] ??= {};
    state.tasks[today][dataset.task] = checked;
    const progress = document.querySelector('#task-progress');
    if (progress) {
      progress.value = view.querySelectorAll('[data-task]:checked').length;
      document.querySelector('#task-count').textContent = progress.value + ' of ' + progress.max + ' tasks complete';
    }
    persist();
  }
});

// Where focus lands on the batch's card after a My grows form saves: the weigh-out's Save button, the card's heading
// after an edit or a new batch, and otherwise (a harvest) the harvest log.
const focusAfterSave = { weigh: '[data-form="weigh"] button', grow: 'h3' };

view.addEventListener('submit', event => {
  const form = event.target;
  event.preventDefault();
  if (form.dataset.tool) return refreshAnyTool(form);
  if ('planForm' in form.dataset) return planAction({ arrival: new FormData(form).get('arrival') });
  if (form.dataset.form === 'bank') {
    const [message, id] = submitBank(form, state);
    return redrawBank(message + (id ? persist() : ''), id);
  }
  if (!form.dataset.form) return;
  const message = submitJournal(form, state);
  if (message.endsWith('added.') || message.endsWith('updated.') || message.endsWith('saved.')) {
    render({ message: message + persist(), batchId: form.dataset.id ?? state.grows[0].id, focus: focusAfterSave[form.dataset.form] ?? '' });
  } else {
    view.querySelector('[data-page-status]').textContent = message;
  }
});

// "Add to my shopping list" buttons, on guide pages and the home page.
function addItemsFrom(itemsButton) {
  const added = addItems(itemsButton.dataset.addItems, state.purchaseQuantities);
  const notice = persist();
  itemsButton.closest('.grow-kit, .decision-card, .order-list, .kit, section').querySelector('[data-items-status]').innerHTML = (added
    ? `Added ${added} ${added === 1 ? 'item' : 'items'} to your shopping list. `
    : 'Already on your shopping list. ') + '<a href="#purchase">Open the shopping list</a>' + notice;
}
home.addEventListener('click', event => {
  const itemsButton = event.target.closest('[data-add-items]');
  if (itemsButton) addItemsFrom(itemsButton);
});

view.addEventListener('click', event => {
  const grainCopy = event.target.closest('[data-grain-copy]');
  if (grainCopy) return copyGrainTool(grainCopy);
  const itemsButton = event.target.closest('[data-add-items]');
  if (itemsButton) {
    addItemsFrom(itemsButton);
    return;
  }
  if (event.target.closest('[data-list-add]')) {
    let added = 0;
    for (const row of stillNeeded(state)) {
      if (state.purchaseQuantities[row.id]) continue;
      state.purchaseQuantities[row.id] = row.qty;
      added += 1;
    }
    const notice = persist();
    refreshPurchasePage(view, state.purchaseQuantities);
    view.querySelector('[data-list-status]').textContent = (added ? `Added ${added} ${added === 1 ? 'item' : 'items'} to My list, further down the page.` : 'Everything you still need is already on My list.') + notice;
    return;
  }
  const cardsToggle = event.target.closest('[data-cards]');
  if (cardsToggle) {
    const open = cardsToggle.dataset.cards === 'open';
    view.querySelectorAll('details.plan-card, details.learn-card').forEach(card => { card.open = open; });
    return;
  }
  const action = event.target.closest('[data-plan-done], [data-plan-undo], [data-plan-skip], [data-loop-done], [data-trial-start], [data-trial-finish], [data-trial-reopen], [data-trial-delete], [data-backup-save], [data-print-card]');
  if (action) {
    const d = action.dataset;
    if (d.planDone) return planAction({ done: d.planDone });
    if (d.planUndo) return planAction({ undo: d.planUndo });
    if (d.planSkip) return planAction({ skip: d.planSkip });
    if (d.loopDone) return planAction({ loop: d.loopDone });
    if (d.trialStart) return trialAction({ start: d.trialStart });
    if (d.trialFinish) return trialAction({ finish: d.trialFinish });
    if (d.trialReopen) return trialAction({ reopen: d.trialReopen });
    if (d.trialDelete && window.confirm('Delete this trial? Its batches stay in My grows.')) return trialAction({ remove: d.trialDelete });
    if ('backupSave' in d) return saveBackup();
    if (d.printCard) return printCard(d.printCard);
  }
  const bankButton = event.target.closest('[data-bank-action]');
  if (bankButton) {
    const result = bankAction(bankButton, state, window.confirm.bind(window));
    if (!result) return;
    // A vault card on My grows' board redraws the board and keeps focus on its card; the Bank log redraws its tracker.
    if (bankButton.closest('.planner-lane')) render({ message: result[0] + persist(), batchId: result[1] ? 'vault-' + result[1] : '', focus: 'h3' });
    else redrawBank(result[0] + persist(), result[1]);
    return;
  }
  // The board's one-tap moves on My grows. A move that names a source sends the one chosen in the list beside it.
  const growButton = event.target.closest('[data-grow-action]');
  if (growButton) {
    const from = growButton.closest('.planner-actions')?.querySelector('[data-grow-from]')?.value ?? '';
    const [message, batchId, focus = 'h3'] = applyGrowAction(state, { id: growButton.dataset.id, action: growButton.dataset.growAction, from });
    if (message) render({ message: message + persist(), batchId, focus });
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

/* ---------- Site menu ---------- */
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

/* ---------- Return to the source of a guide link ---------- */
// Following a link saves where you were on the page you left: the scroll position and the open cards.
// Back restores it. A link inside a page's own text also leaves a "Back to ..." button on the page
// it opens, so the way back is on screen.
history.scrollRestoration = 'manual';
const currentPage = () => home.hidden ? view : home;
const linksTo = (page, href) => [...page.querySelectorAll('a[href^="#"]')].filter(link => link.getAttribute('href') === href);
const returnBar = document.querySelector('.return-bar');
let leaving = null;

// The section under the header: the lowest element carrying one of the page's link anchors (#page/anchor, see
// anchorPrefix) that has scrolled up to the header, and how far below its top the screen begins. Found again by its
// id, it puts a reader back at the same words after the page above it has grown or shrunk.
function sectionNow() {
  const prefix = home.hidden ? anchorPrefix[parseHash(location.hash.slice(1))[0]] : '';
  if (!prefix) return {};
  const offset = stickyOffset();
  let section = null;
  let sectionTop = -Infinity;
  for (const element of view.querySelectorAll(`[id^="${prefix}"]`)) {
    // Folded away, or stuck to the screen rather than to the page, it says nothing about where on the page you are.
    if (!element.getClientRects().length || ['sticky', 'fixed'].includes(getComputedStyle(element).position)) continue;
    const { top } = element.getBoundingClientRect();
    if (top <= offset && top > sectionTop) [section, sectionTop] = [element, top];
  }
  return section ? { section: section.id, into: Math.round(-sectionTop) } : {};
}

const positionNow = () => {
  const folds = [...currentPage().querySelectorAll('details')];
  return {
    x: window.scrollX, y: window.scrollY,
    openDetails: folds.flatMap((details, index) => details.open ? [details.id || index] : []),
    folds: folds.length, ...sectionNow()
  };
};
function savePosition(extra = {}) {
  history.replaceState({ ...history.state, guidePosition: { ...positionNow(), ...extra } }, '');
}

// A browser drops history state written while a page unloads. So a reload, a tab the phone closed
// in the background, and the way back from a source on another site find their place in session storage.
// The same place goes to local storage, which outlives the tab, so a fresh open can start there (reopenPlace).
const spotKey = 'mushroom-lab-spot';
let saveTimer = 0;
function saveSpot() {
  clearTimeout(saveTimer);
  const spot = JSON.stringify({ hash: location.hash, ...positionNow() });
  // Without storage the page opens at its top.
  try { sessionStorage.setItem(spotKey, spot); } catch { /* unavailable */ }
  try { localStorage.setItem(lastKey, spot); } catch { /* unavailable */ }
}
function savedSpot() {
  try {
    const spot = parsePlace(sessionStorage.getItem(spotKey));
    return spot?.hash === location.hash ? spot : null;
  } catch {
    return null;
  }
}
window.addEventListener('pagehide', saveSpot);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveSpot(); });
// A phone can close the page without a word, so the place is also saved a moment after a scroll, a move to another
// page, or a card opening or closing.
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveSpot, 400); };
window.addEventListener('scroll', saveSoon, { passive: true });
window.addEventListener('hashchange', saveSoon);
document.addEventListener('toggle', saveSoon, true);

// A fresh open of the site goes where you last were: from the home screen, which always starts from the address it
// was added at, or from the plain address. An address that names a page, opened in a browser, goes to that page. A tab
// that reloads or comes back has a place of its own, which is found first.
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function reopenPlace() {
  if (location.hash && !installed) return null;
  let place = null;
  try {
    place = parsePlace(localStorage.getItem(lastKey));
  } catch {
    // Without storage the site opens at its home page.
  }
  if (place && place.hash !== location.hash) history.replaceState(history.state, '', place.hash || location.pathname + location.search);
  return place;
}

// The page a link opened gets a button back to the page it was followed from. Moving around inside
// that page keeps the button, one step further from the page it returns to.
function markReturn(from, route) {
  const sameRoute = from.route === route;
  const carried = sameRoute && from.returnTo;
  const returnTo = carried ? { label: carried.label, steps: carried.steps + 1 }
    : from.inText ? { label: sameRoute ? 'where you were' : navLabel(from.route), steps: 1 } : null;
  if (returnTo) history.replaceState({ ...history.state, returnTo }, '');
}

function showReturn() {
  const returnTo = history.state?.returnTo;
  returnBar.hidden = !returnTo;
  document.body.classList.toggle('has-return', Boolean(returnTo));
  if (returnTo) returnBar.querySelector('[data-return-label]').textContent = 'Back to ' + returnTo.label;
}

returnBar.addEventListener('click', event => {
  const returnTo = history.state?.returnTo;
  if (!returnTo) return;
  if (event.target.closest('[data-return-dismiss]')) {
    history.replaceState({ ...history.state, returnTo: null }, '');
    showReturn();
    currentPage().querySelector('h1')?.focus({ preventScroll: true });
  } else if (event.target.closest('[data-return]')) history.go(-returnTo.steps);
});

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  const main = document.getElementById('main');
  main.focus({ preventScroll: true });
  main.scrollIntoView();
});

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  const href = link?.getAttribute('href');
  if (!href || href === '#main' || href === location.hash || (link.target && link.target !== '_self')) return;

  const page = currentPage();
  savePosition({ href, linkIndex: linksTo(page, href).indexOf(link) });
  // Menus, tables of contents, crumbs and the home page are navigation, so they leave no button.
  leaving = {
    route: parseHash(location.hash.slice(1))[0], inText: view.contains(link) && !link.closest('nav, .page-head'),
    returnTo: history.state.returnTo, at: performance.now()
  };
});

// Where a saved position scrolls to. The section it was saved in, if the page still has it, is found again by its id,
// so a page that has grown above it, or a screen of another width, still opens in the same section. The distance
// scrolled is the fallback.
function scrolledTo(position) {
  const section = position.section ? currentPage().querySelector('#' + CSS.escape(position.section)) : null;
  if (!section?.getClientRects().length) return position.y;
  return section.getBoundingClientRect().top + window.scrollY + (position.into ?? 0);
}

function restoreGuidePosition(position) {
  const page = currentPage();
  const folds = page.querySelectorAll('details');
  // A card with no id is told apart by where it sits in the page. A page that has gained or lost a card since the save,
  // as a new version of the site can, opens only the cards that have an id.
  const sameFolds = (position.folds ?? folds.length) === folds.length;
  const opened = new Set(position.openDetails.filter(fold => sameFolds || typeof fold === 'string'));
  folds.forEach((details, index) => { details.open = opened.has(details.id || index); });
  const link = position.href ? linksTo(page, position.href)[position.linkIndex] : null;
  (link ?? page.querySelector('h1'))?.focus({ preventScroll: true });
  window.scrollTo(position.x, scrolledTo(position));
  updateToc();
}

window.addEventListener('hashchange', event => {
  setMenu(false);
  if (location.hash === '#main') return;
  const [route, anchor] = getRoute();
  const previousRoute = parseHash(new URL(event.oldURL).hash.slice(1))[0];
  // A link that was just clicked opens a new history entry, which has no saved position yet.
  const from = leaving && performance.now() - leaving.at < 1500 ? leaving : null;
  leaving = null;
  const position = history.state?.guidePosition;
  if (position) {
    if (route !== previousRoute) render();
    restoreGuidePosition(position);
    showReturn();
    return;
  }
  if (from) markReturn(from, route);
  showReturn();
  if (documentRoutes.has(route) && route === previousRoute) {
    const target = anchorTarget(route, anchor);
    if (route === 'paper-archive' && target?.hidden) {
      const filters = view.querySelector('[data-paper-filters]');
      filters.reset();
      filterPapers(filters);
    }
    if (target && !target.hidden) {
      if (target.matches('details')) target.open = true;
      openAround(target);
      focusTarget(target);
    } else {
      view.querySelector('h1').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    return;
  }
  render({ navigate: true });
});
const initialPosition = savedSpot() ?? history.state?.guidePosition ?? reopenPlace();
render({ navigate: Boolean(location.hash) && !initialPosition });
if (initialPosition) restoreGuidePosition(initialPosition);
showReturn();
