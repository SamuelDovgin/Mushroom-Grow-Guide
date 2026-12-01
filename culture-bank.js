import { escape, localDate, displayDate } from './journal.js';
import { sectionHeading, toc, docLayout, sourcesLine } from './ui.js';
import { methods, roles, buildSteps, reviveSteps, schedule, labels, problems } from './culture-methods.js';

const sections = [
  ['system', 'How a bank works'], ['methods', 'Storage methods'], ['build', 'Build the bank'],
  ['revive', 'Vial to liquid culture'], ['schedule', 'Schedule'], ['planner', 'Bank planner'],
  ['tracker', 'My culture bank'], ['labels', 'Labels and records'], ['problems', 'When something fails']
];

// Storage types for the planner and tracker, matching the planning windows in culture-methods.js:
// [label, label code, check every (months), plan to re-bank within (months)]
export const storageTypes = {
  water: ['Sterile water vials', 'W', 12, 36],
  slant: ['Agar slants, refrigerated', 'S', 6, 12],
  frozen: ['Frozen vials at −80 °C or colder', 'F', 24, 120],
  homefrozen: ['Frozen vials in a home freezer', 'F', 3, 12],
  oil: ['Slants under mineral oil', 'O', 3, 6],
  lc: ['Liquid culture', 'LC', 1, 4],
  grain: ['Refrigerated spawn', 'GR', 1, 4],
  plate: ['Agar plates', 'PL', 1, 3],
  spores: ['Spore prints', 'SP', 12, 24]
};
const bankable = ['water', 'slant', 'frozen', 'homefrozen', 'oil'];

function addMonths(iso, months) {
  const date = new Date(iso + 'T12:00:00');
  const day = date.getDate();
  date.setMonth(date.getMonth() + months);
  if (date.getDate() < day) date.setDate(0);
  return localDate(date);
}

/* ---------- Lifespan chart (log time axis, two shades of one hue) ---------- */
const axis = [0.25, 480]; // months: one week to forty years
const ticks = [[0.25, '1 wk', true], [1, '1 mo'], [6, '6 mo', true], [12, '1 yr'], [60, '5 yr', true], [120, '10 yr'], [360, '30 yr', true]];
const position = months => 100 * (Math.log10(months) - Math.log10(axis[0])) / (Math.log10(axis[1]) - Math.log10(axis[0]));
const duration = months => months < 1 ? Math.round(months * 4.35) + ' wk' : months < 12 ? Math.round(months) + ' mo' : +(months / 12).toFixed(1) + ' yr';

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

/* ---------- Planner ---------- */
const plannerTypes = ['water', 'slant', 'frozen', 'homefrozen'];
export const bankPlanner = () => `<section class="panel grow-calculator" aria-labelledby="planner-title">
  <h2 id="planner-title">How long will my bank last?</h2>
  <p>Each fresh working culture opens one container, and one more goes to a yearly viability check. Keep a few containers in reserve so you can always re-bank.</p>
  <form data-tool="bank"><div class="fields">
    <label>Main storage method <select name="type">${plannerTypes.map(type => `<option value="${type}">${storageTypes[type][0]}</option>`).join('')}</select></label>
    <label>Containers banked <input required type="number" name="count" value="15" min="1" max="500" step="1"></label>
    <label>Kept in reserve for re-banking <input required type="number" name="reserve" value="3" min="0" max="100" step="1"></label>
    <label>Fresh working cultures per year <input required type="number" name="restarts" value="4" min="1" max="52" step="1"></label>
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">Passage counts assume the bank is cut from the second plate after the syringe (P2), each restart goes bank vial → plate → Jar A, and each re-bank adds two transfers. The liquid-only comparison starts every new jar from the jar before it.</p>
</section>`;

export function refreshBankPlan(form) {
  const output = form.querySelector('[data-output]');
  if (!form.checkValidity()) {
    output.textContent = 'Enter whole numbers within the ranges shown.';
    return;
  }
  const values = Object.fromEntries(new FormData(form));
  const [label, , , renewMonths] = storageTypes[values.type];
  const count = Number(values.count), reserve = Number(values.reserve), restarts = Number(values.restarts);
  if (reserve >= count) {
    output.textContent = 'Keep at least one more container than the reserve so the bank can supply a working culture.';
    return;
  }
  const perYear = restarts + 1;
  const supplyMonths = 12 * (count - reserve) / perYear;
  const cycleMonths = Math.min(supplyMonths, renewMonths);
  const limitedBy = supplyMonths <= renewMonths ? 'containers run out first' : `plan to re-bank ${label.toLowerCase()} within ${duration(renewMonths)}`;
  const years = 10;
  const rebanks = Math.max(0, Math.ceil(years * 12 / cycleMonths) - 1);
  const bankPassage = 2 + 2 * rebanks;
  const bankRoute = bankPassage + 2;
  const liquidRoute = restarts * years;
  output.innerHTML = `<strong>Re-bank about every ${duration(cycleMonths)} (${limitedBy}).</strong>
    <dl class="metrics">
      <div><dt>Containers used per year</dt><dd>${perYear}</dd></div>
      <div><dt>Bank supplies</dt><dd>${duration(supplyMonths)}</dd></div>
      <div><dt>Re-banks in ${years} years</dt><dd>${rebanks}</dd></div>
      <div><dt>Jar A in year ${years}</dt><dd>P${bankRoute}</dd></div>
      <div><dt>Liquid-to-liquid chain instead</dt><dd>P${liquidRoute}</dd></div>
    </dl>
    <p>With a bank, the jar you grow from in year ${years} is about ${bankRoute} transfers from the syringe. Starting each new jar from the last one would put it about ${liquidRoute} transfers away.</p>`;
}

/* ---------- Tracker ---------- */
function entryStatus(entry, today = localDate()) {
  const [, , checkMonths, renewMonths] = storageTypes[entry.type] ?? storageTypes.water;
  const nextCheck = addMonths(entry.lastCheck || entry.banked, checkMonths);
  const renewBy = addMonths(entry.banked, renewMonths);
  if (entry.left <= 0) return ['late', 'Empty — re-bank', nextCheck, renewBy];
  if (today > renewBy) return ['late', 'Re-bank overdue', nextCheck, renewBy];
  if (today >= addMonths(renewBy, -2)) return ['due', 'Re-bank soon', nextCheck, renewBy];
  if (today >= nextCheck) return ['due', 'Viability check due', nextCheck, renewBy];
  return ['', 'On track', nextCheck, renewBy];
}

function options(selected) {
  return Object.entries(storageTypes).map(([key, [label]]) => `<option value="${key}"${key === selected ? ' selected' : ''}>${label}</option>`).join('');
}

function bankForm(entry) {
  const today = localDate();
  return `<form data-form="bank" data-bank-form="entry" ${entry ? `data-id="${entry.id}"` : ''}>
    <div class="fields">
      <label>Strain <input name="strain" required maxlength="80" placeholder="Blue oyster (North Spore lot 1123)" value="${escape(entry?.strain)}"></label>
      <label>Short code <input name="code" maxlength="12" placeholder="BO1" value="${escape(entry?.code)}"></label>
      <label>Storage method <select name="type">${options(entry?.type ?? 'water')}</select></label>
      <label>Passage (P number) <input name="generation" type="number" min="0" max="99" step="1" required value="${entry?.generation ?? 2}"></label>
      <label>Containers made <input name="count" type="number" min="1" max="500" step="1" required value="${entry?.count ?? 12}"></label>
      ${entry ? `<label>Containers left <input name="left" type="number" min="0" max="500" step="1" required value="${entry.left}"></label>` : ''}
      <label>Date banked <input name="banked" type="date" required max="${today}" value="${entry?.banked ?? today}"></label>
      <label>Where it is stored <input name="location" maxlength="80" placeholder="Fridge door box · drawer at room temp" value="${escape(entry?.location)}"></label>
      <label>Notes <textarea name="notes" rows="2" maxlength="600" placeholder="Source plate, plug size, water volume, revival results">${escape(entry?.notes)}</textarea></label>
    </div>
    <div class="form-actions"><button class="button" type="submit">${entry ? 'Save changes' : 'Add to bank'}</button></div>
  </form>`;
}

function bankEntry(entry) {
  const [tone, statusText, nextCheck, renewBy] = entryStatus(entry);
  const [label, letter] = storageTypes[entry.type] ?? storageTypes.water;
  const title = [entry.code, entry.strain].filter(Boolean).map(escape).join(' · ');
  return `<article class="record bank-entry" id="bank-entry-${entry.id}">
    <div class="bank-entry-head">
      <div><h3 tabindex="-1">${title}</h3><p>${label} · P${entry.generation} · Banked ${displayDate(entry.banked)}${entry.location ? ' · ' + escape(entry.location) : ''}</p></div>
      <span class="status-pill ${tone}">${statusText}</span>
    </div>
    <dl class="metrics">
      <div><dt>Left</dt><dd>${entry.left} of ${entry.count}</dd></div>
      <div><dt>Next check</dt><dd>${displayDate(nextCheck)}</dd></div>
      <div><dt>Re-bank by</dt><dd>${displayDate(renewBy)}</dd></div>
    </dl>
    ${entry.notes ? `<p>${escape(entry.notes)}</p>` : ''}
    <div class="bank-actions">
      <button class="small-button" type="button" data-bank-action="use" data-id="${entry.id}" ${entry.left > 0 ? '' : 'disabled'} aria-label="Use one ${escape(label.toLowerCase())} container from ${title}">Use one ${letter}</button>
      <button class="small-button" type="button" data-bank-action="check-pass" data-id="${entry.id}">Check passed</button>
      <button class="small-button" type="button" data-bank-action="check-fail" data-id="${entry.id}">Check failed</button>
    </div>
    <details><summary>History${entry.log.length ? ` (${entry.log.length})` : ''}</summary>
      ${entry.log.length ? `<ul class="bank-log">${entry.log.slice().reverse().map(item => `<li>${displayDate(item.date)} · ${escape(item.text)}</li>`).join('')}</ul>` : '<p class="help">Nothing logged yet.</p>'}
    </details>
    <details><summary>Edit entry</summary>${bankForm(entry)}<div class="form-actions"><button class="small-button danger" type="button" data-bank-action="remove" data-id="${entry.id}">Delete entry</button></div></details>
  </article>`;
}

export function bankTracker(state, message = '') {
  const bank = state.bank;
  const left = bank.reduce((sum, entry) => sum + Math.max(0, entry.left), 0);
  const strains = new Set(bank.map(entry => (entry.code || entry.strain).toLowerCase())).size;
  const methodsUsed = new Set(bank.filter(entry => entry.left > 0 && bankable.includes(entry.type)).map(entry => entry.type)).size;
  const upcoming = bank.filter(entry => entry.left > 0).map(entry => entryStatus(entry)[2]).sort()[0];
  return `<section class="bank-tracker" data-bank-tracker aria-labelledby="bank-tracker-title">
    <p class="status" data-bank-status role="status" tabindex="-1">${escape(message)}</p>
    ${bank.length ? `<dl class="metrics bank-summary">
      <div><dt>Strains</dt><dd>${strains}</dd></div>
      <div><dt>Containers stored</dt><dd>${left}</dd></div>
      <div><dt>Next viability check</dt><dd>${upcoming ? displayDate(upcoming) : '—'}</dd></div>
    </dl>` : ''}
    ${bank.length && methodsUsed < 2 ? '<p class="callout warn"><strong>Single point of failure.</strong> Everything in this bank uses one storage method. Add a second method, such as slants beside water vials, so one failure cannot take the strain with it.</p>' : ''}
    <div class="two bank-columns">
      <div class="stack" aria-label="Banked cultures">${bank.length ? bank.map(bankEntry).join('') : '<div class="panel"><h3>No cultures banked yet</h3><p>Add each batch of vials, slants or frozen tubes as you make them. The tracker reminds you when a viability check or re-bank is due.</p></div>'}</div>
      <section class="panel"><h3 id="bank-tracker-title">Add to my bank</h3>${bankForm()}<p class="help">Saved only in this browser, alongside My grows.</p></section>
    </div>
  </section>`;
}

export function submitBank(form, state) {
  const values = Object.fromEntries(new FormData(form));
  const strain = values.strain.trim();
  if (!strain) return ['Enter a strain name.', ''];
  if (!storageTypes[values.type]) return ['Choose a storage method.', ''];
  const count = Math.floor(Number(values.count));
  const generation = Math.floor(Number(values.generation));
  if (!(count >= 1 && count <= 500) || !(generation >= 0 && generation <= 99)) return ['Check the container count and passage number.', ''];
  if (!values.banked || values.banked > localDate()) return ['Enter a banking date on or before today.', ''];
  const existing = state.bank.find(entry => entry.id === form.dataset.id);
  const left = existing ? Math.max(0, Math.min(count, Math.floor(Number(values.left)))) : count;
  const entry = {
    id: existing?.id ?? crypto.randomUUID(), log: existing?.log ?? [{ date: values.banked, text: `Banked ${count} containers` }],
    lastCheck: existing?.lastCheck ?? '', strain, code: values.code.trim().toUpperCase(), type: values.type,
    count, left, generation, banked: values.banked, location: values.location.trim(), notes: values.notes.trim()
  };
  if (existing) Object.assign(existing, entry);
  else state.bank.unshift(entry);
  return [existing ? 'Bank entry updated.' : 'Added to your culture bank.', entry.id];
}

export function bankAction(button, state, confirm) {
  const entry = state.bank.find(item => item.id === button.dataset.id);
  if (!entry) return null;
  const today = localDate();
  switch (button.dataset.bankAction) {
    case 'use':
      if (entry.left <= 0) return null;
      entry.left -= 1;
      entry.log.push({ date: today, text: `Used one container · ${entry.left} left` });
      return [`Logged one container used. ${entry.left} left.`, entry.id];
    case 'check-pass':
      entry.lastCheck = today;
      entry.log.push({ date: today, text: 'Viability check passed' });
      return ['Viability check logged.', entry.id];
    case 'check-fail':
      entry.lastCheck = today;
      entry.log.push({ date: today, text: 'Viability check failed' });
      return ['Failed check logged. Try a second container, then lean on your other storage method.', entry.id];
    case 'remove':
      if (!confirm('Delete this bank entry and its history?')) return null;
      state.bank = state.bank.filter(item => item.id !== entry.id);
      return ['Bank entry deleted.', ''];
  }
  return null;
}

/* ---------- Page ---------- */
export function cultureBankPage(state) {
  return `<section class="panel guide-intro bank-intro">
    <h2>One purchase, many years of grows</h2>
    <p>A culture bank is the same idea labs use to keep a production strain stable: make a batch of identical, sealed <strong>master</strong> copies right after you get the culture, then start every <strong>working</strong> culture from one of those copies instead of from the last working culture. Your grain and blocks always sit a few transfers from the original, however many years you keep going.</p>
    <p>For oyster, lion’s mane and shiitake, the backbone is <strong>sterile water vials</strong>: cheap and low-effort, and in a long-term study most forest mushroom cultures stored this way revived after 20 years. Fridge slants give quick access, and frozen vials are an optional extra.</p>
    <p class="lab-note"><strong>New to agar work?</strong> Start with the <a href="#starter-lab">beginner lab setup</a>: what to buy, a DIY still-air box, Instant Pot times, agar plates and the right vials. The <a href="#process">full process map</a> shows every stage in order.</p>
    <p class="chips"><a class="chip" href="#starter-lab/buy">What to buy</a><a class="chip" href="#culture-bank/build">Build the bank</a><a class="chip" href="#culture-bank/revive">Turn a vial into liquid culture</a><a class="chip" href="#culture-bank/planner">Bank planner</a><a class="chip" href="#culture-bank/tracker">My culture bank</a></p>
  </section>
  ${docLayout(toc('culture-bank', 'Culture bank sections', sections), `
  <section class="lab-section">
    ${sectionHeading('bank-system', '01 / THE SYSTEM', 'How a culture bank works', 'Two tiers: a master bank you rarely touch and working cultures you use up. Production never feeds back into the bank.')}
    <ol class="bank-tiers" aria-label="Passages from syringe to fruiting block">
      <li><span class="gen">P0</span><strong>Purchased syringe</strong><p>Used once to start plates and your first liquid culture.</p></li>
      <li><span class="gen">P1–P2</span><strong>Clean-up plates</strong><p>Move the cleanest growing edge to a fresh plate.</p></li>
      <li class="is-bank"><span class="gen">P2 · MASTER</span><strong>Master bank</strong><p>Cut from one clean plate in one session. Sealed and kept in two places.</p>
        <ul><li>Water vials</li><li>Slants</li><li>Optional frozen</li></ul></li>
      <li><span class="gen">P3–P5</span><strong>Working culture</strong><p>Revive one vial on a plate, then start Jar A and Jar B.</p></li>
      <li><span class="gen">P6+</span><strong>Grain and blocks</strong><p>Used up in production. Never returned to the bank.</p></li>
    </ol>
    <div class="compare-pair">
      <div><h3>Liquid-to-liquid chain</h3><span class="big">P20</span><p>Four new jars a year for five years, each started from the jar before it. Every transfer adds age and carries forward any hidden contaminant.</p></div>
      <div class="good"><h3>Culture bank</h3><span class="big">P4</span><p>Four restarts a year for five years, each Jar A started from a sealed vial. Every working jar sits the same distance from the syringe.</p></div>
    </div>
    <p class="help compare-note">Why it matters: oyster subcultured from passage 1 to 15 showed rising DNA damage and falling yields, and paddy straw mushroom stopped fruiting after a few generations of repeated subculturing.</p>
    <div class="rule-321" aria-label="The 3-2-1 backup rule for cultures">
      <div><b>3</b><strong>copies or more</strong><p>Many small containers, so one contaminated or dead vial costs one restart, not the strain.</p></div>
      <div><b>2</b><strong>storage methods</strong><p>Water vials plus slants or frozen vials. Methods fail for different reasons.</p></div>
      <div><b>1</b><strong>somewhere else</strong><p>A second box in another fridge, drawer or house, in case of a power cut, spill or move.</p></div>
    </div>
    <p class="help">The 3-2-1 rule is borrowed from data backups. The two-tier bank follows the master and working cell bank system used for production cultures in biotechnology.</p>
    ${sourcesLine('cellBank', 'seedLot', 'degeneration', 'degenerationStraw', 'stametsP')}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-methods', '02 / STORAGE METHODS', 'Every way growers keep a culture', 'Compared by how long each lasts, what it needs and the job it does best. Open any method for the home procedure.')}
    ${lifeChart()}
    ${comparisonTable()}
    <div class="method-grid">${methods.map(methodCard).join('')}</div>
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-build', '03 / FIRST MONTH', 'Build the bank from one syringe', 'Start production and the bank from the same syringe in week one, while the culture is young.')}
    ${buildSteps()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-revive', '04 / EACH RESTART', 'Turn a stored vial into working liquid culture', 'Open one container, prove it is clean, and grow it into your master liquid culture jar.')}
    ${reviveSteps()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-schedule', '05 / ROUTINE', 'A schedule that keeps the strain for years', 'Small, regular checks so you replace copies before they fail rather than after.')}
    ${schedule()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-planner', '06 / PLANNER', 'Size your bank', 'See how long a bank lasts at your pace and how far each working culture sits from the syringe.')}
    ${bankPlanner()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-tracker', '07 / TRACKER', 'My culture bank', 'Log each batch of containers. The tracker counts what is left and flags checks and re-banks.')}
    ${bankTracker(state)}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-labels', '08 / RECORDS', 'Labels that still make sense in five years', 'Every container gets a code you can trace back to the syringe.')}
    ${labels()}
  </section>

  <section class="lab-section">
    ${sectionHeading('bank-problems', '09 / TROUBLESHOOTING', 'When something fails', 'Most failures cost one container. Losing the strain takes several failures at once.')}
    ${problems()}
  </section>`)}`;
}

