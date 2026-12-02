import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withDefaults } from '../journal.js';
import { homePage } from '../home.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const home = plan => homePage(withDefaults({ plan }));

test('home page: the first button follows the start date', () => {
  // No date saved, a kit that has not arrived, and a grow under way.
  assert.match(home({}), /href="#start\/checklist">Start your first grow</);
  assert.match(home({ arrival: '2999-01-01' }), /href="#start\/checklist">Get ready for your kit</);
  assert.match(home({ arrival: '2000-01-01' }), /href="#today">Open your run sheet</);
});

test('home page: shows the next task and backup prompt for a grow in progress', () => {
  const page = home({ arrival: '2000-01-01' });
  assert.match(page, /class="home-task is-/);
  assert.match(page, /href="#records\/backup">Save a backup</);
  assert.doesNotMatch(home({}), /class="home-task|class="home-backup"/);
});

test('home page: three growing paths with four distinct links each', () => {
  const page = home({});
  const cards = [...page.matchAll(/<article class="journey">([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length, 3);
  const links = cards.flatMap(([, card]) => {
    const destinations = [...card.matchAll(/<li><a href="(#[^"]+)">/g)].map(match => match[1]);
    assert.equal(destinations.length, 4);
    return destinations;
  });
  assert.equal(new Set(links).size, 12);
});
