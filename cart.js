// The first order and "add to my shopping list" buttons, shared by the plan, the bench page,
// the home page and the shopping list. Prices come from purchase-catalog.js.
import { purchaseCatalog } from './purchase-catalog.js';
import { firstOrder } from './route.js';
import { usd } from './journal.js';

export const catalog = new Map(purchaseCatalog.flatMap(([, items]) => items).map(item => [item[0], item]));
export const price = id => catalog.has(id) ? catalog.get(id)[3] : 0;
export const money = cents => usd(cents / 100);

// Rows of the first order: { id, qty, note, label, tier, group, item, cents }.
export function orderRows(tiers = ['now', 'later', 'have']) {
  return firstOrder.filter(([, tier]) => tiers.includes(tier)).flatMap(([group, tier, items]) =>
    items.map(([id, qty, note, label]) => {
      const item = catalog.get(id);
      return { id, qty, note, tier, group, item, label: item ? item[1] : label, cents: item ? item[3] * qty : 0 };
    }));
}

// Total of the "now" tier, the order you place before syringe day.
export function orderTotal(tiers = ['now']) {
  const rows = orderRows(tiers).filter(row => row.item);
  return { cents: rows.reduce((sum, row) => sum + row.cents, 0), count: rows.length };
}

// "id:qty,id:qty" for a data-add-items button.
export const orderSpec = (tiers = ['now']) => orderRows(tiers).filter(row => row.item).map(row => `${row.id}:${row.qty}`).join(',');

// The ids on the route, for the shopping list's default view.
export const routeIds = () => new Set(orderRows(['now', 'later']).filter(row => row.item).map(row => row.id));

export function addItems(spec, quantities) {
  let added = 0;
  for (const part of spec.split(',')) {
    const [id, qty] = part.split(':');
    const want = Number(qty) || 1;
    if (!catalog.has(id)) continue;
    if ((quantities[id] || 0) < want) {
      quantities[id] = want;
      added += 1;
    }
  }
  return added;
}

// One row per item, with a price and a shop link, for any order list on the site.
export function orderList({ tiers = ['now', 'later', 'have'], button = true, id = 'order' } = {}) {
  const groups = firstOrder.filter(([, tier]) => tiers.includes(tier));
  const now = orderTotal(['now']);
  const later = orderTotal(['later']);
  return `<div class="order-list" id="${id}">
    ${groups.map(([group, tier, items]) => `<section class="order-group" data-tier="${tier}"><h3>${group}</h3><ul>${items.map(([itemId, qty, note, label]) => {
      const item = catalog.get(itemId);
      return `<li><div><strong>${item ? item[1] : label}${qty > 1 ? ` × ${qty}` : ''}</strong><span>${note}</span></div>${item ? `<div class="order-price"><b>${money(item[3] * qty)}</b><a href="${item[5]}">${item[4]}</a></div>` : '<div class="order-price"><span>Probably owned</span></div>'}</li>`;
    }).join('')}</ul></section>`).join('')}
    <p class="order-total"><span>First order, before shipping and tax</span><strong>${money(now.cents)}</strong><span>${now.count} products${tiers.includes('later') ? ` · plus ${money(later.cents)} later if you pour your own plates` : ''}</span></p>
    ${button ? `<div class="form-actions"><button class="button" type="button" data-add-items="${orderSpec(['now'])}">Add the whole first order to my shopping list</button><a class="button secondary" href="#purchase">Open the shopping list</a></div>
    <p class="status" data-items-status role="status"></p>` : ''}
  </div>`;
}
