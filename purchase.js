import { escape } from './journal.js';
import { purchaseCatalog, purchaseMethods, purchaseAdvice, priceDates, priceCheckedOn, isStale, shortDate, longDate, PRICE_MAX_DAYS, cultureSellers } from './purchase-catalog.js';
import { orderRows, catalog, money, price } from './cart.js';
import { link } from './tools.js';
import { R } from './route.js';
import { listVariants, variantById, defaultVariant, variantRows, variantTotals } from './shopping-lists.js';
import { bestBuys, lowes } from './best-buys.js';
import { amazonBestBuys, amazonBestChecked } from './amazon-best-buys.js';
import { azureDrop, localPickup, localPickupChecked, azureFee, withDropShipping, azureCents, azureWith, azureOrder, azureElsewhere, azureOrderChecked, azureGroceries, azureGroceriesChecked, wheatLbPerGallon } from './local-pickup.js';
import { gear, gearWords, gearStatus, gearChecked } from './my-gear.js';
import { inWords } from './bucket-plan.js';

// The shopping list opens on the route's first order and the second culture. Everything else the guide
// has priced is one switch away, labeled optional or skip-for-now with a reason. Prices carry the date they were checked.

const products = purchaseCatalog.flatMap(([, items]) => items);
const normalize = text => text.toLowerCase().replace(/[’']/g, '');
// id → { tier: 'now' | 'later', qty } for every catalog item on the route.
const route = new Map(orderRows(['now', 'later']).filter(row => row.item).map(row => [row.id, row]));
const routeNow = [...route.values()].filter(row => row.tier === 'now');
// What the list shows before any filter: the route's items, the two kits the cultures come from,
// and the two syringes that are the fallbacks if a clone fails.
const second = R.second.catalogId;
const defaultView = new Set([...route.keys(), R.parent.kitId, R.second.kitId, R.strain.catalogId, second]);
const advice = { optional: ['fit-ok', 'Optional'], skip: ['fit-skip', 'Skip for now'] };

function label(id) {
  const onRoute = route.get(id);
  if (onRoute?.tier === 'now') return `<span class="fit fit-best">On your route</span><span class="purchase-why">${onRoute.qty > 1 ? `The plan uses ${onRoute.qty}.` : 'In the first order.'}</span>`;
  if (onRoute) return '<span class="fit fit-ok">On your route, later</span><span class="purchase-why">Only if you pour your own plates.</span>';
  if (id === R.parent.kitId) return `<span class="fit fit-best">Bought</span><span class="purchase-why">Your ${R.parent.name.toLowerCase()} kit: fruit it, then clone it. <a href="#plan/clone">Clone day</a></span>`;
  if (id === R.second.kitId) return `<span class="fit fit-best">Your second culture</span><span class="purchase-why">Wait for a sale, fruit it, then clone it. <a href="#plan/lion">Lion’s mane in the plan</a></span>`;
  if (id === R.strain.catalogId) return `<span class="fit fit-ok">Fallback</span><span class="purchase-why">A named oyster strain you can buy again if the clone line fails. <a href="#plan/syringe">Starting from a syringe</a></span>`;
  if (id === second) return `<span class="fit fit-ok">Fallback</span><span class="purchase-why">A syringe of the same species if a clone fails. <a href="#purchase/cultures">Why this seller</a></span>`;
  const [kind, why] = purchaseAdvice[id] ?? ['optional', ''];
  return `<span class="fit ${advice[kind][0]}">${advice[kind][1]}</span><span class="purchase-why">${escape(why)}</span>`;
}

function renderProduct(item, quantities) {
  const [id, name, pack, cents, retailer, url, uses, note, amazon] = item;
  const quantity = quantities[id] || 0;
  const checked = priceCheckedOn(item);
  const amazonURL = 'https://www.amazon.com/s?k=' + encodeURIComponent(amazon || name);
  return `<article class="panel purchase-item" data-product="${id}" data-uses="${uses}" data-route="${route.get(id)?.tier ?? (id === second ? 'second' : '')}">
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

// The two cultures and every seller checked for them, ranked for a culture you mean to keep for years.
const tierLabel = { S: ['fit-best', 'Buy here'], A: ['fit-ok', 'Good alternative'], B: ['fit-ok', 'Fine, with a catch'], C: ['fit-skip', 'Skip for this plan'] };
const sellerById = new Map(cultureSellers.map(seller => [seller.id, seller]));

// Each cell's content sits in one <div>, so the phone layout keeps it beside its label.
function syringeCell([cents, strain, stock, url]) {
  const flag = stock === 'in stock' ? '' : ` <span class="fit fit-skip">${escape(stock[0].toUpperCase() + stock.slice(1))}</span>`;
  return `<div><a href="${escape(url)}">${money(cents)}</a>${flag}<small class="chooser-why">${escape(strain)}</small></div>`;
}

function deliveredCell({ blue, lion, shipCents, ship, freeOver }) {
  const syringes = blue[0] + lion[0];
  const waiting = [blue, lion].some(([, , stock]) => stock !== 'in stock') ? ' · once both are in stock' : '';
  if (shipCents === null) return `<div>${money(syringes)} + shipping<small class="chooser-why">Shipping at checkout · free over $${freeOver}${waiting}</small></div>`;
  return `<div><strong>${money(syringes + shipCents)}</strong><small class="chooser-why">${money(shipCents)} ${escape(ship)} · free over $${freeOver}${waiting}</small></div>`;
}

function sellerRow(seller, index) {
  const [kind, words] = tierLabel[seller.tier];
  const stale = isStale(seller.checked) ? ` <span class="status-pill late">Checked ${shortDate(seller.checked)}: recheck before buying</span>` : '';
  return `<tr${seller.tier === 'S' ? ' class="is-pick"' : ''}>
    <th scope="row">${index + 1}. <a href="${escape(seller.url)}">${escape(seller.seller)}</a> <span class="fit ${kind}">${seller.tier} · ${words}</span></th>
    <td data-label="Blue oyster">${syringeCell(seller.blue)}</td>
    <td data-label="Lion’s mane">${syringeCell(seller.lion)}</td>
    <td data-label="Both, delivered">${deliveredCell(seller)}</td>
    <td data-label="If one arrives bad"><div>${escape(seller.guarantee[0])}<small class="chooser-why">${escape(seller.guarantee[1])}</small></div></td>
    <td data-label="Verdict"><div>${escape(seller.verdict)}${stale}</div></td>
  </tr>`;
}

function culturesSection() {
  const blue = catalog.get(R.strain.catalogId), lion = catalog.get(second), grain = catalog.get('sterile-grain');
  const kit = catalog.get(R.parent.kitId), lionKit = catalog.get(R.second.kitId), bags = catalog.get('masters-mix');
  const parent = sellerById.get('north-spore'), lionSeller = sellerById.get('myco-labs');
  const checked = cultureSellers.map(seller => seller.checked).sort().at(-1);
  return `<section class="panel" id="purchase-cultures">
      <h2>Where the two cultures come from</h2>
      <p>Both start from kits: your ${R.parent.name.toLowerCase()} kit, already bought, and a ${R.second.name.toLowerCase()} kit once one goes on sale. Each is fruited, then a young mushroom is cloned onto agar. The syringes below are the fallback if a clone fails, or if you want a strain you can buy again by name. ${cultureSellers.length} sellers carry both, ranked for a culture you mean to bank and keep for years, where a strain name and time to check the culture matter more than a few dollars.</p>
      <div class="tier-picks">
        <p><strong>Your two kits</strong>The ${escape(kit[1])}, ${money(kit[3])} from ${escape(kit[4])}, bought ${longDate(R.parent.bought)}; and a ${escape(lionKit[1].toLowerCase())}, ${money(lionKit[3])} listed at ${escape(lionKit[4])}, to buy on sale. <a href="#plan/kit">Fruit the kit</a> · <a href="#plan/lion">Lion’s mane in the plan</a></p>
        <p><strong>Oyster fallback: ${escape(blue[4])}, ${money(blue[3])}</strong>‘${R.strain.short}’ is a named blue oyster you can buy again if the clone line ever fails, and ${escape(blue[4])} replaces a bad culture within ${parent.guarantee[0]}, long enough to read the first plates.</p>
        <p><strong>${R.second.name} fallback: ${escape(lion[4])}, ${money(lion[3])}</strong>In stock and cheap to ship (${money(lionSeller.shipCents)} for two syringes), and liquid cultures were advertised as buy 2, get 1 free. The isolate has no strain name and the guarantee lasts ${lionSeller.guarantee[0]} from delivery, so put a drop on a plate the day it arrives.</p>
        <p><strong>What lion’s mane adds</strong>Its own sterile grain (a bought bag is ${money(grain[3])}), its own Jar B and room in the fridge vault. Start with the <a href="#bucket-plan/equipment">reusable bucket setup</a>. A bought sterile supplemented bag (${money(bags[3])}) is the fallback for bulk fruiting.</p>
      </div>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Culture sellers ranked">
        <table class="oyster-table oyster-table-wide stack-table chooser-table"><caption>Blue oyster and lion’s mane syringes, the fallbacks, ranked for this plan</caption>
          <thead><tr><th scope="col">Seller</th><th scope="col">Blue oyster</th><th scope="col">Lion’s mane</th><th scope="col">Both, delivered</th><th scope="col">If one arrives bad</th><th scope="col">Verdict</th></tr></thead>
          <tbody>${cultureSellers.map(sellerRow).join('')}</tbody>
        </table>
      </div>
      <p class="help">Prices, stock and shipping checked ${longDate(checked)}. Shipping is the cheapest service each seller quoted for two 10 mL syringes to a sample Kansas City address, so yours will differ by a few dollars, and sales and stock change daily. Tiers: S, buy here; A, a good alternative; B, fine with a catch; C, skip for this plan.</p>
    </section>`;
}

/* ---------- Best buys for every item ---------- */
// One table per stage. Each row shows Amazon’s best-value and cheapest listings (amazon-best-buys.js), then what is
// better or cheaper elsewhere and any upgrade. The marked pick is the catalog product the lists buy; its price comes
// from the catalog, and its reason sits under it in whichever column holds it. An alternative is
// [name, pack, cents, retailer, url, date, note], or [catalog id, note] for one the catalog prices; an upgrade has the
// same shape with the reason last.
const altPrice = cents => (cents === null ? 'price not shown' : cents === 0 ? 'free' : money(cents));
const listed7 = entry => (entry.length === 2 ? [...catalog.get(entry[0]).slice(1, 6), , entry[1]] : entry);
function altLine(alt) {
  const [name, pack, cents, retailer, url, , note] = listed7(alt);
  return `<li><a href="${escape(url)}">${escape(name)}</a>, ${escape(pack)}: <strong>${altPrice(cents)}</strong> at ${escape(retailer)}.${note ? ` <span>${note}</span>` : ''}</li>`;
}

// A listing whose stars weren't seen (null) shows how many ratings it has.
const ratingCount = count => `${count.toLocaleString('en-US')} ${count === 1 ? 'rating' : 'ratings'}`;
const stars = (rating, count) => (rating ? `${rating.toFixed(1)}★ from ${ratingCount(count)}` : count ? ratingCount(count) : 'no ratings yet');

// One of a row’s Amazon listings. 'pick' means it is the catalog pick, which holds its name, pack, price and link.
function amazonListing(pick, entry) {
  if (entry[0] === 'pick') {
    const [, rating, count, extra] = entry;
    const [, name, pack, cents, , url] = catalog.get(pick);
    return { picked: true, name, pack, cents, url, rating: stars(rating, count), ...extra };
  }
  const [asin, name, pack, cents, rating, count, extra] = entry;
  return { picked: false, name, pack, cents, url: `https://www.amazon.com/dp/${asin}`, rating: stars(rating, count), ...extra };
}

// One product in a cell: what it is, its price with any delivery and the price per unit, then its rating and note.
function product({ name, url, pack, retailer, cents, ship = 0, units, rating, note }, { per, badge = '', why = '' } = {}) {
  // One unit with no delivery would only repeat the price.
  const each = per && units && cents && (units > 1 || ship) ? `<small>${money((cents + ship) / units)} ${per[1]}</small>` : '';
  const facts = [rating, note && escape(note)].filter(Boolean).join(' · ');
  return `<a href="${escape(url)}">${escape(name)}</a> ${badge}<small class="chooser-why">${escape(pack)}${retailer ? ` · ${escape(retailer)}` : ''}</small><span class="best-price"><strong>${altPrice(cents)}</strong>${ship ? ` + ${money(ship)} delivery` : ''}${each}</span>${facts ? `<small class="chooser-why">${facts}</small>` : ''}${why ? `<small class="best-note">${why}</small>` : ''}`;
}

// Your status on a row (my-gear.js): a tag, your note with its sources, and a "Have it" tick shared with Your list.
const gearTag = status => `<span class="gear-tag gear-tag-${status || 'none'}" data-gear-tag>${gearWords[status] ?? ''}</span>`;
function gearCell(pick, need, status) {
  const [, note = '', refs = []] = gear[pick] ?? [];
  const sources = refs.length ? ` <span class="gear-refs">${refs.map(link).join(' · ')}</span>` : '';
  return `${gearTag(status)}${need}${note ? `<small class="gear-note">${note}${sources}</small>` : ''}
      <label class="inline gear-tick"><input type="checkbox" data-have="${pick}" ${status === 'have' ? 'checked' : ''} aria-label="I already have: ${escape(need)}"> <span>Have it</span></label>`;
}

function bestRow({ need, pick, per, why, top, alts }, onList, state) {
  const [, name, pack, cents, retailer, url] = catalog.get(pick);
  const status = gearStatus(state, pick);
  const { value, cheap } = amazonBestBuys[pick];
  const badge = onList.has(pick) ? '<span class="fit fit-best">On your list</span>' : '';
  // The pick is the best value overall, wherever it is sold. When it is one of the row’s Amazon listings, it brings
  // that listing’s rating, delivery and note, and the Amazon column points to it instead of repeating it.
  const amazonPick = [value, cheap].find(entry => entry[0] === 'pick');
  const best = { name, url, pack, retailer, cents, units: per?.[0], ...(amazonPick ? amazonListing(pick, amazonPick) : {}) };
  const same = text => `<span class="best-same">${text}</span>`;
  const amazonCell = entry => {
    if (entry === 'same') return same(value[0] === 'pick' ? 'Same as best value overall' : 'Same as Amazon best value');
    if (entry[0] === 'pick') return same('Same as best value overall');
    return product(amazonListing(pick, entry), { per });
  };
  const elsewhere = [];
  if (top) {
    const [topName, topPack, topCents, topRetailer, topUrl, , topWhy] = listed7(top);
    elsewhere.push(`<div class="best-upgrade"><span class="best-tag">Upgrade</span>${product({ name: topName, url: topUrl, pack: topPack, retailer: topRetailer, cents: topCents }, { why: topWhy })}</div>`);
  }
  if (alts.length) elsewhere.push(`<details class="best-more"><summary>${alts.length} more checked</summary><ul class="best-alts">${alts.map(altLine).join('')}</ul></details>`);
  return `<tr id="purchase-best-${pick}" class="gear-row gear-${status || 'none'}" data-gear-row="${pick}">
    <th scope="row">${gearCell(pick, need, status)}</th>
    <td data-label="Best value overall"><div class="best-chosen">${product(best, { per, badge, why })}</div></td>
    <td data-label="Amazon best value"><div>${amazonCell(value)}</div></td>
    <td data-label="Amazon cheapest"><div>${amazonCell(cheap)}</div></td>
    <td data-label="Elsewhere &amp; upgrades"><div>${elsewhere.join('') || '—'}</div></td>
  </tr>`;
}

// Where you stand: what you still need, with each pick and its price, then the rest by status.
function gearSummary(state) {
  const by = { need: [], maybe: [], have: [], skip: [] };
  for (const row of bestBuys.flatMap(([, items]) => items)) by[gearStatus(state, row.pick)]?.push(row);
  // How many of each pick Your list buys in the version you chose (four 5-gallon buckets with your own grain), so
  // this total matches the list's. A pick the list doesn't carry counts once.
  const qty = new Map(variantRows(chosenVariant(state), state).flatMap(([, , items]) => items).filter(item => item.id).map(item => [item.id, item.qty]));
  const count = row => qty.get(row.pick) ?? 1;
  const cents = by.need.reduce((sum, row) => sum + catalog.get(row.pick)[3] * count(row), 0);
  const to = row => `<a href="#purchase/best-${row.pick}">${row.need}</a>`;
  const needItem = row => {
    const [, name, , price, retailer] = catalog.get(row.pick);
    const also = gear[row.pick]?.[3];
    const n = count(row);
    return `<li>${to(row)}<small>${escape(name)} · <strong>${money(price * n)}</strong>${n > 1 ? ` for ${n} at ${money(price)}` : ''} · ${escape(retailer)}</small>${also ? `<small class="gear-also">${also}</small>` : ''}</li>`;
  };
  return `<div class="gear-summary" id="purchase-mine" data-gear-summary>
        <h3>Where you stand</h3>
        <p class="gear-counts">${Object.entries(by).map(([status, rows]) => `<span class="gear-tag gear-tag-${status}">${rows.length} ${gearWords[status].toLowerCase()}</span>`).join(' ')}</p>
        <p>From your walk through this list on <time datetime="${gearChecked}">${longDate(gearChecked)}</time>. Bright rows below are what you still need; grey rows you have or aren’t buying. Tick “Have it” on a row when something arrives.</p>
        <ol class="gear-list">${by.need.map(needItem).join('')}</ol>
        <p class="help">${by.need.length} ${by.need.length === 1 ? 'item' : 'items'}: ${money(cents)} for the picks at their pack prices, times how many Your list buys, before delivery and tax.</p>
        ${by.maybe.length ? `<p class="gear-rest"><strong>Maybe:</strong> ${by.maybe.map(to).join(', ')}</p>` : ''}
        <details class="best-more"><summary>${by.have.length} you have and ${by.skip.length} you aren’t buying</summary>
          <p class="gear-rest"><strong>Have:</strong> ${by.have.map(to).join(', ') || 'nothing yet'}</p>
          <p class="gear-rest"><strong>Not buying:</strong> ${by.skip.map(to).join(', ') || 'nothing'}</p>
        </details>
      </div>`;
}

// Refresh the best-buys rows and the summary after a "Have it" tick, without redrawing the page.
export function refreshGear(view, state) {
  const section = view.querySelector('#purchase-best');
  if (!section) return;
  for (const row of section.querySelectorAll('[data-gear-row]')) {
    const status = gearStatus(state, row.dataset.gearRow);
    row.className = `gear-row gear-${status || 'none'}`;
    const tag = row.querySelector('[data-gear-tag]');
    tag.className = `gear-tag gear-tag-${status || 'none'}`;
    tag.textContent = gearWords[status] ?? '';
  }
  section.querySelector('[data-gear-summary]').outerHTML = gearSummary(state);
}

function bestSection(state) {
  const rows = bestBuys.flatMap(([, items]) => items);
  const variant = chosenVariant(state);
  const onList = new Set(variantRows(variant, state).flatMap(([, , items]) => items).filter(row => !row.skip).map(row => row.id).filter(Boolean));
  const others = rows.flatMap(row => [...row.alts, ...(row.top ? [row.top] : [])]);
  const fromCatalog = [...rows.map(row => row.pick), ...others.filter(entry => entry.length === 2).map(([id]) => id)];
  const checked = [...new Set(fromCatalog.map(id => priceCheckedOn(catalog.get(id))).concat(others.filter(entry => entry.length === 7).map(entry => entry[5]), amazonBestChecked))].sort();
  return `<section class="panel" id="purchase-best">
      <h2>Best buys for every item</h2>
      ${gearSummary(state)}
      <p>For each item: the <strong>best value overall</strong>, from Amazon or any other store, which is what the lists above buy, with the reason under it; then Amazon’s <strong>best value</strong> and <strong>cheapest</strong> listings that do the job, and the upgrades and other listings checked. “On your list” marks the ones in the version you picked, <strong>${variant.name}</strong>.</p>
      <p>The best value overall is on Amazon unless something else costs less once shipping and fees are counted. A nearby store counts at its shelf price. Another online shop wins only if it saves clearly more than about $10 when its shipping isn’t known, or if one parcel of its picks comes out ahead. A listing that costs less a unit can still lose, by coming in a bigger pack than you need, with few ratings or with no returns; its note says why.</p>
      <p class="help">Amazon review counts are from <time datetime="${amazonBestChecked}">${longDate(amazonBestChecked)}</time> unless a row gives its own date; prices show their own check dates. Delivery is shown where a listing charged it; free delivery can depend on Prime or an order minimum. Prices exclude tax. Walmart and Lowe’s prices and sellers reflect the carts you pasted on December 7.</p>
      <p class="chips"><a class="chip" href="#purchase/local">Local pickup near Tinley Park</a><a class="chip" href="#purchase/azure">Your Azure order</a>${bestBuys.map(([stage], i) => `<a class="chip" href="#purchase/best-${i + 1}">${stage}</a>`).join('')}</p>
      ${bestBuys.map(([stage, items, intro, callout = ''], i) => `<h3 class="steps-title" id="purchase-best-${i + 1}">${stage}</h3>${intro ? `<p class="help">${intro}</p>` : ''}${callout}
      <div class="table-wrap" tabindex="0" role="region" aria-label="Best buys: ${escape(stage)}">
        <table class="oyster-table oyster-table-wide stack-table chooser-table best-table"><caption class="sr-only">Best buys: ${stage}</caption>
          <thead><tr><th scope="col">For</th><th scope="col">Best value overall</th><th scope="col">Amazon best value</th><th scope="col">Amazon cheapest</th><th scope="col">Elsewhere &amp; upgrades</th></tr></thead>
          <tbody>${items.map(row => bestRow(row, onList, state)).join('')}</tbody>
        </table></div>`).join('')}
      <p class="help">${rows.length} items, checked ${longDate(checked[0])}${checked.length > 1 ? ` to ${longDate(checked.at(-1))}` : ''}. Prices move with sales, and Amazon and third-party Walmart listings change fastest, so check the price before you buy.</p>
    </section>`;
}

function localPickupSection() {
  const dropPercent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(azureDrop.rate);
  return `<section class="panel" id="purchase-local">
      <h2>Local pickup near Tinley Park, Illinois</h2>
      <p>Compare local prices for whole grain, straw, pellets and bulky supplies. For a straw run, choose plain wheat or barley straw. For grain jars, look for whole, untreated rye or wheat berries.</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Local pickup price comparison">
        <table class="oyster-table oyster-table-wide stack-table"><caption class="sr-only">Local pickup options near Tinley Park</caption>
          <thead><tr><th scope="col">Product</th><th scope="col">Where to pick up</th><th scope="col">Listed price</th><th scope="col">Pickup details</th></tr></thead>
          <tbody>${localPickup.map(([, name, pack, cents, url, store, note, pounds]) => {
            const withFee = Math.round(cents * (1 + (store.rate ?? 0)));
            const unitPrice = pounds ? `<small class="chooser-why">${money(withFee / pounds)}/lb${store.rate ? ' with drop shipping' : ''}</small>` : '';
            return `<tr>
              <th scope="row"><a href="${escape(url)}">${escape(name)}</a><small class="chooser-why">${escape(pack)}</small></th>
              <td data-label="Pickup"><div><a href="${escape(store.url)}">${escape(store.name)}</a></div></td>
              <td data-label="Listed price"><div><strong>${money(cents)}</strong>${store.rate ? ` · ${money(withFee)} with drop shipping` : ''}${unitPrice}</div></td>
              <td data-label="Details"><div>${escape(note)}</div></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
      <p class="help">Azure’s <a href="${azureDrop.url}">Tinley Park drop</a> lists ${dropPercent} shipping, and Azure <a href="https://www.azurestandard.com/frequently-asked-questions">adds $5 to orders under $50</a>. Only the rye on your list costs less there, fee and all; <a href="#purchase/azure">your Azure order</a>, placed December 7, adds the wheat berries. Search for Tinley Park in the locator, then check the next pickup date at checkout. Prices exclude tax.</p>
      <p class="help">For a walk-in grain lead, <a href="https://mostfeed.com/locations/">Most Feed &amp; Garden in Crete</a> lists livestock feed. Ask about whole rye or wheat and the bag price before driving. <a href="https://www.janiesmill.com/pages/where-to-buy">Janie’s Mill in Ashkum</a> offers mill pickup and lists <a href="https://www.janiesmill.com/products/whole-rye-berries">whole rye</a> and <a href="https://www.janiesmill.com/products/soft-red-winter-wheat-berries">whole wheat</a>.</p>
      <p class="help">Listings checked <time datetime="${localPickupChecked}">${longDate(localPickupChecked)}</time>. Compare the branch price and stock before traveling.</p>
    </section>`;
}

const capital = text => text[0].toUpperCase() + text.slice(1);

// One of a pick sold as several, in cents, priced by its row's unit.
const each = id => Math.round(price(id) / (bestBuys.flatMap(([, rows]) => rows).find(row => row.pick === id)?.per?.[0] ?? 1));

// Everything else checked on Azure, grouped as you would buy it, each against the best buy that costs less.
// Exported for the test that keeps the Azure order to the things Azure sells for least.
export function azureVersus() {
  const find = id => azureElsewhere.find(([key]) => key === id);
  const withShipping = ids => withDropShipping(azureCents(azureElsewhere, ids));
  // A pack's weight in ounces, read from its text: '2 lb, the smallest bag' is 32.
  const ounces = pack => {
    const [, count, unit] = pack.match(/^([\d.]+) (lb|oz)\b/);
    return Number(count) * (unit === 'lb' ? 16 : 1);
  };
  // A row sold by weight also gets both prices a pound, or an ounce; Azure's with its shipping, as in its column.
  const weighed = (row, noun, unit, azurePack, pack) => {
    const [per, oz] = unit === 'lb' ? ['a pound', 16] : ['an ounce', 1];
    return { ...row, weight: { noun, per, azure: Math.round(row.azure * oz / ounces(azurePack)), instead: Math.round(row.cents * oz / ounces(pack)) } };
  };
  const buckets = R.bucketPlan.buckets.length;
  const [, , , fourCents, , , { units: fourUnits, ship: fourShip = 0 }] = amazonBestBuys['bucket-2'].cheap;
  const lowesBig = lowes.bucket[2] + lowes.lid[2];
  const [malt, agar, gypsum] = ['malt', 'agar-powder', 'gypsum'].map(id => catalog.get(id));
  // Malt a year: a Jar A at each restart and a Jar B every one to two months.
  const jarBs = R.working.jarBMonths.split('–').map(months => 12 / Number(months)).sort((a, b) => a - b);
  const brothG = jarBs.map(count => R.working.restartsPerYear * R.broth.jarA.maltG + count * R.broth.jarB.maltG);
  const [azureMalt, pails, pail, lid, pail5, lid5, azureAgar, azureGypsum] = ['malt', 'pails', 'pail', 'pail-lids', 'pail-5', 'pail-5-lid', 'agar', 'gypsum'].map(find);
  const big = withShipping(['pail-5', 'pail-5-lid']);
  // What the best buy saves against Azure with shipping.
  const saves = (ids, id) => money(withShipping(ids) - price(id));
  // The whole years a bag of malt covers at the broth's busiest and slowest pace: [fewest, most].
  const maltYears = pack => brothG.map(grams => Math.floor(ounces(pack) * 28.35 / grams)).reverse();
  const [pickYears, azureYears] = [malt[2], azureMalt[2]].map(maltYears);
  return [
    weighed({ label: 'Organic dry barley malt', url: azureMalt[5], detail: `${azureMalt[2]}, not labeled light`, ids: ['malt'], azure: withShipping(['malt']),
      best: 'malt', instead: `${malt[1]}, ${malt[2]}, on ${malt[4]}`, cents: price('malt'),
      why: `${saves(['malt'], 'malt')} less, and light, as the recipes ask. Your broth takes about ${brothG[0]}–${brothG[1]} g a year and a batch of agar ${R.agar.maltG} g, so a pound kept sealed and dry covers ${inWords(pickYears[0])} to ${inWords(pickYears[1])} years, and Azure’s ${ounces(azureMalt[2]) / 16} lb ${inWords(azureYears[0])} or more.` },
    'malt', 'lb', azureMalt[2], malt[2]),
    { label: `${capital(inWords(buckets))} ${R.bucketPlan.gallons}-gallon pails with lids`, url: pails[5], detail: `${money(pails[3] + pail[3])} for the pails and ${money(lid[3])} a lid`,
      ids: ['pails', 'pail', 'pail-lids'], azure: withShipping(['pails', 'pail', 'pail-lids']),
      best: 'bucket-2', instead: `The ${catalog.get('bucket-2')[4]} pick, ${inWords(buckets)} with lids`, cents: buckets * each('bucket-2'),
      why: `Amazon’s ${inWords(fourUnits)}-pack with lids is ${money(fourCents + fourShip)} delivered. ${lid[6]}` },
    { label: `The undrilled ${R.bucketPlan.prepGallons}-gallon pail and lid`, url: pail5[5], detail: `90 mil, ${money(pail5[3])}, and a ${money(lid5[3])} lid`,
      ids: ['pail-5', 'pail-5-lid'], azure: big,
      best: 'bucket', instead: `The ${catalog.get('bucket')[4]} bucket pick and a ${catalog.get('bucket-lid')[4]} lid`, cents: each('bucket') + each('bucket-lid'),
      why: `The Lowe’s bucket and lid come to ${money(lowesBig)}${lowesBig < big ? ', also less' : ''}.` },
    weighed({ label: 'Organic agar powder', url: azureAgar[5], detail: azureAgar[2], ids: ['agar'], azure: withShipping(['agar']),
      best: 'agar-powder', instead: `${agar[1]}, ${agar[2]}, on ${agar[4]}`, cents: price('agar-powder'),
      why: `${capital(inWords(Math.round(ounces(agar[2]) / ounces(azureAgar[2]))))} times the agar for ${saves(['agar'], 'agar-powder')} less. ${azureAgar[6]}` },
    'agar', 'oz', azureAgar[2], agar[2]),
    weighed({ label: 'Gypsum, lawn and garden', url: azureGypsum[5], detail: `${azureGypsum[2]}. ${azureGypsum[6]}`, ids: ['gypsum'], azure: withShipping(['gypsum']),
      best: 'gypsum', instead: `${gypsum[1]}, ${gypsum[2]}, on ${gypsum[4]}`, cents: price('gypsum'),
      why: `${saves(['gypsum'], 'gypsum')} less, and a powder that coats the kernels; Azure’s comes as lawn pellets. Not needed to start: at 1% of the dry grain, the pick’s ${ounces(gypsum[2])} oz treats about ${Math.round(ounces(gypsum[2]) / 16 / 0.01)} lb of grain, and ${ounces(azureGypsum[2]) / 16} lb would last a lifetime.` },
    'gypsum', 'lb', azureGypsum[2], gypsum[2])
  ];
}

// The groceries that clear Azure's fee line, as the options in local-pickup.js: each one's lines against the same thing at
// its maker's own shop, what the order comes to with it, and what it adds to the rye alone once the fee it drops is gone.
function azureGroceryOptions({ whole, percent }) {
  const rye = azureWith();
  const pounds = pack => parseFloat(pack);
  const aPound = (cents, pack) => `${money(cents / pounds(pack))} a pound`;
  const bucketWithLid = each('bucket') + each('bucket-lid');
  const row = ([, product, pack, cents, qty, url, note], [store, thing, size, theirCents, theirUrl]) => `<tr>
              <th scope="row"><a href="${escape(url)}">${escape(product)}</a><small class="chooser-why">${escape(pack)}</small></th>
              <td data-label="At Azure"><div><strong>${money(cents * qty)}</strong><small class="chooser-why">${aPound(cents, pack)}</small></div></td>
              <td data-label="At the maker’s shop"><div><strong>${money(theirCents)}</strong><small class="chooser-why">${aPound(theirCents, size)}</small><small class="chooser-why"><a href="${escape(theirUrl)}">${escape(store)}: ${escape(thing)}, ${escape(size)}</a></small></div></td>
              <td data-label="Good for"><div>${escape(note)}</div></td>
            </tr>`;
  const options = azureGroceries.map(({ name, pitch, lines, elsewhere, bucket, amazon }, n) => {
    const order = azureWith(lines);
    const added = order.total - rye.total;
    const over = order.subtotal - azureFee.under;
    const lb = lines.reduce((sum, [, , pack, , qty]) => sum + pounds(pack) * qty, 0);
    const theirs = elsewhere.reduce((sum, [, , , cents]) => sum + cents, 0);
    const stores = new Intl.ListFormat('en-US').format([...new Set(elsewhere.map(([store]) => store))]);
    return `<h3 class="steps-title">Option ${n + 1}: ${escape(name)}</h3>
      <p>${escape(pitch)}</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Option ${n + 1}: ${escape(name)}">
        <table class="oyster-table oyster-table-wide stack-table"><caption class="sr-only">Option ${n + 1}, ${escape(name)}, at Azure and at the makers’ own shops</caption>
          <thead><tr><th scope="col">Item</th><th scope="col">At Azure</th><th scope="col">At the maker’s shop</th><th scope="col">Good for</th></tr></thead>
          <tbody>${lines.map((azureLine, i) => row(azureLine, elsewhere[i])).join('')}</tbody>
        </table>
      </div>
      <dl class="metrics purchase-sums">
        <div><dt>The order</dt><dd>${money(order.subtotal)}</dd><dd class="purchase-sum-note">${money(azureCents(azureOrder))} of rye and ${money(azureCents(lines))} of groceries: ${money(over)} past ${whole(azureFee.under)}, so no fee</dd></div>
        <div><dt>With ${percent} shipping</dt><dd>${money(order.total)}</dd><dd class="purchase-sum-note">${money(added)} more than the rye alone (${money(rye.total)}), ${money(added / lb)} a pound</dd></div>
        <div><dt>At ${escape(stores)}</dt><dd>${money(theirs)}</dd><dd class="purchase-sum-note">The same ${lines.length === 1 ? 'bag' : `${inWords(lines.length)} bags`}, before shipping</dd></div>
      </dl>
      ${over < 100 ? `<p class="help"><strong>Only ${money(over)} over the line.</strong> If a price moves or a bag sells out, the fee comes back, so look at the cart’s subtotal before you pay.</p>` : ''}
      ${bucket ? `<p><strong>This one needs a fourth bucket.</strong> Keep the bag in its own lidded 5-gallon bucket, as with the rye: Azure’s label weighs a quarter cup at 45 g, about ${wheatLbPerGallon.toFixed(1)} lb a gallon, so ${lb} lb fills about ${(lb / wheatLbPerGallon).toFixed(1)} of its 5 gallons. The <a href="#purchase/best-bucket">bucket pick</a> and its <a href="#purchase/best-bucket-lid">lid</a> come to ${money(bucketWithLid)}, which makes this first bag ${money(added + bucketWithLid)} more than the rye alone, ${money((added + bucketWithLid) / lb)} a pound. You plan to store this bag, so Your list already buys the fourth bucket.</p>` : ''}
      ${amazon ? `<p class="help">Amazon lists ${escape(elsewhere[0][0])}’s ${escape(elsewhere[0][2])} bag too, but no price showed in search results, so <a href="${escape(amazon)}">open its listing</a> for today’s price before you buy.</p>` : ''}`;
  });
  return `${options.join('')}
      <p class="help">The groceries’ prices and stock are from Azure’s product pages, and the other prices from the makers’ own shops, all read <time datetime="${azureGroceriesChecked}">${longDate(azureGroceriesChecked)}</time>. Those shops charge shipping on top; Azure’s ${percent} is already in the totals above. Prices exclude tax.</p>`;
}

// Your Azure order (#purchase/azure): only what costs less at Azure than anywhere else on your list, with the fee and the
// drop's shipping, then everything else checked there against the buy that beats it.
function azureSection() {
  // Round amounts without cents: $50, not $50.00.
  const whole = cents => (cents % 100 ? money(cents) : `$${cents / 100}`);
  const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 }).format(azureDrop.rate);
  const line = ([, name, pack, cents, qty, url, note]) => `<tr>
              <th scope="row"><a href="${escape(url)}">${escape(name)}</a><small class="chooser-why">${escape(pack)}</small></th>
              <td data-label="How many">${qty}</td>
              <td data-label="Price"><div><strong>${money(cents * qty)}</strong>${qty > 1 ? `<small class="chooser-why">${money(cents)} each</small>` : ''}</div></td>
              <td data-label="Why"><div>${escape(note)}</div></td>
            </tr>`;
  const versusLine = row => {
    const byWeight = cents => (row.weight ? `<small class="chooser-why">${money(cents)} ${row.weight.per}</small>` : '');
    return `<tr>
              <th scope="row"><a href="${escape(row.url)}">${escape(row.label)}</a><small class="chooser-why">${escape(row.detail)}</small></th>
              <td data-label="Azure, with shipping"><div><strong>${money(row.azure)}</strong>${byWeight(row.weight?.azure)}</div></td>
              <td data-label="Buy instead"><div><strong>${money(row.cents)}</strong>${byWeight(row.weight?.instead)}<small class="chooser-why"><a href="#purchase/best-${row.best}">${escape(row.instead)}</a></small></div></td>
              <td data-label="Why"><div>${escape(row.why)}</div></td>
            </tr>`;
  };
  const { subtotal, fee, total } = azureWith();
  const rye = azureOrder.find(([id]) => id === 'rye');
  const amazonRye = amazonBestBuys['rye-azure'].value;
  const versus = azureVersus();
  // Clearing the line with the malt and the pails instead, against the fee paid and those two bought where they cost least.
  const [maltRow, pailRow] = ['malt', 'pails'].map(id => versus.find(row => row.ids.includes(id)));
  const paddedSub = subtotal + azureCents(azureElsewhere, [...maltRow.ids, ...pailRow.ids]);
  const padded = withDropShipping(paddedSub + (paddedSub < azureFee.under ? azureFee.cents : 0));
  const apart = total + maltRow.cents + pailRow.cents;
  // The bags that cost less by weight at Azure, named above the table so their lower price a pound doesn't read as a better buy.
  const cheaperByWeight = versus.filter(row => row.weight && row.weight.azure < row.weight.instead);
  const one = cheaperByWeight.length === 1;
  const byWeightNote = cheaperByWeight.length
    ? ` ${capital(new Intl.ListFormat('en-US').format(cheaperByWeight.map(row => `the ${row.weight.noun}`)))} ${one ? 'costs' : 'cost'} less by weight at Azure, but only in ${one ? 'a bag' : 'bags'} bigger than you need.`
    : '';
  return `<section class="panel" id="purchase-azure">
      <h2>Your Azure order: placed December 7</h2>
      <p class="callout"><strong>Ordered:</strong> the rye and the 25 lb bag of wheat berries (option 2 below), for pickup the week of December 13. Azure emails the date and time. The rest of this section is how the order was chosen.</p>
      <p>Of everything on your list, only the rye costs less at Azure, even with the ${whole(azureFee.cents)} Azure adds to orders under ${whole(azureFee.under)}. Everything else on your list that Azure sells costs less on Amazon or in a store, so the order is the rye and the fee. Groceries you would cook with anyway can take the fee off instead: two ways are below.</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Your Azure order">
        <table class="oyster-table oyster-table-wide stack-table"><caption class="sr-only">Your Azure order for the Tinley Park drop</caption>
          <thead><tr><th scope="col">Item</th><th scope="col">How many</th><th scope="col">Price</th><th scope="col">Why</th></tr></thead>
          <tbody>${azureOrder.map(line).join('')}</tbody>
        </table>
      </div>
      <dl class="metrics purchase-sums">
        <div><dt>The order</dt><dd>${money(subtotal)}</dd><dd class="purchase-sum-note">${fee ? `Under ${whole(azureFee.under)}, so Azure adds ${whole(fee)}` : `Over ${whole(azureFee.under)}, so no fee`}</dd></div>
        <div><dt>With ${percent} shipping</dt><dd>${money(total)}</dd><dd class="purchase-sum-note">Azure’s estimate: ${fee ? 'the order and fee' : 'the order'} × ${Number((1 + azureDrop.rate).toFixed(3))}, before tax</dd></div>
        <div><dt>The rye a pound</dt><dd>${money(total / parseFloat(rye[2]))}</dd><dd class="purchase-sum-note">Against ${money(amazonRye[3] / amazonRye[6].units)} for Amazon’s best value</dd></div>
      </dl>
      <p><strong>Checked at Azure and left out.</strong> Each of these costs less in total where the third column says.${byWeightNote}</p>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Checked at Azure and left out">
        <table class="oyster-table oyster-table-wide stack-table"><caption class="sr-only">Azure prices against the best buys that beat them</caption>
          <thead><tr><th scope="col">At Azure</th><th scope="col">Azure, with shipping</th><th scope="col">Buy instead</th><th scope="col">Why</th></tr></thead>
          <tbody>${versus.map(versusLine).join('')}</tbody>
        </table>
      </div>
      <p>Azure doesn’t sell isopropyl alcohol, hardwood pellets or a plain spray bottle.</p>
      ${fee ? `<p><strong>Skipping the fee:</strong> padding the order costs more than the fee. Clearing ${whole(azureFee.under)} with the malt and the ${inWords(R.bucketPlan.buckets.length)} pails with lids comes to ${money(padded)} with shipping, ${money(padded - apart)} more than paying the fee and buying those two where they cost least. Groceries you would cook with anyway are different: ${money(azureFee.under - subtotal)} more of them clears ${whole(azureFee.under)} and drops the fee, which is ${money(total - withDropShipping(subtotal))} with shipping. Two ways to do it, and you ordered the second:</p>${azureGroceryOptions({ whole, percent })}` : ''}
      <p class="help">Order on Azure’s site and choose the Tinley Park drop at checkout, where its next pickup date shows; <a href="#purchase/local">local pickup</a> links the drop locator. Prices and stock from Azure’s product pages, checked <time datetime="${azureOrderChecked}">${longDate(azureOrderChecked)}</time>. The fee and the ${percent} are from <a href="https://www.azurestandard.com/frequently-asked-questions">Azure’s FAQ</a>. Prices exclude tax.</p>
    </section>`;
}

/* ---------- Your list: four versions, with a have-it check on every row ---------- */
const chosenVariant = state => variantById.get(state.listVariant) ?? variantById.get(defaultVariant);

function listRow(row) {
  const name = row.url ? `<a href="${escape(row.url)}">${escape(row.name)}</a>` : escape(row.name);
  const look = row.owned ? ' class="is-have"' : row.skip ? ' class="is-skip"' : '';
  return `<tr data-list-row="${row.key}" data-tier="${row.tier}" data-cents="${row.cents}"${row.skippable ? ' data-skippable' : ''}${look}>
    <td class="list-have"><label class="inline"><input type="checkbox" data-have="${row.key}" ${row.owned ? 'checked' : ''} aria-label="I already have ${escape(row.name)}"> <span>Have it</span></label></td>
    <th scope="row">${name}${row.pack ? `<small>${escape(row.pack)}${row.retailer ? ` · ${escape(row.retailer)}` : ''}</small>` : ''}</th>
    <td data-label="Qty">${row.qty}</td>
    <td data-label="Price">${row.cents ? money(row.cents) : '—'}</td>
    <td data-label="Why" class="list-note">${row.note}</td>
  </tr>`;
}

// Each version's card shows what it still costs up front and per bucket, so the four compare at a glance.
const variantCost = (variant, state) => `${money(variantTotals(variant, state).toBuyCents)} to buy · ${money(variant.perBucket[0])} a bucket`;

// The sums box, filled on the server and refreshed in place when a check changes.
const skipNote = totals => (totals.skipCount ? `and ${totals.skipCount} you aren’t buying` : 'Tick “Have it” on anything you own');
const sums = totals => `<div><dt>Still to buy now</dt><dd data-list-buy>${money(totals.toBuyCents)}</dd><dd class="purchase-sum-note" data-list-buy-note>${totals.toBuyCount} ${totals.toBuyCount === 1 ? 'item' : 'items'}, before shipping and tax</dd></div>
  <div><dt>Already have</dt><dd data-list-have>${totals.haveCount} of ${totals.rowCount}</dd><dd class="purchase-sum-note" data-list-skip>${skipNote(totals)}</dd></div>`;

function listsSection(state) {
  const variant = chosenVariant(state);
  const totals = variantTotals(variant, state);
  const tierWord = { now: 'Buy now', later: 'Later, optional', have: 'Owned' };
  return `<section class="panel shop-lists${state.listHideHave ? ' hide-have' : ''}" id="purchase-lists" data-list-variant-id="${variant.id}">
      <h2>Your list</h2>
      <p>Four versions of the same route, from making nearly everything yourself to buying the hard parts. Pick one, tick what you already have, and the total is what’s left to buy. Rows you aren’t buying are greyed out and left out of the total.</p>
      <p>Every item below is the marked pick in the <a href="#purchase/best">best buys table</a>: Amazon unless something else costs less delivered. The still-air box parts follow the <a href="#still-air-box">still-air box guide</a>.</p>
      <fieldset class="list-toggle"><legend class="sr-only">Which version of the list</legend>
        ${listVariants.map(option => `<label class="list-option${option === variant ? ' is-on' : ''}"><input type="radio" name="list-variant" value="${option.id}" data-list-variant ${option === variant ? 'checked' : ''}><strong>${option.name}</strong><span>${option.short}</span><em data-variant-cost="${option.id}">${variantCost(option, state)}</em></label>`).join('')}
      </fieldset>
      <p class="list-summary">${variant.summary}</p>
      <p class="callout${variant.id === 'diy-pot' ? ' warn' : ''}">${variant.caveat}</p>
      <dl class="metrics purchase-sums" data-list-sums>${sums(totals)}
        <div><dt>Each bucket after the first</dt><dd>${money(variant.perBucket[0])}</dd><dd class="purchase-sum-note">${variant.perBucket[1]}, with the pellets</dd></div>
      </dl>
      <div class="list-bar"><label class="inline"><input type="checkbox" data-list-hide-have ${state.listHideHave ? 'checked' : ''}> Hide what I have or aren’t buying</label>
        <button class="small-button" type="button" data-list-add>Put what I still need on my list</button></div>
      <p class="status" data-list-status role="status"></p>
      ${variantRows(variant, state).map(([title, tier, rows]) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${escape(title)}">
        <table class="oyster-table oyster-table-wide stack-table list-table"><caption>${title} <span class="list-tier list-tier-${tier}">${tierWord[tier]}</span></caption>
          <thead><tr><th scope="col">Have it</th><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Price</th><th scope="col">Why</th></tr></thead>
          <tbody>${rows.map(listRow).join('')}</tbody>
        </table></div>`).join('')}
      <p class="help">Prices are from the catalog below, each with the date it was checked. Grain sterilizing: ${['ufSpawn', 'ucSpawn', 'grocycleGrain'].map(link).join(' · ')}. Buckets: ${link('bucket')}.</p>
    </section>`;
}

// Refresh the sums and the row's look after a have-it check, without redrawing the page.
export function refreshListSums(view, state) {
  const section = view.querySelector('#purchase-lists');
  if (!section) return;
  const totals = variantTotals(chosenVariant(state), state);
  section.querySelector('[data-list-buy]').textContent = money(totals.toBuyCents);
  section.querySelector('[data-list-buy-note]').textContent = `${totals.toBuyCount} ${totals.toBuyCount === 1 ? 'item' : 'items'}, before shipping and tax`;
  section.querySelector('[data-list-have]').textContent = `${totals.haveCount} of ${totals.rowCount}`;
  section.querySelector('[data-list-skip]').textContent = skipNote(totals);
  for (const row of section.querySelectorAll('[data-list-row]')) {
    const have = Boolean(row.querySelector('[data-have]')?.checked);
    row.classList.toggle('is-have', have);
    row.classList.toggle('is-skip', !have && row.hasAttribute('data-skippable'));
  }
  for (const option of listVariants) {
    const cost = section.querySelector(`[data-variant-cost="${option.id}"]`);
    if (cost) cost.textContent = variantCost(option, state);
  }
}

// Every catalog row the chosen version still needs, as quantities for "My list".
export function stillNeeded(state) {
  return variantRows(chosenVariant(state), state).flatMap(([, tier, rows]) => rows).filter(row => row.id && row.tier === 'now' && !row.owned && !row.skip);
}

export function purchasePage(state) {
  const quantities = state.purchaseQuantities;
  const dates = priceDates();
  const counts = { optional: 0, skip: 0 };
  for (const [id] of products) if (!defaultView.has(id)) counts[purchaseAdvice[id]?.[0] ?? 'optional'] += 1;
  return `${listsSection(state)}
    ${bestSection(state)}
    ${localPickupSection()}
    ${azureSection()}
    <section class="panel purchase-guide" id="purchase-route">
      <h2>Everything the guide has priced</h2>
      <p>The catalog behind every version above, with a reason for each item and a link to buy it.</p>
      <p class="chips"><a class="chip" href="#purchase/best">Best buys for every item</a><a class="chip" href="#plan/order">The order in the plan</a><a class="chip" href="#purchase/cultures">Where to buy the cultures</a><a class="chip" href="#starter-lab/buy">Why each bench item</a><a class="chip" href="#mushroom-tiers">A second species</a><a class="chip" href="#kits">Ready-to-fruit kits</a></p>
      <p class="help">The list below opens on the ${route.size} items your route uses and your second culture. The switch shows all ${products.length}: ${counts.optional} optional and ${counts.skip} the plan skips for now, each with a reason. Prices are in USD, checked ${dates.text}; ${dates.stale.length ? `${dates.stale.length} are more than ${PRICE_MAX_DAYS} days old and flagged` : `none is more than ${PRICE_MAX_DAYS} days old`}. Totals use the linked pack sizes and exclude shipping and tax. Amazon links open searches for comparing current offers.</p>
    </section>
    ${culturesSection()}
    <form data-purchase-filters class="purchase-filters" role="search" aria-label="Filter cultivation supplies" id="purchase-filters">
      <div class="fields">
        <label>Search supplies <input name="search" type="search" placeholder="Try agar, bucket, or vials"></label>
        <label>Growing method <select name="method"><option value="">All methods</option>${purchaseMethods.map(([key, text]) => `<option value="${key}">${text}</option>`).join('')}</select></label>
        <label>Production stage <select name="stage"><option value="">All stages</option>${purchaseCatalog.map(([title], index) => `<option value="${index}">${title}</option>`).join('')}</select></label>
      </div>
      <label class="inline purchase-view"><input type="checkbox" name="everything"> Show all ${products.length} priced items, not only the ${defaultView.size} for your route</label>
    </form>
    <div class="purchase-list-bar">
      <p class="purchase-total" data-purchase-total role="status"></p>
      <div class="purchase-bar-controls">
        <label class="inline"><input type="checkbox" data-purchase-select="route" data-purchase-route> The plan’s first order on my list</label>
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
  const of = selectedOnly ? `${selected} on your list` : showAll ? `${products.length} products` : `${defaultView.size} route items`;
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
