/* eslint-disable @typescript-eslint/no-require-imports -- Node native tests load the pure TypeScript module directly. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getPreservedMediaUrls } = require('../src/lib/media-removal.ts');

test('removing a cover preserves a shared gallery image and both saved and draft inline references', () => {
  const saved = 'https://res.cloudinary.com/demo/image/upload/portfolio_cms/saved.webp';
  const draft = '/uploads/draft.webp';
  assert.deepEqual(getPreservedMediaUrls([saved, draft], [draft], [`See ![before](${saved}) and ![after](${draft}).`]), [draft, saved]);
});

test('transformed URLs are preserved for backend storage-identity comparison', () => {
  const transformed = 'https://res.cloudinary.com/demo/image/upload/w_400/portfolio_cms/image.webp';
  assert.deepEqual(getPreservedMediaUrls([], [], [`<img src="${transformed}" />`]), [transformed]);
});

test('an unreferenced selected image is absent from preservation requests', () => {
  assert.deepEqual(getPreservedMediaUrls(['/uploads/removed.webp'], [undefined, ''], ['Unrelated article text']), []);
});
