import { escape } from './journal.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';
import { methods, roles, labels, agarCallout } from './culture-methods.js';
import { R, schedule } from './route.js';
import { storagePathsSection } from './storage-paths.js';
import { degenerationSection } from './degeneration.js';

// How a culture bank works, and every storage method growers use. The bank steps themselves
// live in the plan (#plan/bank, #plan/restart, #plan/year); the log lives in #bank-log.

const sections = [
  ['start', 'Start from what you have'], ['system', 'How a bank works'], ['wearout', 'How fast cultures wear out'], ['methods', 'Storage methods'], ['route', 'On your route'],
  ['labels', 'Labels and records'], ['problems', 'When something fails']
];

/* ---------- Lifespan chart (log time axis, two shades of one hue) ---------- */
const axis = [0.25, 480]; // months: one week to forty years
const ticks = [[0.25, '1 wk', true], [1, '1 mo'], [6, '6 mo', true], [12, '1 yr'], [60, '5 yr', true], [120, '10 yr'], [360, '30 yr', true]];
const position = months => 100 * (Math.log10(months) - Math.log10(axis[0])) / (Math.log10(axis[1]) - Math.log10(axis[0]));

function lifeChart() {
  const charted = methods.filter(method => method.life);
  const grid = ticks.map(([months]) => `<i style="left:${position(months).toFixed(2)}%"></i>`).join('');
  const rows = charted.map(method => {
    const [low, high] = method.life;
    const documented = method.documented?.[0] ?? high;
    const left = position(low), mid = position(high), right = position(Math.max(documented, high));
    const labelRight = right > 78;
    const label = method.lifeLabel;
    const tip = `${method.name}|Renew within ${label}|${method.documented ? 'Longest documented: ' + method.documented[1] : 'No longer survival documented'}|${roles[method.role][0]}`;
    return `<li class="life-row"><span id="life-${method.id}">${method.name}</span>
      <div class="life-track" tabindex="0" role="img" aria-labelledby="life-${method.id}" aria-describedby="life-${method.id}-text" data-tip="${escape(tip)}">${grid}
        <b style="left:${left.toFixed(2)}%;width:${Math.max(mid - left, 1.2).toFixed(2)}%"></b>
        ${documented > high ? `<b class="ext" style="left:calc(${mid.toFixed(2)}% + 2px);width:calc(${(right - mid).toFixed(2)}% - 2px)"></b>` : ''}
        <em style="${labelRight ? `right:${(100 - left).toFixed(2)}%;padding:0 .45rem 0 0` : `left:${right.toFixed(2)}%`}">${label}</em>
        <span class="visually-hidden" id="life-${method.id}-text">Renew within ${label}. ${method.documented ? 'Longest documented: ' + method.documented[1] + '.' : ''}</span>
      </div></li>`;
  }).join('');
  return `<figure class="life-chart" aria-labelledby="life-title">
    <h3 id="life-title">How long each method keeps a culture alive</h3>
    <p class="help">Log scale. Dark bars are sensible home planning windows; light extensions are the longest survival reported in studies or by suppliers, usually under lab conditions.</p>
    <div class="life-legend" aria-hidden="true"><span><i style="--swatch:var(--green)"></i>Renew within (home planning window)</span><span><i style="--swatch:#9db8a4"></i>Longest documented survival</span></div>
    <ol class="life-rows">${rows}</ol>
    <div class="life-axis" aria-hidden="true"><span></span><div>${ticks.map(([months, text, minor]) => `<span style="left:${position(months).toFixed(2)}%"${minor ? ' data-minor' : ''}>${text}</span>`).join('')}</div></div>
    <div class="life-tip" role="tooltip" hidden></div>
  </figure>`;
}

export function initLifeChart(root) {
  const chart = root.querySelector('.life-chart');
  if (!chart) return;
  const tip = chart.querySelector('.life-tip');
  const place = (track, x) => {
    const box = chart.getBoundingClientRect();
    const row = track.getBoundingClientRect();
    const anchor = x ?? track.querySelector('b').getBoundingClientRect().left;
    tip.style.top = (row.bottom - box.top + 6) + 'px';
    tip.style.left = Math.min(Math.max(anchor - box.left + 12, 8), box.width - tip.offsetWidth - 8) + 'px';
  };
  const show = (track, x) => {
    const [name, plan, documented, role] = track.dataset.tip.split('|');
    const strong = document.createElement('strong');
    strong.textContent = plan;
    const lines = [name, documented, role].map(text => {
      const line = document.createElement('span');
      line.textContent = text;
      return line;
    });
    tip.replaceChildren(strong, ...lines);
    tip.hidden = false;
    place(track, x);
    track.classList.add('is-active');
  };
  const hide = track => {
    tip.hidden = true;
    track.classList.remove('is-active');
  };
  chart.querySelectorAll('.life-track').forEach(track => {
    track.addEventListener('pointerenter', event => show(track, event.clientX));
    track.addEventListener('pointermove', event => place(track, event.clientX));
    track.addEventListener('pointerleave', () => hide(track));
    track.addEventListener('focus', () => show(track));
    track.addEventListener('blur', () => hide(track));
  });
}

/* ---------- Method cards and comparison table ---------- */
function methodCard(method) {
  const [roleName, roleStyle] = roles[method.role];
  const facts = [['Renew within', method.lifeLabel], ['Needs', method.needs], ['Effort', method.effort]];
  return `<details class="lab-card method-card" id="bank-method-${method.id}">
    <summary><span class="lab-eyebrow">${method.aka}</span><span class="lab-card-heading">${method.name}<span class="role-pill" style="${roleStyle}">${roleName}</span></span><span class="lab-answer">${method.summary}</span>
      <span class="method-facts">${facts.map(([label, value]) => `<span>${label} <b>${value}</b></span>`).join('')}</span><span class="lab-open" aria-hidden="true">Show details</span></summary>
    <div class="lab-detail method-detail">${method.body}${sourcesLine(...method.sources)}</div>
  </details>`;
}

function comparisonTable() {
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="Storage methods compared">
    <table class="oyster-table oyster-table-wide"><caption>Storage methods compared</caption>
      <thead><tr><th scope="col">Method</th><th scope="col">Renew within</th><th scope="col">Longest documented</th><th scope="col">What it needs</th><th scope="col">Best job</th></tr></thead>
      <tbody>${methods.map(method => `<tr><th scope="row"><a href="#culture-bank/method-${method.id}">${method.name}</a></th><td>${method.lifeLabel}</td><td>${method.documented ? method.documented[1] : '—'}</td><td>${method.needs}</td><td>${roles[method.role][0]}</td></tr>`).join('')}</tbody>
    </table></div>`;
}

/* ---------- Page ---------- */
// Passage arithmetic for the comparison: the vault is cut at P2, a restart goes vial → plate → Jar A,
// and each re-bank adds two transfers.
const years = 5;
const restarts = R.working.restartsPerYear;
const vaultPassage = 2;
const firstJarA = vaultPassage + 2;
const rebanks = Math.floor((years - 0.01) / R.bank.renewYears);
const lastJarA = firstJarA + 2 * rebanks;
const proveWeeks = (schedule.find(task => task.id === 'prove')?.days ?? 14) / 7;

export function cultureBankPage(state = {}) {
  return `<section class="panel guide-intro bank-intro">
    <h2>One purchase, many years of grows</h2>
    <p>A culture bank is the same idea labs use to keep a production strain stable: make a batch of identical, sealed copies right after you get the culture, then start every <strong>working</strong> culture from one of those copies instead of from the last working culture. On this site the sealed copies are <strong>the vault</strong>. Your grain and buckets always sit a few transfers from the original, however many years you keep going.</p>
    <p>For oyster, lion’s mane and shiitake, the backbone is <strong>sterile water vials</strong>: cheap and low-effort, and in a long-term study most forest mushroom cultures stored this way revived after 20 years. Backup slants in the fridge are a second kind of copy, and frozen vials are an optional extra.</p>
    <p class="lab-note"><strong>New to agar work?</strong> Start with <a href="#starter-lab">Bench and methods</a>: what to buy, a still-air box, the Instant Pot cycle, agar and the right vials. <a href="#plan">The plan</a> puts every stage on one clock.</p>
    <p class="chips"><a class="chip" href="#plan/bank">Build the bank</a><a class="chip" href="#plan/restart">Restart from the vault</a><a class="chip" href="#bank-log">Bank log</a><a class="chip" href="#starter-lab/agar-plan">Where agar is needed</a></p>
  </section>
  ${docLayout(toc('culture-bank', 'Culture bank sections', sections), `
  <section class="lab-section">
    ${sectionHeading('bank-start', '01 / START FROM WHAT YOU HAVE', 'From your starting point to a vault', 'Pick what you are starting with. The diagram shows each step to long-term storage and what the technique is called.')}
    ${storagePathsSection(state)}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-system', '02 / THE SYSTEM', 'How a culture bank works', 'Two tiers: a vault you rarely touch and working cultures you use up. Production never feeds back into the vault.')}
    <ol class="bank-tiers" aria-label="Passages from the kit to fruiting bucket">
      <li><span class="gen">P0</span><strong>The kit’s mushroom</strong><p>Cloned once, on clone day: pieces of its inside onto plates.</p></li>
      <li><span class="gen">P1–P2</span><strong>Clone and clean-up plates</strong><p>Move the cleanest growing edge to a fresh plate.</p></li>
      <li class="is-bank"><span class="gen">P2 · VAULT</span><strong>The vault</strong><p>Cut from one clean plate in one session. Sealed and kept in two places.</p>
        <ul><li>${R.bank.vials} water vials</li><li>${R.bank.slants} backup slants</li><li>Optional frozen</li></ul></li>
      <li><span class="gen">P3–P5</span><strong>Working line</strong><p>One vault vial onto a plate (P3), then Jar A, the parent jar (P4), and Jar B, the working jar (P5).</p></li>
      <li><span class="gen">P6+</span><strong>Grain and buckets</strong><p>Used up in production. Never returned to the vault.</p></li>
    </ol>
    <div class="compare-pair">
      <div><h3>Liquid-to-liquid chain</h3><span class="big">P${restarts * years}</span><p>${restarts} new jars a year for ${years} years, each started from the jar before it. Every transfer adds age and carries forward any hidden contaminant.</p></div>
      <div class="good"><h3>Culture bank</h3><span class="big">P${firstJarA}–P${lastJarA}</span><p>${restarts} restarts a year for ${years} years, each Jar A from a sealed vault vial: P${firstJarA} until the year-${R.bank.renewYears} re-bank adds two transfers, P${lastJarA} after it. Every working jar between re-banks sits the same distance from the mushroom you cloned.</p></div>
    </div>
    <p class="help compare-note">Why it matters: oyster subcultured from passage 1 to 15 showed rising DNA damage and falling yields, paddy straw mushroom stopped fruiting after a few generations of repeated subculturing, and a subcultured enoki line grew as fast as its parent on plates but fruited poorly. That last one is why the plan judges a culture by its harvest, not its plate.</p>
    ${degenerationSection()}
    <div class="rule-321" aria-label="The 3-2-1 backup rule for cultures">
      <div><b>3</b><strong>copies or more</strong><p>Many small containers, so one contaminated or dead vial costs one restart, not the strain.</p></div>
      <div><b>2</b><strong>storage methods</strong><p>The vault vials plus backup slants or frozen vials. Methods fail for different reasons.</p></div>
      <div><b>1</b><strong>somewhere else</strong><p>A second box in another fridge, drawer or house, in case of a power cut, spill or move.</p></div>
    </div>
    <p class="help">The 3-2-1 rule is borrowed from data backups. The two tiers follow the cell-bank system biotechnology uses for production cultures: a sealed bank, and working stock drawn from it.</p>
    ${sourcesLine('cellBank', 'seedLot', 'degeneration', 'degenerationStraw', 'degenerationWang', 'stametsP')}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-methods', '03 / STORAGE METHODS', 'Every way growers keep a culture', 'Compared by how long each lasts, what it needs and the job it does best. Open any method for the home procedure.')}
    ${lifeChart()}
    ${comparisonTable()}
    <div class="method-grid">${methods.map(methodCard).join('')}</div>
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-route', '04 / ON YOUR ROUTE', 'How the plan uses the bank', 'The steps live in the plan, on one clock with everything else. Here is the short version, and where each part is.')}
    <ol class="route-links">
      <li><a href="#plan/bank"><strong>Build it once</strong><span>Clone day, a clean-up plate, then ${R.bank.vials} vault vials and ${R.bank.slants} backup slants cut in one session, proved about ${proveWeeks} weeks later.</span></a></li>
      <li><a href="#plan/restart"><strong>Restart from it</strong><span>Every ${R.working.jarAMonths} months, one vault vial goes onto a plate and the plate starts a new Jar A. Jar B comes from Jar A every ${R.working.jarBMonths} months.</span></a></li>
      <li><a href="#plan/year"><strong>Keep it fresh</strong><span>Once a year, a spot check of one extra vial and ${R.bank.slants} fresh slants. Every ${R.bank.renewYears} years, a new vault.</span></a></li>
      <li><a href="#bank-log"><strong>Log it</strong><span>What is left in the vault, and when each check or re-bank is due.</span></a></li>
    </ol>
    ${agarCallout()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-labels', '05 / RECORDS', 'Labels that still make sense in five years', 'Every container gets a code you can trace back to the mushroom you cloned.')}
    ${labels()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-problems', '06 / TROUBLESHOOTING', 'When something fails', 'Most failures cost one container. Losing the strain takes several failures at once.')}
    <ul class="bank-fails">
      <li><strong>A cloudy vial, or a film or specks in it.</strong> Bin it closed. The other vials are separate containers and stay usable.</li>
      <li><strong>A plug that has not grown in ${R.bank.reviveWeeks} weeks.</strong> Try a second plug, then a second vial, then a backup slant.</li>
      <li><strong>Every stored copy failed.</strong> Clone a fresh mushroom from a fruiting bucket, or plate a few kernels from clean colonized grain, before buying the strain again.</li>
    </ul>
    <p class="chips"><a class="chip" href="#fix/vault">Fix: vials and slants, every case</a><a class="chip" href="#bank-log">Log a failed check</a></p>
  </section>`)}`;
}
