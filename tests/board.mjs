// What the planner's and the journal's tests share: putting something on the board as the Add sheet does when you tap Add,
// moving it on, and finding its tile, its lane and its drawer in the page's HTML.
import { R } from '../route.js';
import { localDate } from '../journal.js';
import { batchSheet, vaultSheet } from '../planner-drawer.js';
import { addDefaults, addToBoard, applyGrowAction } from '../planner-moves.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

export const today = localDate();
export const S = R.bucketPlan;
// Adds one thing with what its form starts with, changed by `over`: { message, id, grow }, or { error, field }.
export function add(state, what, preset = {}, over = {}) {
  const result = addToBoard(state, { ...addDefaults(state, what, preset), ...over });
  return { ...result, grow: state.grows.find(grow => grow.id === result.id) };
}
// The same, for a test that wants the batch alone.
export const put = (state, what, preset, over) => {
  const { grow, error } = add(state, what, preset, over);
  if (!grow) throw new Error(error ?? `nothing added for ${what}`);
  return grow;
};
// Moves a batch on and returns the message.
export const act = (state, grow, action, more = {}) => applyGrowAction(state, { id: grow.id, action, ...more })[0];

// HTML as you'd read it: no tags, and ordinary spaces where the page holds a date together.
export const plain = html => String(html).replace(/<[^>]+>/g, ' ').replaceAll('\u00a0', ' ').replaceAll('\u2060', '').replace(/\s+/g, ' ').trim();
export const tile = (page, id) => page.match(new RegExp(`<a class="gp-tile[^"]*" id="batch-${id}"[\\s\\S]*?</a>`))?.[0] ?? '';
export const lane = (page, key) => page.match(new RegExp(`<section class="gp-lane is-${key}" id="batch-lane-${key}"[\\s\\S]*?</section>`))?.[0] ?? '';
export const view = (page, key) => page.split(`<section class="gp-view" id="batch-${key}"`)[1]?.split('<section class="gp-view"')[0] ?? '';
export const drawer = (state, item, day = today) => ('generation' in item ? vaultSheet : batchSheet)(state, item, day);
