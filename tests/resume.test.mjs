import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePlace, lastKey } from '../resume.js';
import { storageKey } from '../journal.js';

const saved = place => JSON.stringify(place);

test('a saved place keeps its page, scroll, open cards and section', () => {
  const place = { hash: '#bucket-plan/holes', x: 0, y: 1840, openDetails: ['bucket-plan-hole-test', 3], folds: 12, section: 'bucket-plan-holes', into: 96 };
  assert.deepEqual(parsePlace(saved(place)), place);
});

test('a place saved with only a page opens that page at its top', () => {
  assert.deepEqual(parsePlace(saved({ hash: '#today' })), { hash: '#today', x: 0, y: 0, openDetails: [], folds: null, section: '', into: 0 });
});

test('the home page is a place too, with or without its hash', () => {
  assert.equal(parsePlace(saved({ hash: '', y: 640 })).y, 640);
  assert.equal(parsePlace(saved({ hash: '#home' })).hash, '#home');
});

test('a link that an older version of the site redirects is still a place', () => {
  assert.equal(parsePlace(saved({ hash: '#calendar' })).hash, '#calendar');
});

test('a missing, damaged or foreign save is no place', () => {
  for (const text of [null, undefined, '', 'not json', '[]', 'null', '7', '"#today"', saved({}), saved({ hash: 5 }), saved({ hash: 'today' }),
    saved({ hash: '#nowhere' }), saved({ hash: '#home/section' }), saved({ hash: '//example.com/' }), saved({ hash: '#today?x=1' })]) {
    assert.equal(parsePlace(text), null, String(text));
  }
});

test('the numbers and the open cards of a damaged save are cleaned', () => {
  const place = parsePlace(saved({ hash: '#plan', x: -5, y: -300, openDetails: ['a', 2, 2.5, null, {}, 'b', '7'], folds: 'many', section: 4, into: '12' }));
  assert.deepEqual(place, { hash: '#plan', x: 0, y: 0, openDetails: ['a', 2, 'b', '7'], folds: null, section: '', into: 0 });
  assert.equal(parsePlace(saved({ hash: '#plan', y: null })).y, 0);
  assert.deepEqual(parsePlace(saved({ hash: '#plan', openDetails: 'all' })).openDetails, []);
});

test('the last place is kept apart from the records, so a backup never carries it', () => {
  assert.notEqual(lastKey, storageKey);
});
