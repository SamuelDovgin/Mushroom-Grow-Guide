import { suppliers, sources } from './content.js';
import { catalog, money } from './cart.js';
import { displayDate } from './journal.js';
import { sectionHeading, sourcesLine } from './ui.js';
import { link } from './tools.js';
import { R, rules } from './route.js';

// Ready-to-fruit kits: where the route starts. A kit is fruited, then cloned onto agar.
// Suppliers come from content.js; prices, when the shopping list carries the kit, from the catalog.

// Supplier rows that match a priced catalog kit.
const catalogKit = { roots: 'bttr-kit', field: 'tabletop-kit', north: 'blue-kit' };
// Kits the shopping list prices that have no supplier row of their own. [catalog id, source key]
const moreKits = [['lion-kit', ''], ['pohu-kit', 'pellet']];

const sellerName = key => sources[key][0].split(' · ')[0];
const checked = item => item?.[9] ? `<small>checked ${displayDate(item[9])}</small>` : '';

function priceCell(id, listed) {
  const item = catalog.get(id);
  if (!item) return `${listed}<small>as listed, not in the shopping list</small>`;
  return `<strong>${money(item[3])}</strong>${checked(item)}`;
}

function kitRows() {
  const rows = suppliers.map(([key, role, listed, description]) => {
    const id = catalogKit[key];
    const item = id && catalog.get(id);
    return `<tr><th scope="row">${sellerName(key)}<small>${role}</small></th>
      <td data-label="What the seller says">${description}</td>
      <td data-label="Price">${priceCell(id, listed)}</td>
      <td data-label="Links">${link(key)}${item ? `<br><button class="small-button" type="button" data-add-items="${id}:1">Add to my shopping list</button>` : ''}</td></tr>`;
  });
  for (const [id, key] of moreKits) {
    const item = catalog.get(id);
    if (!item) continue;
    rows.push(`<tr><th scope="row">${item[4]}<small>${item[1]}</small></th>
      <td data-label="What the seller says">${item[7]} ${item[2]}.</td>
      <td data-label="Price">${priceCell(id, '')}</td>
      <td data-label="Links"><a href="${item[5]}">${item[4]} listing</a>${key ? ` · ${link(key)}` : ''}<br><button class="small-button" type="button" data-add-items="${id}:1">Add to my shopping list</button></td></tr>`);
  }
  return rows.join('');
}

const spores = rules.find(([id]) => id === 'spores');

export function kitsPage() {
  return `<div class="callout kits-callout"><p><strong>Your route starts with a kit.</strong> A kit is a block someone else has already grown through; all you do is fruit it. You fruit your ${R.parent.kitName} to learn the fruiting half, then clone a young mushroom from it onto agar, and the clone becomes your vault. <a href="#plan/kit">The kit in the plan</a> · <a href="#plan/clone">Clone day</a></p></div>

  <section class="lab-section">
    ${sectionHeading('kits-why', '01 / WHAT A KIT IS FOR', 'A first harvest and a culture', 'Fruit it first, then clone it. The bucket is where the clone pays off.')}
    <ul class="kits-reasons">
      <li><strong>Your first culture.</strong> A healthy kit mushroom, cloned young, gives you a strain for the price of the kit. Pearl oyster is the same species as blue oyster, so the vault, the working jars and the bucket work the same. <a href="#plan/clone">Clone day</a></li>
      <li><strong>Learning to fruit.</strong> The kit teaches misting, fresh air and when to pick while your bench and first grain bag get going.</li>
      <li><strong>Your second culture.</strong> A ${R.second.name.toLowerCase()} kit bought on sale is fruited and cloned the same way, then grown from sterile supplemented bags. <a href="#plan/lion">The plan for it</a></li>
      <li><strong>A gift or a warm-room species.</strong> Someone who wants to watch mushrooms grow with no bench at all, or a pink oyster block for a warm room. <a href="#mushroom-tiers">Choose a species</a></li>
    </ul>
  </section>

  <section class="lab-section">
    ${sectionHeading('kits-expect', '02 / WHAT TO EXPECT', 'From the box to the first harvest', 'Follow the seller’s own sheet; kits differ in how they open and how much misting they want.')}
    <ol class="steps">
      <li><span class="when">Before it arrives</span><h3>Pick the spot</h3><p>A washable tray in indirect light, at room temperature, away from heating vents and direct sun, somewhere you pass every day.</p></li>
      <li><span class="when">Day one</span><h3>Read the directions, then open it</h3><p>Some kits want a soak, others a cut in the bag and misting. Write down the date you opened it.</p></li>
      <li><span class="when">Every day</span><h3>Mist and watch</h3><p>Mist as the kit says so the opening never dries out, and look for pins: the tiny first mushrooms.</p></li>
      <li><span class="when">About 1–3 weeks after opening</span><h3>First harvest</h3><p>Sellers’ own estimates: Field &amp; Forest lists 10–21 days after the block leaves cold storage, North Spore as little as seven days, Back to the Roots about ten. Pick when the cap edges start to flatten, and weigh each flush in <a href="#grows">My grows</a>.</p></li>
      <li><span class="when">After the first flush</span><h3>Rest it and try again</h3><p>Rest or rehydrate the block the way the seller describes. Yields change from flush to flush, and a block that looks contaminated is done.</p></li>
    </ol>
    <p class="callout warn"><strong>${spores[1]}.</strong> ${spores[2]}</p>
    ${sourcesLine('field', 'north', 'roots', 'second', 'florida', 'sporeAllergy')}
  </section>

  <section class="lab-section">
    ${sectionHeading('kits-compare', '03 / WHERE TO BUY', 'Kits compared', 'Compare the delivered price, not the list price, and check the strain suits your room.')}
    <div class="table-wrap" tabindex="0" role="region" aria-label="Kits compared">
      <table class="oyster-table oyster-table-wide stack-table kits-table"><caption>Ready-to-fruit kits and block kits</caption>
        <thead><tr><th scope="col">Seller</th><th scope="col">What the seller says</th><th scope="col">Price</th><th scope="col">Links</th></tr></thead>
        <tbody>${kitRows()}</tbody>
      </table></div>
    <p class="status" data-items-status role="status"></p>
    <p class="help">Shopping-list prices are snapshots in USD, before shipping and tax; check the listing at checkout. Multi-packs make sense only after one block has fruited and you know how many you can fruit at once.</p>
    ${sourcesLine('roots', 'field', 'north', 'west', 'lion', 'pellet')}
  </section>

  <section class="lab-section">
    ${sectionHeading('kits-checklist', '04 / FIRST KIT CHECKLIST', 'Before you order', 'Five checks that save a wasted block.')}
    <ol class="kits-checklist">
      <li>Choose a ready-to-fruit block whose listed fruiting range suits your room, and look for the words “ready to fruit” or “fully colonized”.</li>
      <li>See whether it includes a mister, or have a clean spray bottle ready.</li>
      <li>Set aside a washable tray and a kitchen scale, so every flush gets weighed.</li>
      <li>Read the seller’s directions before you open it, and note the date you do.</li>
      <li>Buy one block first; divide the full checkout total by the blocks you expect to fruit before you buy a multi-pack.</li>
    </ol>
    <p class="chips"><a class="chip" href="#plan">The plan</a><a class="chip" href="#mushroom-tiers">Choose a species</a><a class="chip" href="#purchase">Shopping list</a></p>
    ${sourcesLine('florida', 'utah', 'field')}
  </section>`;
}
