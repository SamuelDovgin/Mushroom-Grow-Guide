import { escape } from './journal.js';
import { purchaseCatalog, purchaseMethods, purchaseAdvice, priceDates, priceCheckedOn, isStale, shortDate, PRICE_MAX_DAYS } from './purchase-catalog.js';
import { orderRows, orderTotal, catalog, money } from './cart.js';
import { R } from './route.js';

// The shopping list opens on the route's first order. Everything else the guide has priced is one
// switch away, labeled optional or skip-for-now with a reason. Prices carry the date they were checked.

const products = purchaseCatalog.flatMap(([, items]) => items);
const normalize = text => text.toLowerCase().replace(/[’']/g, '');
// id → { tier: 'now' | 'later', qty } for every catalog item on the route.
const route = new Map(orderRows(['now', 'later']).filter(row => row.item).map(row => [row.id, row]));
const routeNow = [...route.values()].filter(row => row.tier === 'now');
const advice = { optional: ['fit-ok', 'Optional'], skip: ['fit-skip', 'Skip for now'] };

// What one more bucket costs after the first: a grain bag and one bucket's worth of pellets.
function nextBucketCents() {
  const grain = catalog.get('sterile-grain'), pellets = catalog.get('hardwood');
  return grain[3] + Math.round(pellets[3] * R.bucket.pelletsLb / parseFloat(pellets[2]));
}

function label(id) {
  const onRoute = route.get(id);
  if (onRoute?.tier === 'now') return `<span class="fit fit-best">On your route</span><span class="purchase-why">${onRoute.qty > 1 ? `The plan uses ${onRoute.qty}.` : 'In the first order.'}</span>`;
  if (onRoute) return '<span class="fit fit-ok">On your route, later</span><span class="purchase-why">Only if you pour your own plates.</span>';
  const [kind, why] = purchaseAdvice[id] ?? ['optional', ''];
  return `<span class="fit ${advice[kind][0]}">${advice[kind][1]}</span><span class="purchase-why">${escape(why)}</span>`;
}

function renderProduct(item, quantities) {
  const [id, name, pack, cents, retailer, url, uses, note, amazon] = item;
  const quantity = quantities[id] || 0;
  const checked = priceCheckedOn(item);
  const amazonURL = 'https://www.amazon.com/s?k=' + encodeURIComponent(amazon || name);
  return `<article class="panel purchase-item" data-product="${id}" data-uses="${uses}" data-route="${route.get(id)?.tier ?? ''}">
    <div class="purchase-item-head">
      <h3>${escape(name)}</h3>
      <div class="purchase-price"><strong>${money(cents)}</strong><span>${escape(pack)}</span></div>
    </div>
    <p class="purchase-label">${label(id)}</p>
    <p class="purchase-note">${escape(note)}</p>
    <p class="purchase-date">Price checked <time datetime="${checked}">${shortDate(checked)}</time>${isStale(checked) ? ` <span class="status-pill late">Over ${PRICE_MAX_DAYS} days old: recheck before buying</span>` : ''}</p>
    <p class="purchase-links"><a href="${escape(url)}">${escape(retailer)} product</a> · <a href="${escape(amazonURL)}" aria-label="Search Amazon for ${escape(name)}">Search Amazon</a></p>
    <div class="purchase-actions">
      <label class="inline"><input type="checkbox" data-purchase-select="${id}" ${quantity ? 'checked' : ''} aria-label="Add ${escape(name)} to shopping list"> Add to list</label>
      <label class="purchase-quantity" ${quantity ? '' : 'hidden'}>Qty <input type="number" min="1" max="99" step="1" inputmode="numeric" value="${quantity || route.get(id)?.qty || 1}" data-purchase-quantity="${id}" aria-label="Quantity for ${escape(name)}"></label>
    </div>
  </article>`;
}

export function purchasePage(quantities) {
  const now = orderTotal(['now']), later = orderTotal(['later']);
  const dates = priceDates();
  const counts = { optional: 0, skip: 0 };
  for (const [id] of products) if (!route.has(id)) counts[purchaseAdvice[id]?.[0] ?? 'optional'] += 1;
  return `
    <section class="panel purchase-guide" id="purchase-route">
      <h2>Your route’s first order</h2>
      <p>Everything for the still-air box, the vault, the broth jars and the first bucket of ${R.strain.name}.</p>
      <dl class="metrics purchase-sums">
        <div><dt>First order</dt><dd>${money(now.cents)}</dd><dd class="purchase-sum-note">${now.count} products, before shipping and tax</dd></div>
        <div><dt>Later, only if you pour your own plates</dt><dd>${money(later.cents)}</dd><dd class="purchase-sum-note">${later.count} products</dd></div>
        <div><dt>Each bucket after the first</dt><dd>${money(nextBucketCents())}</dd><dd class="purchase-sum-note">A grain bag and ${R.bucket.pelletsLb} lb of pellets</dd></div>
      </dl>
      <p class="chips"><a class="chip" href="#plan/order">The order in the plan</a><a class="chip" href="#starter-lab/buy">Why each bench item</a><a class="chip" href="#mushroom-tiers">A second species</a><a class="chip" href="#kits">Ready-to-fruit kits</a></p>
      <p class="help">The list below opens on the ${route.size} items your route uses. The switch shows all ${products.length}: ${counts.optional} optional and ${counts.skip} the plan skips for now, each with a reason. Prices are in USD, checked ${dates.text}; ${dates.stale.length ? `${dates.stale.length} are more than ${PRICE_MAX_DAYS} days old and flagged` : `none is more than ${PRICE_MAX_DAYS} days old`}. Totals use the linked pack sizes and exclude shipping and tax. Amazon links open searches for comparing current offers.</p>
    </section>
    <form data-purchase-filters class="purchase-filters" role="search" aria-label="Filter cultivation supplies" id="purchase-filters">
      <div class="fields">
        <label>Search supplies <input name="search" type="search" placeholder="Try agar, bucket, or vials"></label>
        <label>Growing method <select name="method"><option value="">All methods</option>${purchaseMethods.map(([key, text]) => `<option value="${key}">${text}</option>`).join('')}</select></label>
        <label>Production stage <select name="stage"><option value="">All stages</option>${purchaseCatalog.map(([title], index) => `<option value="${index}">${title}</option>`).join('')}</select></label>
      </div>
      <label class="inline purchase-view"><input type="checkbox" name="everything"> Show all ${products.length} priced items, not only the ${route.size} on your route</label>
    </form>
    <div class="purchase-list-bar">
      <p class="purchase-total" data-purchase-total role="status"></p>
      <div class="purchase-bar-controls">
        <label class="inline"><input type="checkbox" data-purchase-select="route" data-purchase-route> Whole first order on my list</label>
        <label class="inline"><input type="checkbox" data-purchase-only> My list only</label>
      </div>
    </div>
    <p class="help purchase-count" data-purchase-count role="status"></p>
    <p class="panel" data-purchase-empty hidden></p>
    ${purchaseCatalog.map(([title, items], index) => `
      <section class="block purchase-stage" data-purchase-stage="${index}">
        <h2>${title}</h2>
        <div class="grid purchase-grid">${items.map(item => renderProduct(item, quantities)).join('')}</div>
      </section>`).join('')}`;
}

// Keep every checkbox and quantity in step with the list, including after the whole-order switch.
function syncControls(view, quantities) {
  for (const row of view.querySelectorAll('[data-product]')) {
    const id = row.dataset.product;
    const quantity = quantities[id] || 0;
    const select = row.querySelector('[data-purchase-select]');
    const qtyInput = row.querySelector('[data-purchase-quantity]');
    select.checked = quantity > 0;
    qtyInput.parentElement.hidden = quantity === 0;
    if (quantity && document.activeElement !== qtyInput) qtyInput.value = quantity;
  }
  const whole = view.querySelector('[data-purchase-route]');
  if (whole) {
    const onList = routeNow.filter(row => quantities[row.id]).length;
    whole.checked = onList === routeNow.length;
    whole.indeterminate = onList > 0 && onList < routeNow.length;
  }
}

export function refreshPurchasePage(view, quantities, { filter = true } = {}) {
  let selected = 0;
  let cents = 0;
  for (const [id, , , price] of products) {
    const quantity = quantities[id] || 0;
    if (quantity > 0) {
      selected += 1;
      cents += quantity * price;
    }
  }
  view.querySelector('[data-purchase-total]').textContent =
    `My list · ${selected} ${selected === 1 ? 'item' : 'items'} · ${money(cents)}`;
  syncControls(view, quantities);
  if (!filter) return;

  const form = view.querySelector('[data-purchase-filters]');
  const { search, method, stage, everything } = form.elements;
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  const selectedOnly = view.querySelector('[data-purchase-only]').checked;
  const showAll = everything.checked;
  let shown = 0;
  for (const section of view.querySelectorAll('[data-purchase-stage]')) {
    let count = 0;
    for (const row of section.querySelectorAll('[data-product]')) {
      const text = normalize(row.querySelector('h3').textContent + ' ' + row.querySelector('.purchase-note').textContent + ' ' + row.querySelector('.purchase-label').textContent);
      const inView = selectedOnly ? Boolean(quantities[row.dataset.product]) : showAll || Boolean(row.dataset.route);
      const matches = inView && (!stage.value || section.dataset.purchaseStage === stage.value) &&
        (!method.value || row.dataset.uses.split(' ').includes(method.value)) && words.every(word => text.includes(word));
      row.hidden = !matches;
      count += Number(Boolean(matches));
    }
    section.hidden = count === 0;
    shown += count;
  }
  const of = selectedOnly ? `${selected} on your list` : showAll ? `${products.length} products` : `${route.size} route items`;
  view.querySelector('[data-purchase-count]').textContent = `Showing ${shown} of ${of}`;
  const empty = view.querySelector('[data-purchase-empty]');
  empty.hidden = shown > 0;
  empty.textContent = selectedOnly && selected === 0
    ? 'Your list is empty. Turn off “My list only” to add supplies.'
    : showAll ? 'No products match these filters. Try another search or clear a filter.'
      : 'None of your route’s items match. Clear a filter, or show all priced items.';
}

export function updatePurchaseQuantity(input, quantities) {
  // The whole-first-order switch adds every "now" item at the plan's quantity, or takes them all off.
  if (input.hasAttribute('data-purchase-route')) {
    for (const row of routeNow) {
      if (input.checked) quantities[row.id] = Math.max(quantities[row.id] || 0, row.qty);
      else delete quantities[row.id];
    }
    return;
  }
  const { purchaseSelect, purchaseQuantity } = input.dataset;
  const id = purchaseSelect || purchaseQuantity;
  const quantityInput = input.closest('[data-product]').querySelector('[data-purchase-quantity]');
  if (purchaseSelect) {
    quantityInput.parentElement.hidden = !input.checked;
    if (!input.checked) {
      delete quantities[id];
      return;
    }
  }
  const entered = quantityInput.valueAsNumber || 1;
  const quantity = Math.max(1, Math.min(99, Math.floor(entered)));
  quantityInput.value = quantity;
  quantities[id] = quantity;
}
