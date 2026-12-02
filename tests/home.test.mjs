import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withDefaults } from '../journal.js';
import { homePage } from '../home.js';

globalThis.crypto ??= (await import('node:crypto')).webcrypto;

const home = plan => homePage(withDefaults({ plan }));

test('home page: the first button follows the start date', () => {
  // No date saved, a kit that has not arrived, and a grow under way.
  assert.match(home({}), /href="#start\/checklist">Start with your kit</);
  assert.match(home({ arrival: '2999-01-01' }), /href="#start\/checklist">Get ready for your kit</);
  assert.match(home({ arrival: '2000-01-01' }), /href="#today">Open your run sheet</);
});

test('home page: one route of six steps, with one marked current', () => {
  const page = home({});
  assert.equal(page.match(/class="route-num"/g).length, 6);
  assert.equal(page.match(/aria-current="step"/g).length, 1);
});

test('home page: six topic cards, three explained links each, none repeated', () => {
  const page = home({});
  const links = [...page.matchAll(/<li><a href="(#[^"]+)"><span>[^<]+<\/span><small>[^<]+<\/small><\/a><\/li>/g)].map(match => match[1]);
  assert.equal(page.match(/class="topic-card"/g).length, 6);
  assert.equal(links.length, 18);
  assert.equal(new Set(links).size, 18);
});
