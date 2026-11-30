import { modules, sources, species, suppliers, labTopics } from './content.js';
import { initialState, saveState, localDate, renderGrows, renderCalendar, submitJournal } from './journal.js';
import { calculators, cooking, finder, link, refreshTool } from './tools.js';

const state = initialState();
const home = document.querySelector('#home');
const view = document.querySelector('#view');
const cardIds = modules.flatMap(([id,,cards]) => cards.map((_,i) => id + '-' + (i+1)));
const totalCards = cardIds.length;
const readCount = () => cardIds.filter(id => state.read[id]).length;
document.querySelector('.section-head a[href="#learn"]').textContent = `Browse all ${totalCards} cards`;
const paths = [
  ['start', 'Start growing', 'Compare beginner kits and set up your first block.', '✿'],
  ['fundamentals', 'Understand mushrooms', 'Learn the life cycle and the terms growers use.', '◌'],
  ['environment', 'Set up your growing space', 'Get temperature, humidity, and airflow working together.', '◒'],
  ['recipes', 'Make your own grow bags', 'Try a bucket or scale a substrate recipe.', '▥'],
  ['lab', 'Cultivation Lab', 'Keep a culture library, make agar and use your Instant Pot.', '◉'],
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
  suppliers: ['Compare starter kits', 'Prices in USD are snapshots from vendor listings checked November 30, 2026. Check the listing for current stock and shipping at checkout.'],
  recipes: ['Cultivation recipes', 'Start with a published protocol for the species, spawn, and substrate you plan to use.'],
  lab: ['Cultivation Lab', 'Buy a gourmet culture once. Preserve it, prepare fresh media, and grow successive batches with a small home lab.'],
  troubleshoot: ['Troubleshooting', 'Check symptoms against your kit instructions and change one condition at a time.'],
  equipment: ['Equipment and planning', 'Start with what you have and add equipment as your grows get more consistent.'],
  grows: ['My grows', 'Keep track of active batches, harvest weights, and growing costs.'],
  calendar: ['Care calendar', 'Today’s tasks and harvest windows for your active batches.'],
  calculators: ['Growing calculators', 'Estimate cost per pound, biological efficiency, and substrate ingredients.'],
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
    <section class="panel"><h2>From delivery to harvest</h2><p><strong>Day 1</strong> Read the directions and activate the kit.</p><p><strong>Each day</strong> Check the fruiting opening, mist as directed, and look for pins.</p><p><strong>About weeks 1–3</strong> Check caps daily and harvest when mature.</p><p class="chips">${routeLink('suppliers')}${routeLink('environment')}${routeLink('harvest')}</p></section></div>`;
}

function labPage() {
  const refs = (...keys) => '<p class="help">Sources · ' + keys.map(link).join(' · ') + '</p>';
  const topic = (i, id, title) => {
    const [, answer, details, sources, extra] = labTopics[i];
    return '<section class="block" id="lab-' + id + '"><h2>' + title + '</h2><article class="panel"><p><strong>' + answer + '</strong></p><p>' + details + '</p>' + refs(...sources) + (extra ? routeLink(extra) : '') + '</article></section>';
  };
  return `<div class="panel"><p class="eyebrow">THE REPEATABLE WORKFLOW · CULINARY OYSTERS</p><h2>One culture, many harvests</h2><p>Start with an identified blue or pearl oyster strain. An agar plate lets you observe its growth; an agar slant is your refrigerated backup. Liquid culture is optional: a working agar culture can go directly to sterile grain.</p><p><strong>Purchased culture → starter plate → master slant + backup slant → working plate → grain spawn → fruiting block.</strong> An optional branch from the working plate is liquid culture, followed by grain.</p><p class="chips"><a class="chip" href="#lab/library">Culture library</a><a class="chip" href="#lab/agar">Agar recipe</a><a class="chip" href="#lab/pressure">Instant Pot evidence</a><a class="chip" href="#lab/masters">Master’s Mix</a><a class="chip" href="#lab/liquid">Liquid culture</a><a class="chip" href="#lab/straw">Straw recipe</a><a class="chip" href="#lab/shopping">Shopping and quality</a></p></div>
  <section class="block" id="lab-library"><h2>1. Build a culture library</h2>
    <div class="two"><article class="panel"><h3>Buy once: simplest equipment</h3><ul><li>Identified gourmet oyster culture syringe or living agar culture</li><li>5–10 pre-poured sterile plates and 2–3 sterile screw-cap agar slants</li><li>Still-air box or suitable HEPA workspace, sterile disposable transfer tools, labels and plate sealing film</li><li>Clean storage box in refrigerator for cold-tolerant strains</li></ul><p>Use purchased sterile plates for your first master so a media-making error does not cost your original culture. Buy agar powder and malt for subsequent working plates.</p>${refs('agarstorage','labskills','storage')}</article>
    <article class="panel"><h3>Master versus working cultures</h3><p>Label the supplier culture P0, its first starter plate P1, and subsequent transfers with their actual passage number. Make two independently labeled slants from a healthy early plate. Keep one as a backup you rarely open. Use the other to start a working plate as needed. Avoid endlessly transferring the last working plate or cloning each harvested mushroom; restart from the earliest viable master.</p><p>Keep the original culture as the supplier recommends until your backups are established. Preserve only a culture without visible suspect growth. Appearance is not proof of purity.</p>${refs('mother','psu','labskills')}</article></div>
    <article class="panel" style="margin-top:1rem"><h3>Routine from purchase to storage</h3><ol><li>Check the purchased culture on sterile agar in a clean workspace; use the supplier’s inoculation directions. Keep the dish closed while observing growth.</li><li>When the starter plate shows healthy growth, transfer to two sterile slants and a separate working plate using clean technique. Use a fresh sterile tool for each transfer and minimize exposure. Keep open flames away from alcohol and enclosed boxes.</li><li>Allow the slants to establish according to the supplier’s strain guidance; label strain, source, passage, transfer date and storage conditions.</li><li>For cold-tolerant oyster strains, refrigerate established sealed slants around 4°C in a clean secondary container. Do not freeze ordinary agar cultures. Pink oyster is not suitable for this refrigerated workflow.</li><li>Use working plates for near-term spawn batches. North Spore gives roughly 1–3 months refrigerated for plates and up to a year for slants. Schedule a viability check at six months and renew before the supplier’s storage limit; confirm a new backup grows before discarding the old one.</li></ol><p>Example record: Blue oyster / supplier lot / P2 / master A / date / check in six months. A master is a backup, not something to use up every week.</p>${refs('labskills','storage','mother','psu')}</article></section>
  <section class="block" id="lab-agar"><h2>2. Prepare agar media in Instant Pot recipe style</h2>
  <div class="two"><article class="panel"><p class="eyebrow">MALT YEAST AGAR · 250 ML</p><h3>Small batch for working plates</h3><p>Approximately 10–12 plates at 20–25 mL each, excluding losses.</p><ul><li>250 g water (250 mL; about 1 cup + 1 tbsp)</li><li>5 g light malt extract powder (0.18 oz)</li><li>5 g plain agar powder (0.18 oz)</li><li>0.5 g yeast (0.018 oz)</li></ul><p>Double all quantities for 500 mL. Weigh powders; volume measures vary. For slants, use commercially sterile PDA initially or follow the PDA formula in North Spore's guide.</p>${refs('labskills','agarstorage')}</article>
  <article class="panel"><p class="eyebrow">ORIGINAL INSTANT POT PRO 6 QT</p><h3>Experimental media treatment settings</h3><p><strong>Program:</strong> Pressure Cook · High (10.2–11.6 PSI, not 15 PSI). <strong>Research benchmark:</strong> 150 minutes at pressure in studied Instant Pot models; not a validated Pro cycle. <strong>Release:</strong> full natural release, Keep Warm off; allow an estimated 20–45 minutes or longer until the pin drops, then let hot containers cool safely. <strong>Water:</strong> manual minimum 375 mL, not a proven water allowance for long laboratory cycles.</p><p>Only attempt media heating if your exact appliance manual permits the container and load. If it does not, use a suitable pressure canner or buy sterile agar. Do not use a generic time as a sterility claim.</p>${refs('ipmanual','proofficial','ipstudy','ipagar')}</article></div>
  <article class="panel" style="margin-top:1rem"><h3>Preparation and handling</h3><ol><li>Mix measured water, malt, agar and yeast and dissolve according to the media recipe. Use a heat-rated, vented media vessel with adequate headspace, never a tightly sealed jar.</li><li>If the equipment instructions permit, use a suitable rack and keep all containers clear of steam valves. Run only an approved load and record time and pressure. Do not modify the cooker, force the lid or let it run dry.</li><li>After full natural release and safe cooling, handle molten agar in a clean workspace. Pour into sterile plates according to the media supplier’s instructions, allow to set, seal, label and store. Alternatively use purchased sterile plates or slants to eliminate the pouring step.</li><li>Retain at least one closed uninoculated plate per batch as a process check. Compare with purchased sterile media if possible. Check for visible unexpected growth before trusting working plates; absence of growth is not proof of sterility. Never open or sniff contaminated plates. Do not pressure-treat used contaminated culture materials in a food appliance.</li></ol><p><strong>Reddit versus published evidence:</strong> growers describe 20–45-minute agar cycles, but these reports lack controlled validation. The 2018 and 2025 studies required 150 minutes for their steam spore indicators; longer heat exposure can affect some media. Neither study establishes a validated cycle for this exact Pro, this recipe or every load. Use commercially sterile media for valuable master cultures; reserve home-treated media for small expendable working batches.</p>${refs('agarreddit','ipstudy','ipagar','labskills')}</article></section>
  ${topic(0,'pressure','3. What your Instant Pot can and cannot do')}
  ${topic(1,'masters','4. Master’s Mix fruiting blocks')}
  ${topic(3,'liquid','5. Optional liquid culture and grain spawn')}
  ${topic(2,'straw','6. Beginner oyster straw recipe')}
  ${topic(4,'shopping','7. Shopping, costs and quality control')}
  <section class="block"><h2>Next steps</h2><div class="panel"><p>First establish one known oyster culture and its backups. Then make a working batch and try purchased sterile grain. Only after repeat success, consider producing your own grain or dense supplemented substrate with suitable pressure equipment.</p><p class="chips">${routeLink('calculators')}${routeLink('grows')}${routeLink('recipes')}</p></div></section>`;
}

function renderContent(route) {
  switch (route) {
    case 'start': return shopping() + cards(route);
    case 'learn':
      return `<div class="panel"><p id="read-count">${readCount()} of ${totalCards} cards marked read</p>
        <progress id="read-progress" aria-label="Learning progress" value="${readCount()}" max="${totalCards}"></progress>
        <div class="chips">${modules.map(([id, title]) => `<a class="chip" href="#learn/${id}">${title}</a>`).join('')}</div></div>` + cards(route);
    case 'species':
      return '<div class="grid">' + species.map(([title, scientific, description]) =>
        `<article class="panel"><h2>${title}</h2><p><i>${scientific}</i></p><p>${description}</p></article>`).join('') + '</div>' +
        section('Species references', '<p>' + link('utah') + ' · ' + link('cornell') + '</p>');
    case 'suppliers':
      return '<div class="grid">' + suppliers.map(([key, role, price, description]) =>
        `<article class="panel"><p class="eyebrow">${role}</p><h2>${sources[key][0].split(' · ')[0]}</h2><p class="price">${price}</p><p>${description}</p><p>${link(key)}</p></article>`).join('') + '</div>';
    case 'grows': return renderGrows(state) + cards(route);
    case 'calendar': return renderCalendar(state);
    case 'calculators': return calculators();
    case 'cooking': return cooking() + cards(route);
    case 'finder': return finder();
    case 'resources':
      return '<ul class="stack panel">' + Object.keys(sources).map(key => '<li>' + link(key) + '</li>').join('') + '</ul>';
    case 'lab': return labPage();
    case 'recipes':
      return `<div class="grid">
        <article class="panel"><h2>Hardwood-chip oyster bucket</h2><p>Start with a bucket, hardwood chips, and purchased spawn. Allow several weeks for colonization and fruiting.</p><p>${link('bucket')}</p></article>
        <article class="panel"><h2>Straw oyster bags</h2><p>Follow the extension protocol for preparing straw and using purchased spawn. Allow several weeks from setup.</p><p>${link('straw')}</p></article>
        <article class="panel"><h2>Low-tech pellet blocks</h2><p>Follow the kit’s supplied instructions for eight PoHu oyster blocks. Check colonization before fruiting.</p><p>${link('pellet')}</p></article></div>` + '<div class="panel block"><h2>Ready to make cultures and substrate?</h2><p>Visit the dedicated Cultivation Lab for agar, Instant Pot media, Master’s Mix and grain spawn.</p>' + routeLink('lab') + '</div>' + cards(route);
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
  }
  document.title = isHome ? 'The Mushroom Lab | Home cultivation field guide' : routeData[route][0] + ' | The Mushroom Lab';
  if (batchId) {
    const record = document.getElementById('batch-' + batchId);
    record?.querySelector('details')?.setAttribute('open', '');
    record?.querySelector('summary')?.focus();
  }
  if (navigate) {
    const target = anchor && document.getElementById((route === 'learn' ? 'module-' : route === 'lab' ? 'lab-' : 'batch-') + anchor);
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
});

view.addEventListener('change', event => {
  const { dataset, checked } = event.target;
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

window.addEventListener('hashchange', () => {
  if (location.hash !== '#main') render({ navigate: true });
});
render({ navigate: Boolean(location.hash) });
