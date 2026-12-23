import { escape, localDate, displayDate } from './journal.js';
import { sectionHeading, toc, docLayout } from './ui.js';
import { R } from './route.js';
import { bankStatus } from './calc.js';
import { checkPassed, routeStrain, strainKey, tubesOf, unitName } from './planner-model.js';

// The bank log: what is in the vault, what is left, and when each check or re-bank is due.
// Moved here from the culture bank page so it sits with the other records.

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


const duration = months => months < 1 ? Math.round(months * 4.35) + ' wk' : months < 12 ? Math.round(months) + ' mo' : +(months / 12).toFixed(1) + ' yr';

/* ---------- Planner ---------- */
const plannerTypes = ['water', 'slant', 'frozen', 'homefrozen'];
export const bankPlanner = () => `<section class="panel grow-calculator" aria-labelledby="planner-title">
  <h2 id="planner-title">How long will my bank last?</h2>
  <p>Each fresh working culture opens one container, and one more goes to a yearly viability check. Keep a few containers in reserve so you can always re-bank.</p>
  <form data-tool="bank"><div class="fields">
    <label>Main storage method <select name="type">${plannerTypes.map(type => `<option value="${type}">${storageTypes[type][0]}</option>`).join('')}</select></label>
    <label>Containers banked <input required type="number" name="count" value="${R.bank.vials}" min="1" max="500" step="1"></label>
    <label>Kept in reserve for re-banking <input required type="number" name="reserve" value="${R.bank.reserve}" min="0" max="100" step="1"></label>
    <label>Fresh working cultures per year <input required type="number" name="restarts" value="${R.working.restartsPerYear}" min="1" max="52" step="1"></label>
  </div><div class="result" data-output role="status"></div></form>
  <p class="help">Passage counts assume the bank is cut from the clean-up plate, two transfers from the mushroom you cloned (P2), each restart goes vault vial → plate → Jar A, and each re-bank adds two transfers. The liquid-only comparison starts every new jar from the jar before it.</p>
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
    <p>With a bank, the jar you grow from in year ${years} is about ${bankRoute} transfers from the mushroom you cloned. Starting each new jar from the last one would put it about ${liquidRoute} transfers away.</p>`;
}

/* ---------- Tracker ---------- */
// [tone, status, next check, re-bank by] for an entry, by its storage type. The grow planner's Vault lane reads it too.
export function entryStatus(entry, today = localDate()) {
  const [, , checkMonths, renewMonths] = storageTypes[entry.type] ?? storageTypes.water;
  return bankStatus(entry, checkMonths, renewMonths, today);
}

function options(selected) {
  return Object.entries(storageTypes).map(([key, [label]]) => `<option value="${key}"${key === selected ? ' selected' : ''}>${label}</option>`).join('');
}

function bankForm(entry) {
  const today = localDate();
  return `<form data-form="bank" data-bank-form="entry" ${entry ? `data-id="${entry.id}"` : ''}>
    <div class="fields">
      <label>Strain <input name="strain" required maxlength="80" placeholder="${R.parent.name} (cloned from the kit)" value="${escape(entry?.strain)}"></label>
      <label>Short code <input name="code" maxlength="12" placeholder="${R.parent.code}" value="${escape(entry?.code)}"></label>
      <label>Storage method <select name="type">${options(entry?.type ?? 'water')}</select></label>
      <label>Passage (P number) <input name="generation" type="number" min="0" max="99" step="1" required value="${entry?.generation ?? 2}"></label>
      <label>Containers made <input name="count" type="number" min="1" max="500" step="1" required value="${entry?.count ?? R.bank.vials}"></label>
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
  // Each entry counts by its code, else its strain however it was typed.
  const strains = new Set(bank.map(entry => entry.code ? entry.code.toLowerCase() : strainKey(entry.strain))).size;
  const methodsUsed = new Set(bank.filter(entry => entry.left > 0 && bankable.includes(entry.type)).map(entry => entry.type)).size;
  const upcoming = bank.filter(entry => entry.left > 0).map(entry => entryStatus(entry)[2]).sort()[0];
  return `<section class="bank-tracker" data-bank-tracker aria-labelledby="bank-tracker-title">
    <p class="status" data-bank-status role="status" tabindex="-1">${escape(message)}</p>
    ${bank.length ? `<dl class="metrics bank-summary">
      <div><dt>Strains</dt><dd>${strains}</dd></div>
      <div><dt>Containers stored</dt><dd>${left}</dd></div>
      <div><dt>Next viability check</dt><dd>${checkDue(upcoming)}</dd></div>
    </dl>` : ''}
    ${bank.length && methodsUsed < 2 ? '<p class="callout warn"><strong>Single point of failure.</strong> Everything in this bank uses one storage method. Add the backup slants beside the vault vials, so one failure cannot take the strain with it.</p>' : ''}
    <div class="two bank-columns">
      <div class="stack" aria-label="Banked cultures">${bank.length ? bank.map(bankEntry).join('') : '<div class="panel"><h3>Nothing banked yet</h3><p>Add the vault vials and the backup slants as two entries on banking day. The log counts what is left and reminds you when a check or re-bank is due.</p></div>'}</div>
      <section class="panel"><h3 id="bank-tracker-title">Add to my bank</h3>${bankForm()}<p class="help">Saved in this browser with your grows. <a href="#records/backup">Back it up</a> so it outlives the browser.</p></section>
    </div>
  </section>`;
}

// The bank form on the page: its entry's id, if it edits one, and its fields.
export function submitBank(form, state) {
  return saveBank(state, { id: form.dataset.id, values: Object.fromEntries(new FormData(form)) });
}

// Saves the bank form's fields as a new entry, or over the entry with that id. Returns [message, the entry's id or ''].
export function saveBank(state, { id, values }) {
  // One of the two cultures, however it was typed, is saved in the route's spelling.
  const strain = routeStrain(values.strain);
  if (!strain) return ['Enter a strain name.', ''];
  if (!storageTypes[values.type]) return ['Choose a storage method.', ''];
  const count = Math.floor(Number(values.count));
  const generation = Math.floor(Number(values.generation));
  if (!(count >= 1 && count <= 500) || !(generation >= 0 && generation <= 99)) return ['Check the container count and passage number.', ''];
  if (!values.banked || values.banked > localDate()) return ['Enter a banking date on or before today.', ''];
  const existing = id ? state.bank.find(entry => entry.id === id) : undefined;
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

// An entry's tubes by number, with the letter its storage type puts on the label (W07, S01).
export const entryTubes = entry => tubesOf(entry, (storageTypes[entry.type] ?? storageTypes.water)[1]);
const tubeLogs = { plate: 'Plated', used: 'Used', lost: 'Didn’t grow:' };

// Logs one container of an entry as used, as "Use one" does here and plating or using a vial does in the planner: the
// one with number n, or the lowest one left, with why it went ('plate', 'used' or 'lost'). Returns its tube, or null when
// there was none to use.
export function useOne(entry, date = localDate(), n = 0, why = 'used') {
  const tubes = entryTubes(entry);
  const tube = tubes.find(item => !item.state && (!n || item.n === n));
  if (!(entry.left > 0) || !tube) return null;
  // The tubes already gone keep their numbers, so the ones used before the planner kept any are written down now.
  entry.used = [...tubes.filter(item => item.state).map(item => ({ n: item.n, date: item.date, why: item.why })), { n: tube.n, date, why }];
  entry.left -= 1;
  entry.log.push({ date, text: `${tubeLogs[why] ?? tubeLogs.used} ${unitName(tube)} · ${entry.left} left` });
  return tube;
}
// Puts a tube back in the vault: the opposite of useOne, for a tap on the wrong one.
export function putBack(entry, n, today = localDate()) {
  const tubes = entryTubes(entry), tube = tubes.find(item => item.n === n && item.state);
  if (!tube) return null;
  entry.used = tubes.filter(item => item.state && item.n !== n).map(item => ({ n: item.n, date: item.date, why: item.why }));
  entry.left += 1;
  entry.log.push({ date: today, text: `Put ${unitName(tube)} back · ${entry.left} left` });
  return tube;
}

export function bankAction(button, state, confirm) {
  const entry = state.bank.find(item => item.id === button.dataset.id);
  if (!entry) return null;
  const today = localDate();
  switch (button.dataset.bankAction) {
    case 'use': {
      const tube = useOne(entry, today);
      return tube ? [`Logged ${unitName(tube)} as used. ${entry.left} left.`, entry.id] : null;
    }
    case 'check-pass':
      entry.lastCheck = today;
      entry.log.push({ date: today, text: checkPassed });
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

export function bankLogPage(state) {
  const sections = [['tracker', 'What is in the bank'], ['planner', 'How long it lasts'], ['codes', 'Culture codes']];
  return docLayout(toc('bank-log', 'Bank log sections', sections), `
  <section class="lab-section">
    ${sectionHeading('banklog-tracker', '01 / LOG', 'What is in the bank', `Log the ${R.bank.vials} vault vials and the ${R.bank.slants} backup slants as two entries on banking day. A vial you plate or use in the grow planner is marked used here; tap “Use one” for any other container you open.`)}
    <p class="help">Each entry is also in the <a href="#grows/lane-vault">Vault lane of the grow planner</a>, tube by tube under its number, and its check or re-bank shows under Today there when it comes due. <a href="#grows/add-vault">Bank a vault</a> there adds its vials and backup slants in one go.</p>
    ${bankTracker(state)}
  </section>
  <section class="lab-section">
    ${sectionHeading('banklog-planner', '02 / PLANNER', 'How long the bank lasts', 'See how long a bank lasts at your pace and how far each working culture sits from the mushroom you cloned.')}
    ${bankPlanner()}
  </section>
  <section class="lab-section">
    ${sectionHeading('banklog-codes', '03 / CODES', 'One code from vial to bucket', 'The same code goes on the vial, the jar, the grain bag and the batch in the grow planner, so every harvest traces back to its culture.')}
    <p>Write <strong>strain · passage · container · date</strong>, for example <code>${R.bank.label}</code>: strain ${R.parent.code} (${R.parent.name.toLowerCase()}, line 1), two transfers from the mushroom you cloned, water vial number 7, banked on that date. Each transfer adds one to the passage: a plate from a vial is P3, Jar A from that plate P4, Jar B P5, and the grain bag P6.</p>
    <p class="chips"><a class="chip" href="#grows">Grow planner</a><a class="chip" href="#plan/restart">Restart from the vault</a><a class="chip" href="#culture-bank/labels">Labels that last</a></p>
  </section>`);
}

// The earliest check or re-bank due across the bank, for the home page.
export function nextBankCheck(state) {
  const dates = state.bank.filter(entry => entry.left > 0).map(entry => entryStatus(entry)[2]).sort();
  return dates[0] ?? '';
}

// That date for a summary tile. A check that has come round reads as due, so a date in the past is
// never shown as the next one.
export const checkDue = (date, today = localDate()) => !date ? '—'
  : date > today ? displayDate(date)
  : date === today ? 'Due today' : `Due since ${displayDate(date)}`;
