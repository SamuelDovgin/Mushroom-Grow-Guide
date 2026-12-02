// "Start from what you have": the route from six common starting points to long-term storage, with each
// technique's proper name, and every storage method ranked five ways. Shown at the top of #culture-bank.
// The method details live in culture-methods.js; this file only orders them and draws the paths.
import { R } from './route.js';
import { methods, roles } from './culture-methods.js';
import { icons } from './plan-art.js';
import { sourcesLine } from './ui.js';

// [id, name, one line, how beginner-friendly the start is (1–5), tag,
//  [what to do before it reaches agar, source keys], steps to the vault: [icon, technique, other names, what you do, passage]]
const vault = ['vault', 'Castellani water storage', 'sterile water vials · the vault · plus agar slants as backup',
  `${R.bank.plugs} plugs from the clean plate in each vial of sterile distilled water, kept cool. Slants are the second kind of copy.`];
export const starts = [
  ['kit', 'A grow kit you fruited', 'Clone a young mushroom from your own kit.', 5, 'Your start',
    ['Clone it the day you pick it: a young, firm mushroom before its cap flattens. The inside of a fresh fruit body is the cleanest tissue you will get.', ['ufSpawn']],
    [['mushrooms', 'The fruit body', 'the source · P0', 'A young, firm mushroom from the first flush.', 'P0'],
      ['plate', 'Tissue culture', 'cloning · “taking a clone”', `Tear it open and set ${R.clone.pieces} pieces of the inside on each of ${R.clone.plates} plates.`, 'P1'],
      ['wedge', 'Agar-to-agar transfer', 'A2A · clean-up transfer · isolating a clean edge', 'Cut the cleanest growing edge onto a fresh plate, away from anything that came in on the tissue.', 'P2'],
      [...vault, 'P2']]],
  ['plate', 'A bought agar plate', 'Already on agar: the shortest path to a vault.', 5, 'Shortest path',
    ['Keep it upside down and cool, and move it within a few weeks: a plate is a short-term home, not storage.', ['labskills']],
    [['plate', 'A plate culture', 'living agar · count it as your P0', 'A colonized plate from a seller. Check that it is evenly white with nothing else growing.', 'P0'],
      ['wedge', 'Agar-to-agar transfer', 'A2A · clean-up transfer', 'Cut a wedge from the growing edge onto a fresh plate, so you bank your own clean copy.', 'P1'],
      [...vault, 'P1']]],
  ['lc', 'A liquid culture syringe', 'Plate a drop first: broth hides bacteria.', 4, 'Check it on agar',
    [`Keep the syringe in the fridge until you plate it; sellers rate one for about ${R.strain.syringeFridgeMonths} months.`, ['oysterStorage']],
    [['syringe', 'Liquid culture', 'LC · a syringe of mycelium in sugary broth', 'A seller’s culture of one strain, in broth.', 'P0'],
      ['plate', 'Plating', 'LC-to-agar · “dropping” or streaking a plate', `A drop on each of ${R.syringeDay.plates} plates. White growth with nothing else shows the culture is clean.`, 'P1'],
      ['wedge', 'Agar-to-agar transfer', 'A2A · clean-up transfer', 'Move the cleanest edge to a fresh plate; never bank straight from broth.', 'P2'],
      [...vault, 'P2']]],
  ['grain', 'Colonized grain spawn', 'Plate a few kernels to get it back onto agar.', 4, 'Plate kernels',
    ['Keep fully white grain in the fridge until you plate it; refrigerated spawn keeps up to about four months.', ['oysterStorage']],
    [['grain', 'Grain spawn', 'spawn · a fully colonized jar or bag', 'Bought, or your own. Use grain that is white all the way through.', 'P0'],
      ['plate', 'Grain-to-agar transfer', 'plating kernels', 'Two or three kernels from the middle of the bag on each plate, in the still-air box.', 'P1'],
      ['wedge', 'Agar-to-agar transfer', 'A2A · often twice, since grain can carry bacteria', 'Move the cleanest edge to a fresh plate, and again if any bacterial spots show.', 'P2'],
      [...vault, 'P2']]],
  ['grocery', 'A grocery store mushroom', 'Same as a kit clone, with older tissue.', 3, 'More clean-up',
    ['Buy the freshest, firmest one you can find and clone it the same day. It was picked days ago and handled since, so expect more contaminated plates than from a kit you fruited yourself. Oyster and lion’s mane are the usual candidates; button and cremini grow on compost, not on this route.', ['ufSpawn']],
    [['mushrooms', 'The fruit body', 'the source · P0', 'The freshest, firmest mushroom in the store, cloned the day you buy it.', 'P0'],
      ['plate', 'Tissue culture', 'cloning · “taking a clone”', 'Pieces from deep inside the stem and cap, on more plates than a kit needs, since more will fail.', 'P1'],
      ['wedge', 'Agar-to-agar transfers', 'A2A · clean-up, usually twice', 'Keep moving the cleanest edge until a plate grows evenly with nothing else on it.', 'P2–P3'],
      [...vault, 'P3']]],
  ['spores', 'A spore print or spore syringe', 'New genetics, not the mushroom you saw.', 2, 'Hardest to keep',
    ['A dry spore print keeps a long time in a sealed bag, though there is little reliable data. Spores are offspring: every germination is a new genetic mix, so a strain has to be selected before it is worth banking.', ['sporesVsSpawn']],
    [['mushrooms', 'Spore print', 'print · spore syringe', 'Spores dropped from a mature cap onto foil or paper.', '—'],
      ['plate', 'Multi-spore inoculation', 'MSI · germinating spores on agar', 'Spores germinate into many different individuals that mate as they grow.', 'P0'],
      ['wedge', 'Isolation', 'sectoring · picking a sector · several A2A transfers', 'Transfer the strongest, most even sector, again and again, until one uniform culture remains.', 'P1–P3'],
      ['bucket', 'A test grow', 'strain selection', 'Fruit the isolate once before banking it: a spore line may not fruit like its parent.', 'P4'],
      [...vault, 'P4']]]
];

// Five ways to rank the storage methods. Scores are 1–5: ease from each method's effort and equipment; lasts from its home
// planning window and the longest survival documented; cost from what it needs; evidence from the studies on its card.
// best is the guide's overall order for a home grower: keeps the exact strain, lasts, has evidence, then ease and cost.
export const criteria = [['best', 'Best overall'], ['easy', 'Easiest for a beginner'], ['lasts', 'Lasts longest'], ['cost', 'Cheapest'], ['evidence', 'Strongest evidence']];
const scores = {
  //           best easy lasts cost evidence
  water:      [1, 4, 5, 5, 5],
  slant:      [2, 4, 3, 3, 3],
  frozen:     [3, 1, 5, 1, 5],
  homefrozen: [4, 3, 2, 3, 1],
  lc:         [5, 4, 2, 4, 2],
  grain:      [6, 5, 1, 4, 2],
  clone:      [7, 4, 1, 5, 2],
  plates:     [8, 2, 1, 2, 2],
  oil:        [9, 2, 2, 3, 1],
  spores:     [10, 5, 2, 5, 1]
};
// What each method is for, in a phrase, and whether it keeps the exact strain.
const verdict = {
  water: 'The backbone: years in the fridge, cheap, and the best-studied home method.',
  slant: 'The second kind of copy, renewed yearly. Methods fail for different reasons.',
  frozen: 'The longest-lasting, if you have lab access to −80 °C or liquid nitrogen.',
  homefrozen: 'A test, not a plan: home freezers are too warm for reliable cryopreservation.',
  lc: 'A working culture, not storage: months, and it hides contamination.',
  grain: 'For using up, not keeping: weeks to months.',
  clone: 'The emergency restart: clone a mushroom from your own fruiting bucket.',
  plates: 'Every transfer adds age, and plates dry out in months.',
  oil: 'Works for some fungi, weak for mushrooms.',
  spores: 'Genetic insurance only: what grows back is new genetics, not your strain.'
};
const rankedMethods = Object.keys(scores).map(id => methods.find(method => method.id === id));

const dots = (value, word) => `<span class="dots" role="img" aria-label="${word}: ${value} of 5">${'●'.repeat(value)}<i>${'●'.repeat(5 - value)}</i></span>`;

function rankItem(method) {
  const [best, easy, lasts, cost, evidence] = scores[method.id];
  const [roleName, roleStyle] = roles[method.role];
  return `<li class="rank-item" data-best="${best}" data-easy="${easy}" data-lasts="${lasts}" data-cost="${cost}" data-evidence="${evidence}">
    <div class="rank-head"><h4><a href="#culture-bank/method-${method.id}">${method.name}</a></h4><span class="rank-term">${method.aka}</span></div>
    <p>${verdict[method.id]}</p>
    <dl class="rank-meters">
      <div><dt>Easy</dt><dd>${dots(easy, 'Ease')}</dd></div><div><dt>Lasts</dt><dd>${dots(lasts, 'How long it lasts')}</dd></div>
      <div><dt>Cheap</dt><dd>${dots(cost, 'Cost')}</dd></div><div><dt>Evidence</dt><dd>${dots(evidence, 'Evidence')}</dd></div>
    </dl>
    <p class="rank-tags"><span class="role-pill" style="${roleStyle}">${roleName}</span><span>Renew within ${method.lifeLabel}</span><span>Needs: ${method.needs}</span>${method.id === 'spores' ? '<span class="fit fit-skip">Not the same strain</span>' : ''}</p>
  </li>`;
}

function pathPanel([id, name, line, ease, tag, [hold, holdKeys], steps], chosen) {
  return `<div class="path-panel" data-path="${id}"${id === chosen ? '' : ' hidden'}>
    <ol class="path-chain" aria-label="From ${name.toLowerCase()} to the vault">${steps.map(([icon, technique, terms, what, passage], i) => `<li class="${i === steps.length - 1 ? 'is-vault' : ''}">
      ${icons[icon]}<span class="path-p">${passage}</span><strong>${technique}</strong><small>${terms}</small><p>${what}</p></li>`).join('')}</ol>
    <p class="callout path-hold"><strong>Before it reaches agar.</strong> ${hold}</p>
    ${sourcesLine(...holdKeys)}
  </div>`;
}

// Terms you will meet in guides and forums, defined once.
const glossary = [
  ['Tissue culture', 'Cloning: growing a culture from a piece of a living mushroom. The clone is the same strain as the mushroom.'],
  ['Agar-to-agar transfer (A2A)', 'Moving a wedge of growing mycelium to a fresh plate. A clean-up transfer moves the cleanest edge away from contamination.'],
  ['Sector, isolation', 'A sector is a wedge of a plate that grows differently. Isolating means transferring one sector until a plate is uniform.'],
  ['Multi-spore inoculation (MSI)', 'Starting from spores. Each spore is a new genetic combination, so an MSI culture is a mix until a sector is isolated.'],
  ['Liquid culture (LC)', 'Mycelium growing in sterile sugar broth. Easy to inject, but it hides bacteria, so it is plated before it is trusted.'],
  ['Grain-to-grain (G2G)', 'Shaking colonized grain into fresh sterile grain to make more spawn. Fast, but each round adds a transfer, so it is for production, not storage.'],
  ['Passage, P value', 'How many transfers a culture is from its source. The vault keeps every working culture a fixed, small number of passages away.'],
  ['Castellani method', 'Storing agar plugs in sterile distilled water. Named for Aldo Castellani, who described it for fungi, and the backbone of this guide’s vault.'],
  ['Slant', 'A tube of agar set at an angle, colonized and kept cool: a backup copy that is renewed yearly.'],
  ['Cryopreservation', 'Freezing a culture with a protectant such as glycerol, at −80 °C or in liquid nitrogen. Home freezers are too warm to rely on.'],
  ['Strain degeneration', 'Senescence: a line that has been transferred many times can lose vigor and yield, which is why the vault exists.']
];

export function storagePathsSection(state) {
  const chosen = starts.some(([id]) => id === state.storeStart) ? state.storeStart : 'kit';
  const sort = criteria.some(([id]) => id === state.storeSort) ? state.storeSort : 'best';
  const index = criteria.findIndex(([id]) => id === sort);
  const value = method => scores[method.id][index];
  const order = (a, b) => (sort === 'best' ? value(a) - value(b) : value(b) - value(a)) || scores[a.id][0] - scores[b.id][0];
  return `<div class="store-paths sg-tokens"><fieldset class="path-toggle"><legend>Where your culture comes from</legend>
      ${starts.map(([id, name, line, ease, tag]) => `<label class="path-option${id === chosen ? ' is-on' : ''}"><input type="radio" name="store-start" value="${id}" data-store-start ${id === chosen ? 'checked' : ''}>
        <strong>${name}</strong><span>${line}</span><em>${tag} · beginner-friendly ${dots(ease, 'Beginner-friendly')}</em></label>`).join('')}
    </fieldset>
    ${starts.map(start => pathPanel(start, chosen)).join('')}
    <p class="help path-shared">From the vault on, every start is the same: one vial onto a plate, then Jar A, Jar B, grain and buckets, as in <a href="#culture-bank/system">how a bank works</a>.</p>

    <div class="rank-block">
      <h3 id="bank-rank-title">Ways to keep it, ranked</h3>
      <p class="help">Every start ends on agar, so the storage choices are the same for all of them. Pick what matters most and the list reorders.</p>
      <fieldset class="rank-toggle"><legend class="sr-only">Rank the methods by</legend>
        ${criteria.map(([id, label]) => `<label class="rank-option${id === sort ? ' is-on' : ''}"><input type="radio" name="store-sort" value="${id}" data-store-sort ${id === sort ? 'checked' : ''}>${label}</label>`).join('')}
      </fieldset>
      <p class="status" data-store-status role="status"></p>
      <ol class="rank-list" aria-labelledby="bank-rank-title">${[...rankedMethods].sort(order).map(rankItem).join('')}</ol>
      <p class="help">Scores are the guide’s judgment from each method’s card below: ease from its effort and equipment, how long it lasts from its planning window and the longest survival on record, and evidence from the studies cited. Freeze-drying, silica gel and soil storage are left out: they suit spore-forming molds, not mushrooms.</p>
    </div>

    <details class="path-glossary"><summary><strong>The names you’ll see</strong> <span>Eleven terms from guides and forums, in plain words</span></summary>
      <dl>${glossary.map(([term, text]) => `<div><dt>${term}</dt><dd>${text}</dd></div>`).join('')}</dl>
      ${sourcesLine('stametsP', 'castellani1963', 'labskills', 'sporesVsSpawn', 'degeneration', 'richter2008')}
    </details></div>`;
}

// Reorder the ranked list in place for a new criterion, so the order a screen reader hears matches what is shown.
export function sortRankList(root, sort) {
  const index = criteria.findIndex(([id]) => id === sort);
  if (index < 0) return;
  for (const list of root.querySelectorAll('.rank-list')) {
    const items = [...list.children];
    const value = item => Number(item.dataset[sort]);
    items.sort((a, b) => (sort === 'best' ? value(a) - value(b) : value(b) - value(a)) || Number(a.dataset.best) - Number(b.dataset.best));
    list.append(...items);
  }
  root.querySelectorAll('.rank-option').forEach(option => option.classList.toggle('is-on', option.querySelector('input').value === sort));
  const status = root.querySelector('[data-store-status]');
  if (status) status.textContent = `Ranked by ${criteria[index][1].toLowerCase()}.`;
}

// Show one start's path and mark its toggle.
export function showPath(root, start) {
  root.querySelectorAll('.path-panel').forEach(panel => { panel.hidden = panel.dataset.path !== start; });
  root.querySelectorAll('.path-option').forEach(option => option.classList.toggle('is-on', option.querySelector('input').value === start));
}
