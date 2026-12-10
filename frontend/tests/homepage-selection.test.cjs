/* eslint-disable @typescript-eslint/no-require-imports -- Node native tests load the pure TypeScript module directly. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { selectHomepageItems } = require('../src/lib/homepage-selection.ts');

const published = [{ id: 'one' }, { id: 'two' }, { id: 'three' }];

test('explicit selections retain the admin chosen order', () => {
  assert.deepEqual(selectHomepageItems(published, ['three', 'one'], 2), [published[2], published[0]]);
});

test('deleted or unpublished selections never reveal unselected content', () => {
  assert.deepEqual(selectHomepageItems(published, ['unpublished'], 3), []);
  assert.deepEqual(selectHomepageItems(published, ['unpublished', 'two'], 3), [published[1]]);
});

test('a zero count hides all items even when explicit selections exist', () => {
  assert.deepEqual(selectHomepageItems(published, ['one'], 0), []);
  assert.deepEqual(selectHomepageItems(published, [], 0), []);
});

test('automatic selection respects the display limit and existing order', () => {
  assert.deepEqual(selectHomepageItems(published, [], 2), published.slice(0, 2));
});

test('limits clamp and selection leaves original data unchanged', () => {
  const items = Object.freeze(published.map(item => Object.freeze({ ...item })));
  assert.deepEqual(selectHomepageItems(items, [], -1), []);
  assert.deepEqual(selectHomepageItems(items, [], 1.9), [published[0]]);
  assert.equal(items.length, 3);
});
