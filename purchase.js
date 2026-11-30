import { escape, usd } from './journal.js';
import { purchaseCatalog, purchaseMethods, purchasePriceDate } from './purchase-catalog.js';

const products = purchaseCatalog.flatMap(([, items]) => items);
const money = cents => usd(cents / 100);
const normalize = text => text.toLowerCase().replace(/[’']/g, '');

function renderProduct(item, quantities) {
  const [id, name, pack, cents, retailer, url, uses, note, amazon] = item;
  const quantity = quantities[id] || 0;
  const amazonURL = 'https://www.amazon.com/s?k=' + encodeURIComponent(amazon || name);
  return `<article class="panel purchase-item" data-product="${id}" data-uses="${uses}">
    <div class="purchase-item-head">
      <h3>${escape(name)}</h3>
      <div class="purchase-price"><strong>${money(cents)}</strong><span>${escape(pack)}</span></div>
    </div>
    <p class="purchase-note">${escape(note)}</p>
    <p class="purchase-links"><a href="${escape(url)}">${escape(retailer)} product</a> · <a href="${escape(amazonURL)}" aria-label="Search Amazon for ${escape(name)}">Search Amazon</a></p>
    <div class="purchase-actions">
      <label class="inline"><input type="checkbox" data-purchase-select="${id}" ${quantity ? 'checked' : ''} aria-label="Add ${escape(name)} to shopping list"> Add to list</label>
      <label class="purchase-quantity" ${quantity ? '' : 'hidden'}>Qty <input type="number" min="1" max="99" step="1" inputmode="numeric" value="${quantity || 1}" data-purchase-quantity="${id}" aria-label="Quantity for ${escape(name)}"></label>
    </div>
  </article>`;
}

export function purchasePage(quantities) {
  return `
    <section class="panel purchase-guide">
      <h2>Choose your growing method</h2>
      <div class="purchase-method-notes">
        <p><strong>Ready-to-fruit kit</strong> Pick one kit. A mister is helpful if the kit needs it. Use a tray and scale you already own.</p>
        <p><strong>Bucket, bed, or logs</strong> Buy spawn and the material your species grows on. Source fresh suitable logs or untreated hardwood chips locally, where prices vary by wood and delivery.</p>
        <p><strong>Culture or DIY blocks</strong> A prepared agar plate, sterile grain bag, or sterile fruiting block can replace several separate purchases. A still-air box and a flow hood are alternative workspaces.</p>
      </div>
      <p class="chips"><a class="chip" href="#mushroom-tiers">Pick a mushroom first</a><a class="chip" href="#recipes">Check the substrate recipe</a><a class="chip" href="#lab">Explore culture methods</a></p>
      <p class="help">Retail prices were checked ${purchasePriceDate} in USD. Totals use the linked pack sizes and exclude shipping and tax. Amazon links open searches for comparing current offers.</p>
    </section>
    <form data-purchase-filters class="purchase-filters" role="search" aria-label="Filter cultivation supplies">
      <div class="fields">
        <label>Search supplies <input name="search" type="search" placeholder="Try agar, soil, pH, or humidifier"></label>
        <label>Growing method <select name="method"><option value="">All methods</option>${purchaseMethods.map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select></label>
        <label>Production stage <select name="stage"><option value="">All stages</option>${purchaseCatalog.map(([title], index) => `<option value="${index}">${title}</option>`).join('')}</select></label>
      </div>
    </form>
    <div class="purchase-list-bar">
      <p class="purchase-total" data-purchase-total role="status"></p>
      <label class="inline"><input type="checkbox" data-purchase-only> My list only</label>
    </div>
    <p class="help purchase-count" data-purchase-count role="status"></p>
    <p class="panel" data-purchase-empty hidden></p>
    ${purchaseCatalog.map(([title, items], index) => `
      <section class="block purchase-stage" data-purchase-stage="${index}">
        <h2>${title}</h2>
        <div class="grid purchase-grid">${items.map(item => renderProduct(item, quantities)).join('')}</div>
      </section>`).join('')}`;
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
  if (!filter) return;

  const { search, method, stage } = view.querySelector('[data-purchase-filters]').elements;
  const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  const selectedOnly = view.querySelector('[data-purchase-only]').checked;
  let shown = 0;
  for (const section of view.querySelectorAll('[data-purchase-stage]')) {
    let count = 0;
    for (const row of section.querySelectorAll('[data-product]')) {
      const text = normalize(row.querySelector('h3').textContent + ' ' + row.querySelector('.purchase-note').textContent);
      const matches = (!stage.value || section.dataset.purchaseStage === stage.value) &&
        (!method.value || row.dataset.uses.split(' ').includes(method.value)) &&
        (!selectedOnly || quantities[row.dataset.product]) && words.every(word => text.includes(word));
      row.hidden = !matches;
      count += Number(Boolean(matches));
    }
    section.hidden = count === 0;
    shown += count;
  }
  view.querySelector('[data-purchase-count]').textContent = `${shown} of ${products.length} products`;
  const empty = view.querySelector('[data-purchase-empty]');
  empty.hidden = shown > 0;
  empty.textContent = selectedOnly && selected === 0
    ? 'Your list is empty. Turn off “My list only” to add supplies.'
    : 'No products match these filters. Try another search or clear a filter.';
}

export function updatePurchaseQuantity(input, quantities) {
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
