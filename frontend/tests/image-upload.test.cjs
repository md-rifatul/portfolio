/* eslint-disable @typescript-eslint/no-require-imports -- Node native tests load the TypeScript API client directly. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { uploadFileApi } = require('../src/lib/api-client.ts');

test('PDF uploads retain their original content, filename, and content type', async context => {
  const bytes = new TextEncoder().encode('%PDF-1.7\nResume content');
  const file = new File([bytes], 'resume.pdf', { type: 'application/pdf' });
  context.mock.method(globalThis, 'fetch', async (_url, options) => {
    const uploaded = options.body.get('file');
    assert.equal(uploaded.name, 'resume.pdf');
    assert.equal(uploaded.type, 'application/pdf');
    assert.deepEqual(new Uint8Array(await uploaded.arrayBuffer()), bytes);
    assert.equal(options.headers['Content-Type'], undefined);
    return Response.json({ success: true, url: '/uploads/resumes/resume.pdf', publicId: 'resume.pdf' });
  });
  assert.equal((await uploadFileApi(file)).success, true);
});

test('images without a browser decoder reach the API in their original format for server conversion', async context => {
  const bytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112, 104, 101, 105, 99]);
  const file = new File([bytes], 'phone-photo.heic', { type: 'image/heic' });
  context.mock.method(globalThis, 'fetch', async (_url, options) => {
    const uploaded = options.body.get('file');
    assert.equal(uploaded.name, 'phone-photo.heic');
    assert.equal(uploaded.type, 'image/heic');
    assert.deepEqual(new Uint8Array(await uploaded.arrayBuffer()), bytes);
    return Response.json({ success: true, url: '/uploads/photo.webp', publicId: 'photo.webp' });
  });
  assert.equal((await uploadFileApi(file)).url, '/uploads/photo.webp');
});
