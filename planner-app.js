// Runs the grow planner's page: the sheet that a tile, a date or ＋ opens, the four views, and every form and button in
// the sheet. The address says what is open (#grows/<batch>, #grows/vault-<entry>, #grows/add-<what>, #grows/calendar),
// so Back closes the sheet, and a link from any page can open one. What the sheet says comes from planner-drawer.js and
// planner-add.js, what it saves goes through planner-moves.js and journal.js, and app.js owns the page behind it.
import { growForm, localDate, submitJournal } from './journal.js';
import { bankAction, entryTubes } from './bank-log.js';
import { isBankEntry, isClosed } from './planner-model.js';
import { plannerViews } from './planner.js';
import { addSheet, isAddKind, labelFields, mixLine, soakPreview } from './planner-add.js';
import { batchSheet, vaultSheet } from './planner-drawer.js';
import { countOn, shortTags } from './planner-labels.js';
import { addDefaults, addToBoard, applyGrowAction, applyLabel, applyPrepTick, applyTube, applyUnit, undoVault } from './planner-moves.js';
import { shelf } from './planner-words.js';
import { countdown, grainPrepActive, grainPrepDue, localMoment } from './grain-prep.js';

const toastSeconds = 12;
// Whether an address opens the sheet, rather than a view, a lane, a day or a recipe on the page.
export const inSheet = anchor => Boolean(anchor) && !plannerViews.some(([key]) => key === anchor) && !/^(lane|day|recipe|plan)-/.test(anchor);
// What a choice in the Add form makes you choose again: another strain has another source, label and bucket.
const resets = {
  strain: ['source', 'tube', 'name', 'count', 'bucket'], role: ['source', 'tube', 'count'], vessel: ['name', 'count'], bucket: ['count', 'strain', 'source'], source: ['tube', 'generation', 'sourcePlate'], step: []
};
const resetFields = (what, field) => what === 'broth' && field === 'role' ? [] : resets[field];

// page: { state, view, persist, redraw } from app.js. persist saves and returns a warning to add to a message, or '';
// redraw draws the planner again behind the sheet, where it was scrolled to.
export function startPlanner({ state, view, persist, redraw }) {
  const sheet = document.createElement('dialog');
  sheet.className = 'gp-sheet';
  sheet.setAttribute('aria-labelledby', 'gp-sheet-title');
  sheet.innerHTML = `<div class="gp-sheet-inner"><header class="gp-sheet-head"><span class="gp-pic sg-tokens" data-sheet-art aria-hidden="true" hidden></span><div><p class="kicker" data-sheet-kicker></p><h2 id="gp-sheet-title" tabindex="-1"></h2></div><button class="gp-close" type="button" data-sheet-close aria-label="Close">×</button></header>
    <p class="gp-sheet-status" role="status" data-sheet-status></p><div class="gp-sheet-body" data-sheet-body></div></div>`;
  document.body.append(sheet);
  const body = sheet.querySelector('[data-sheet-body]'), title = sheet.querySelector('#gp-sheet-title');
  const status = sheet.querySelector('[data-sheet-status]');

  let shown = '';          // the anchor the sheet shows, or '' while it is closed
  let current = 'board';   // the view behind it
  let preset = {};         // what the link that opened the Add sheet already knows
  let typed = {};          // the Add sheet's fields you have changed yourself, which a redraw of the form keeps
  let afterClose = null;   // what to do once the address has left the sheet
  let behind = false;      // whether a label typed in the sheet isn't on the page behind it yet

  /* ---------- Typing on a phone ---------- */
  // The keyboard lies over the bottom of the sheet without making the page any shorter. The sheet gets that much more to
  // scroll by, and the box you're in moves to the middle of what still shows whenever it would be covered.
  const port = window.visualViewport;
  function bring(box, jump = false) {
    const frame = body.getBoundingClientRect(), at = box.getBoundingClientRect(), gap = 8;
    // The Add form's button stays at the foot of the sheet, over whatever is behind it.
    const foot = body.querySelector('.gp-form-end')?.getBoundingClientRect().top ?? Infinity;
    const top = Math.max(frame.top, port?.offsetTop ?? 0), bottom = Math.min(frame.bottom, foot, port ? port.offsetTop + port.height : Infinity);
    if (jump || at.top < top + gap || at.bottom > bottom - gap) body.scrollTop += (at.top + at.bottom - top - bottom) / 2;
  }
  port?.addEventListener('resize', () => {
    const covered = port.scale > 1.01 ? 0 : Math.round(innerHeight - port.height), keys = covered > 100 ? covered : 0, box = document.activeElement;
    sheet.style.setProperty('--gp-keys', `${keys}px`);
    sheet.classList.toggle('is-typing', keys > 0);
    if (keys && body.contains(box) && box.matches('input,select,textarea')) bring(box);
  });

  /* ---------- Views and the sheet ---------- */
  function showView(name) {
    current = name;
    for (const section of view.querySelectorAll('[data-view]')) section.hidden = section.dataset.view !== name;
    for (const tab of view.querySelectorAll('[data-view-tab]')) {
      if (tab.dataset.viewTab === name) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    }
  }
  const say = (message, isProblem = false) => {
    status.textContent = message;
    status.classList.toggle('is-problem', isProblem);
  };
  // What an address shows in the sheet, or null when it isn't one of the sheet's or its batch is gone.
  function contentFor(anchor) {
    if (anchor === 'add') return addSheet(state);
    if (anchor.startsWith('add-') && isAddKind(anchor.slice(4))) return addSheet(state, anchor.slice(4), preset, formValues(anchor.slice(4)));
    if (anchor.startsWith('vault-')) {
      const entry = (state.bank ?? []).find(item => item.id === anchor.slice(6));
      return entry ? vaultSheet(state, entry, localDate()) : null;
    }
    const grow = state.grows.find(item => item.id === anchor);
    return grow ? batchSheet(state, grow, localDate()) : null;
  }
  // The Add form's fields: the route's for what has been chosen so far, under anything you typed.
  function formValues(what) {
    if (!Object.keys(typed).length || what === 'other') return null;
    const known = { ...preset };
    for (const name of Object.keys(resets)) if (name in typed) for (const other of resetFields(what, name)) delete known[other];
    for (const name of ['role', 'strain', 'vessel', 'bucket', 'step', 'source']) if (name in typed && typed[name] !== 'none') known[name] = typed[name];
    return { ...addDefaults(state, what, known), ...typed };
  }
  // Draws the sheet's content, keeping the folds that were open and, unless it is a new sheet, where it was scrolled.
  function drawSheet(anchor) {
    const content = contentFor(anchor);
    if (!content) return false;
    const same = shown === anchor, open = same ? [...body.querySelectorAll('details[open]')].map(fold => fold.dataset.fold) : [];
    const top = same ? body.scrollTop : 0;
    sheet.querySelector('[data-sheet-kicker]').innerHTML = content.kicker;
    title.innerHTML = content.title;
    const art = sheet.querySelector('[data-sheet-art]');
    art.innerHTML = content.art ?? '';
    art.hidden = !content.art;
    body.innerHTML = content.body;
    for (const fold of body.querySelectorAll('details')) if (open.includes(fold.dataset.fold)) fold.open = true;
    sheet.dataset.kind = anchor.startsWith('add') ? 'add' : 'drawer';
    shown = anchor;
    if (!sheet.open) sheet.showModal();
    body.scrollTop = top;
    return true;
  }
  function openSheet(anchor) {
    const fresh = shown !== anchor;
    if (fresh) { typed = {}; say(''); }
    if (!drawSheet(anchor)) return false;
    if (fresh) title.focus({ preventScroll: true });
    return true;
  }
  function hideSheet() {
    if (sheet.open) sheet.close();
    if (behind) refresh();
    shown = '';
    preset = {};
    typed = {};
  }
  // Leaves the sheet the way Back would, as many steps as it took to get here from the board, so the next Back goes on
  // from the board. Opened from an address or another page, it just becomes the board.
  function closeSheet(then = null) {
    afterClose = then;
    const steps = history.state?.sheet ?? 0;
    if (steps) return history.go(-steps);
    history.replaceState(history.state, '', '#grows');
    hideSheet();
    finishClose();
  }
  function finishClose() {
    const then = afterClose;
    afterClose = null;
    then?.();
    return Boolean(then);
  }

  // Shows what the address asks for, on a page already drawn: a view, a lane, a day on the calendar, or the sheet.
  // followed is where a link that was just tapped came from ({ route, anchor, sheet }), which counts the sheet's steps
  // from the board and brings a lane or a day into view. Returns 'sheet' when the sheet is open, 'placed' when it has put
  // the focus on the page itself, and '' when that is left to app.js.
  function sync(anchor = '', followed = null) {
    if (followed && inSheet(anchor)) {
      const steps = followed.route !== 'grows' ? 0 : !inSheet(followed.anchor) ? 1 : followed.sheet ? followed.sheet + 1 : 0;
      history.replaceState({ ...history.state, sheet: steps }, '');
    }
    if (plannerViews.some(([key]) => key === anchor)) showView(anchor);
    else if (anchor.startsWith('day-')) showView('calendar');
    else if (anchor.startsWith('recipe-')) showView('recipes');
    else if (anchor.startsWith('lane-')) showView('board');
    // A link to the planner itself, like the button beside Menu, opens the board, whichever view you were on.
    else if (!anchor && followed) showView('board');
    if (inSheet(anchor)) {
      if (openSheet(anchor)) return 'sheet';
      // A batch that has been deleted, or an address from another browser: the board.
      history.replaceState(history.state, '', '#grows');
    }
    hideSheet();
    if (finishClose()) return 'placed';
    const target = followed && /^(lane|day|recipe)-/.test(anchor) ? document.getElementById('batch-' + anchor) : null;
    if (!target) return '';
    const heading = target.querySelector('h2, h3') ?? target;
    if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    target.scrollIntoView();
    return 'placed';
  }
  // The same on arriving from another page or a fresh open: the tile of the batch it names is on screen behind the sheet,
  // and a view it names is right under the tabs, past the day's list.
  function arrive(anchor = '') {
    const grow = state.grows.find(item => item.id === anchor);
    showView(grow && isClosed(grow) ? 'history' : 'board');
    window.scrollTo(0, 0);
    if (inSheet(anchor)) document.getElementById('batch-' + anchor)?.scrollIntoView({ block: 'center' });
    const placed = sync(anchor, { route: '', anchor: '', sheet: 0 });
    if (placed || anchor === 'board' || !plannerViews.some(([key]) => key === anchor)) return placed;
    view.querySelector('.gp-tabs').scrollIntoView();
    view.querySelector('#gp-view-' + anchor).focus({ preventScroll: true });
    return 'placed';
  }

  /* ---------- After a change ---------- */
  // The page behind is drawn again with every change, on the view it was on; the sheet stays where it was.
  function refresh() {
    behind = false;
    redraw();
    showView(current);
  }
  // A message at the foot of the screen for a few seconds, with Undo where there is one. It lies in the page's status
  // line, which keeps its own place, so nothing on the page moves.
  let toastTimer = 0;
  function toast(message, undo = '') {
    const line = view.querySelector('[data-page-status]');
    if (!line) return;
    const bar = document.createElement('span');
    bar.className = 'toast';
    bar.textContent = message;
    if (undo) bar.insertAdjacentHTML('beforeend', ` ${undo}`);
    line.replaceChildren(bar);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { if (line.isConnected && !line.contains(document.activeElement)) line.textContent = ''; }, toastSeconds * 1000);
  }
  // A change made in the sheet: saved, the page and the sheet drawn again, and its message in the sheet. focus is what
  // takes the focus in the redrawn sheet; its title otherwise.
  function changed(message, focus = '') {
    const notice = persist();
    refresh();
    if (!drawSheet(shown)) return closeSheet(() => toast(message + notice));
    say(message + notice);
    const target = focus ? body.querySelector(focus) : null;
    // The tube you just marked stays the one chosen, so the button to put it back is there.
    if (target?.type === 'radio') {
      target.checked = true;
      showLabels(target.form);
    }
    (target ?? title).focus({ preventScroll: true });
    // A step taken shows at the top of the sheet, where it now stands.
    if (!target) body.scrollTop = 0;
  }
  // A change that ends with the sheet closed: the board, with what changed in focus.
  function done(message, id = '', undo = '') {
    const notice = persist();
    refresh();
    closeSheet(() => {
      if (id) showView('board');
      const tile = id ? document.getElementById('batch-' + id) : null;
      tile?.focus({ preventScroll: true });
      tile?.scrollIntoView({ block: 'center' });
      tile?.classList.add('is-new');
      toast(message + notice, undo);
    });
  }
  function problem(message, field = null) {
    say(message, true);
    const input = field instanceof RadioNodeList ? field[0] : field;
    if (!input) return;
    input.setAttribute('aria-invalid', 'true');
    input.focus({ preventScroll: true });
    bring(input);
  }
  const undoButton = id => `<button class="small-button" type="button" ${id.startsWith('vault-') ? `data-vault-undo="${id.slice(6)}"` : `data-grow-undo="${id}"`}>Undo</button>`;

  function undoBatch(id) {
    const [message, left] = applyGrowAction(state, { id, action: 'undo' });
    if (!message) return;
    if (sheet.open && left) return changed(message);
    if (sheet.open) return done(message);
    const notice = persist();
    refresh();
    toast(message + notice);
  }
  function undoBanking(id) {
    const [message] = undoVault(state, id);
    if (!message) return;
    if (sheet.open) return done(message);
    const notice = persist();
    refresh();
    toast(message + notice);
  }

  /* ---------- Forms ---------- */
  const forms = {
    add(form) {
      const values = Object.fromEntries(new FormData(form));
      values.used = 'used' in values && getComputedStyle(form.elements.used.closest('label')).display !== 'none';
      values.control = 'control' in values;
      const result = addToBoard(state, values);
      if (result.error) return problem(result.error, form.elements[result.field]);
      done(result.message, result.id, undoButton(result.id));
    },
    move(form) {
      const data = new FormData(form), used = form.elements.used?.checked;
      const [message, , wants] = applyGrowAction(state, { id: form.dataset.id, action: form.dataset.action, date: data.get('date'), from: data.get('from') ?? '', used, prepValues: Object.fromEntries(data) });
      if (wants) return problem(message, form.elements[wants]);
      if (message) changed(message);
    },
    'grain-prep'(form) {
      const [message, , wants] = applyGrowAction(state, { id: form.dataset.id, action: form.dataset.action, prepValues: Object.fromEntries(new FormData(form)) });
      if (wants) return problem(message, form.elements[wants]);
      if (message) changed(message);
    },
    tube(form, action) {
      const n = Number(new FormData(form).get('n')), id = form.dataset.id;
      if (action === 'plate') {
        preset = { role: 'restart', source: id, tube: n };
        return go('add-dishes');
      }
      if (action === 'broth') {
        preset = { role: 'jarB', step: 'inoculated', source: `${id}:${n}` };
        return go('add-broth');
      }
      const [message] = applyTube(state, { id, n, action });
      if (message) changed(message, `[name="n"][value="${n}"]`);
    }
  };
  /* ---------- What you wrote on each one ---------- */
  // A box in a drawer saves as you type, on the pictures at the top of the sheet too. The page behind is drawn again once
  // you leave the box, or close the sheet.
  function saveLabel(input) {
    const item = applyLabel(state, { id: input.dataset.id, n: input.dataset.own, text: input.value });
    if (!item) return;
    const notice = persist(), note = body.querySelector('[data-own-note]');
    behind = true;
    if (note) note.textContent = notice || 'Saved';
    if (isBankEntry(item)) {
      const names = shortTags(entryTubes(item));
      body.querySelectorAll('.gp-tubes b').forEach((tag, i) => { tag.textContent = names[i]; });
      return;
    }
    // The pictures' labels can take more lines or fewer, so the box is held where it was.
    const top = input.getBoundingClientRect().top;
    body.querySelector('.gp-sum > .gp-shelf').outerHTML = shelf(item, 4);
    body.scrollTop += input.getBoundingClientRect().top - top;
  }
  // Every box on show in the group a button or a box is in, top to bottom: a batch's, or a vault's vials or its slants.
  const labelBoxes = near => [...near.closest('.gp-labels, .gp-fold, .gp-rack-form, .gp-part, [data-labels]').querySelectorAll('input[data-own]')].filter(box => !box.closest('[hidden]'));
  // Fills in the ones still blank, counting on from the one before, each as if you had typed it.
  function fillLabels(button) {
    const boxes = labelBoxes(button);
    const texts = countOn(boxes.map(box => box.value), (state.bank ?? []).map(entry => entry.code));
    const blank = boxes.filter((box, i) => !box.value.trim() && texts[i]);
    if (!blank.length) return goTo(boxes.find(box => !box.value.trim()) ?? boxes[0]);
    for (const box of blank) {
      box.value = texts[boxes.indexOf(box)];
      box.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (behind) refresh();
    say(`Filled in ${blank.length}. Check ${blank.length === 1 ? 'it' : 'them'} against what you wrote.`);
    // Its button goes once none is blank.
    title.focus({ preventScroll: true });
  }
  function goTo(box, jump = false) {
    box.focus({ preventScroll: true });
    bring(box, jump);
  }
  // From the top of a batch's drawer to the box for one of its containers: the picture you tapped, or the first one blank.
  function goToLabel(at = -1) {
    const boxes = [...body.querySelectorAll('.gp-units input[data-own]')];
    goTo(boxes[at] ?? boxes.find(input => !input.value) ?? boxes[0], true);
  }
  // The vault's drawer has the label of the tube you tapped, or, once you ask, every one.
  function showLabels(form) {
    const all = form.querySelector('[data-own-all]')?.getAttribute('aria-expanded') === 'true', chosen = new FormData(form).get('n');
    for (const row of form.querySelectorAll('[data-own-row]')) {
      row.hidden = !all && row.dataset.ownRow !== chosen;
      row.querySelector('input').enterKeyHint = all && row.nextElementSibling ? 'next' : 'done';
    }
  }
  function showEvery(button) {
    const all = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', all);
    button.textContent = all ? 'Show one at a time' : `Show all ${button.form.querySelectorAll('[data-own-row]').length}`;
    button.form.querySelector('[data-own-fill]').hidden = !all;
    showLabels(button.form);
  }
  // The Add form has a box for each one you are adding, so a new number draws them again, with what you typed kept.
  const counts = ['count', 'vials', 'slants', 'control'];
  function redrawLabels(form) {
    const block = form.querySelector('[data-labels]');
    if (!block) return;
    const open = [...block.querySelectorAll('details[open]')].map(fold => fold.dataset.fold);
    block.innerHTML = labelFields({ ...typed, ...Object.fromEntries(new FormData(form)), control: form.elements.control?.checked }, state);
    for (const fold of block.querySelectorAll('details')) fold.open = open.includes(fold.dataset.fold);
  }

  // Opens another of the sheet's addresses from a button, one step further from the board.
  function go(anchor) {
    const { returnTo, sheet: steps } = history.state ?? {};
    history.pushState({ ...(returnTo ? { returnTo: { ...returnTo, steps: returnTo.steps + 1 } } : {}), sheet: steps ? steps + 1 : 0 }, '', '#grows/' + anchor);
    openSheet(anchor);
  }

  sheet.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target, kind = form.dataset.form;
    for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
    if (forms[kind]) return forms[kind](form, event.submitter?.value);
    if (!kind) return;
    // The record's own forms: a pick, the weigh-out, or a batch's fields.
    const message = submitJournal(form, state);
    if (!/(added|updated|saved)\.$/.test(message)) return problem(message);
    if (!form.dataset.id) return done(message, state.grows[0].id);
    changed(message, kind === 'weigh' ? '[data-form="weigh"] button' : kind === 'harvest' ? '[data-form="harvest"] [name="weight"]' : '');
  });

  sheet.addEventListener('change', event => {
    const input = event.target, { dataset } = input, form = input.form;
    if ('own' in dataset) {
      if (behind) refresh();
      return;
    }
    if (form?.dataset.form === 'tube') return showLabels(form);
    if ('unit' in dataset) {
      const [message] = applyUnit(state, { id: dataset.id, n: dataset.unit, value: input.value });
      if (message) changed(message, `[data-unit="${dataset.unit}"]`);
      return;
    }
    if (dataset.prep) {
      if (!applyPrepTick(state, { id: dataset.id, step: dataset.prep, checked: input.checked })) return;
      persist();
      const count = input.closest('.gp-prep').previousElementSibling?.querySelector('small'), boxes = [...input.closest('.gp-prep').querySelectorAll('[data-prep]')];
      if (count) count.textContent = `${boxes.filter(box => box.checked).length} of ${boxes.length} ticked`;
      return;
    }
    // A batch's fields follow its method, so a new Method redraws the form with what was typed.
    if (form?.dataset.form === 'grow' && input.name === 'method') {
      const holder = document.createElement('div');
      holder.innerHTML = growForm(state, state.grows.find(item => item.id === form.dataset.id), Object.fromEntries(new FormData(form)));
      const redrawn = holder.firstElementChild;
      form.replaceWith(redrawn);
      return redrawn.querySelector('[name="method"]').focus();
    }
    // What you choose in the Add form fills in the rest again, but never over what you have typed.
    if (form?.dataset.form === 'add') {
      const { name, value } = input;
      typed[name] = input.type === 'checkbox' ? input.checked : value;
      if ((['date', 'transferTime', 'strainOther'].includes(name) && form.dataset.what === 'dishes') || (['date', 'generation', 'sourcePlate', 'strainOther'].includes(name) && form.dataset.what === 'vault')) redrawLabels(form);
      const cleared = resetFields(form.dataset.what, name);
      if (!cleared) return;
      for (const other of cleared) delete typed[other];
      drawSheet(shown);
      const again = body.querySelector(`[data-form="add"] [name="${name}"]${input.type === 'radio' ? `[value="${CSS.escape(value)}"]` : ''}`);
      again?.focus({ preventScroll: true });
    }
  });
  sheet.addEventListener('input', event => {
    const form = event.target.form;
    if (event.target.dataset.id && 'own' in event.target.dataset) return saveLabel(event.target);
    if (form?.dataset.form !== 'add') return;
    if (!['radio', 'checkbox'].includes(event.target.type) && event.target.tagName !== 'SELECT') typed[event.target.name] = event.target.value;
    if (counts.includes(event.target.name)) redrawLabels(form);
    const preview = form.querySelector('[data-soak-preview]');
    if (preview) preview.innerHTML = soakPreview(Object.fromEntries(new FormData(form)));
    const line = form.querySelector('[data-mix-line]');
    if (line) line.innerHTML = mixLine(Object.fromEntries(new FormData(form)));
  });

  // Return in a label's box goes on to the next one, and puts the keyboard away after the last, instead of sending the form.
  sheet.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !event.target.matches('input[data-own]')) return;
    event.preventDefault();
    const boxes = labelBoxes(event.target), next = boxes[boxes.indexOf(event.target) + 1];
    if (next) goTo(next);
    else event.target.blur();
  });

  let pressed = null;
  sheet.addEventListener('pointerdown', event => { pressed = event.target; });
  sheet.addEventListener('click', event => {
    // A tap outside the sheet closes it; a drag that began inside it doesn't.
    if (event.target === sheet && pressed === sheet) return closeSheet();
    const picture = event.target.closest('.gp-sum .gp-unit');
    if (picture) return goToLabel([...picture.parentElement.children].indexOf(picture));
    const button = event.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if ('sheetClose' in d) return closeSheet();
    if ('ownGo' in d) return goToLabel();
    if ('ownFill' in d) return fillLabels(button);
    if ('plateSuggest' in d || 'vaultSuggest' in d) {
      if ('vaultSuggest' in d) redrawLabels(button.form);
      const boxes = [...button.form.querySelectorAll('[data-labels] input[data-own]')];
      for (const box of boxes.filter(box => !box.value.trim())) {
        box.value = box.placeholder;
        box.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if ('vaultSuggest' in d) for (const fold of button.form.querySelectorAll('[data-labels] details')) fold.open = true;
      return say('Suggested labels filled in where blank. Check them against your ' + ('vaultSuggest' in d ? 'vials and slants.' : 'dishes.'));
    }
    if ('ownAll' in d) return showEvery(button);
    if (d.growUndo) return undoBatch(d.growUndo);
    if (d.vaultUndo) return undoBanking(d.vaultUndo);
    if (d.bankAction) {
      const result = bankAction(button, state, window.confirm.bind(window));
      if (result) changed(result[0], `[data-bank-action="${d.bankAction}"]`);
      return;
    }
    if (d.removeGrow && window.confirm('Delete this batch and all its harvest entries? This can’t be undone.')) {
      state.grows = state.grows.filter(grow => grow.id !== d.removeGrow);
      return done('Batch deleted.');
    }
    if (d.removeFlush && window.confirm('Remove this harvest entry?')) {
      const grow = state.grows.find(batch => batch.id === d.id);
      grow.harvests = grow.harvests.filter(flush => flush.id !== d.removeFlush);
      changed('Harvest removed.', '[data-form="harvest"] [name="weight"]');
    }
  });
  sheet.addEventListener('cancel', event => { event.preventDefault(); closeSheet(); });

  view.addEventListener('click', event => {
    const button = event.target.closest('[data-grow-undo], [data-vault-undo]');
    if (button) return button.dataset.growUndo ? undoBatch(button.dataset.growUndo) : undoBanking(button.dataset.vaultUndo);
  });
  // A link that opens the Add sheet can carry what it already knows: the dish it was tapped on, the route's next step.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#grows/add"]');
    if (link) preset = link.dataset.add ? JSON.parse(link.dataset.add) : {};
  }, true);

  // Everything on the board counts from today, so a new day draws it again, and the sheet with it, unless you are part-way
  // through a form in it. The Add form keeps what you typed.
  function newDay() {
    refresh();
    if (!sheet.open) return;
    const edited = [...body.querySelectorAll('input:not([type=radio],[type=checkbox]), textarea')].some(input => input.value !== input.defaultValue);
    if (!edited || (shown.startsWith('add-') && shown !== 'add-other')) drawSheet(shown);
  }

  let clockState = null;
  function tickGrainClocks() {
    if (document.visibilityState !== 'visible' || !location.hash.startsWith('#grows')) return;
    const now = Date.now();
    const timed = (state.grows ?? []).filter(grainPrepActive).map(grow => [grow.id, grainPrepDue(grow.grainPrep)]).filter(([, due]) => Number.isFinite(due));
    const signature = timed.map(([id, due]) => id + ':' + (due <= now)).join('|');
    if (clockState !== null && clockState !== signature) refresh();
    clockState = signature;
    for (const node of [...view.querySelectorAll('[data-grain-due]'), ...body.querySelectorAll('[data-grain-due]')]) node.textContent = countdown(Number(node.dataset.grainDue), now);
    for (const input of body.querySelectorAll('input[type="datetime-local"][max]')) {
      const value = localMoment(now);
      // Follow the current time only while an event time is still at its original default.
      if (input.name === 'at' && document.activeElement !== input && input.value === input.defaultValue) { input.value = value; input.defaultValue = value; }
      input.max = value;
    }
  }
  setInterval(tickGrainClocks, 15000);
  document.addEventListener('visibilitychange', tickGrainClocks);
  return {
    sync, arrive, showView, newDay,
    // A message about all the records, such as a backup's, on any page: the page drawn again where it was, then the message.
    tell(message, undo = '') { refresh(); toast(message, undo); },
    view: () => current,
    contains: element => sheet.contains(element),
    // Leaving for another page closes the sheet and leaves the address alone, since it has already moved on.
    leave() { afterClose = null; behind = false; hideSheet(); current = 'board'; }
  };
}
