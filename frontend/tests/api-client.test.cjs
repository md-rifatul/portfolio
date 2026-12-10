/* eslint-disable @typescript-eslint/no-require-imports -- Node native tests load the TypeScript API client directly. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fetchApi, ApiError } = require('../src/lib/api-client.ts');

test('API validation failures expose useful field messages and retain HTTP status', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify({
    title: 'One or more validation errors occurred.',
    errors: { Subject: ['Subject is required.'], Message: ['Message must be at least 10 characters long.'] },
  }), { status: 400, headers: { 'Content-Type': 'application/json' } }));
  context.mock.method(console, 'error', () => {});
  await assert.rejects(fetchApi('/contact'), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 400);
    assert.match(error.message, /Subject is required/);
    assert.match(error.message, /10 characters/);
    return true;
  });
});

test('API client preserves Headers instances and handles successful empty responses', async (context) => {
  context.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(options.headers.get('X-Preview'), 'enabled');
    assert.equal(options.headers.get('Content-Type'), 'application/json');
    return new Response(null, { status: 204 });
  });
  assert.deepEqual(await fetchApi('/projects/example', { method: 'DELETE', headers: new Headers({ 'X-Preview': 'enabled' }) }), {});
});

test('non-JSON API failures retain their HTTP status for retry and not-found views', async (context) => {
  context.mock.method(globalThis, 'fetch', async () => new Response('Not found', { status: 404 }));
  context.mock.method(console, 'error', () => {});
  await assert.rejects(fetchApi('/projects/missing'), (error) => error instanceof ApiError && error.status === 404);
});
