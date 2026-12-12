/* eslint-disable @typescript-eslint/no-require-imports -- Node native tests load the TypeScript policy directly. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { fetchPublicJson, normalizePublicEndpoint, PublicApiError } = require('../src/lib/public-api-policy.ts');

test('public endpoint normalization allows public data and canonicalizes known query flags', () => {
  assert.equal(normalizePublicEndpoint('/profile'), '/profile');
  assert.equal(normalizePublicEndpoint('/blog/categories'), '/blog/categories');
  assert.equal(normalizePublicEndpoint('/blog/clean-architecture'), '/blog/clean-architecture');
  assert.equal(normalizePublicEndpoint('/projects?summary=true&featured=false'), '/projects?featured=false&summary=true');
});

test('public endpoint normalization rejects private, ambiguous and encoded paths', () => {
  for (const endpoint of [
    '/dashboard/stats', '/blog/admin', '/projects/../admin', '/projects/%2e%2e',
    '//example.com/profile', '/profile#private', '/projects?featured=true&featured=false',
    '/blog?draft=true', '/settings',
  ]) assert.equal(normalizePublicEndpoint(endpoint), null, endpoint);
});

test('a quick transient response is retried once and accepts a valid collection', async (context) => {
  let calls = 0;
  context.mock.method(globalThis, 'fetch', async () => {
    calls += 1;
    return calls === 1
      ? new Response('{"message":"starting"}', { status: 503 })
      : Response.json([{ id: 'post' }]);
  });
  assert.deepEqual(await fetchPublicJson('https://api.example/api', '/blog'), [{ id: 'post' }]);
  assert.equal(calls, 2);
});

test('a slow transient response and a timeout are not retried', async (context) => {
  let calls = 0;
  let now = 1000;
  let timedOut = false;
  context.mock.method(Date, 'now', () => now);
  context.mock.method(globalThis, 'fetch', async () => {
    calls += 1;
    if (timedOut) throw new DOMException('timed out', 'TimeoutError');
    now += 2001;
    return Response.json({ message: 'still starting' }, { status: 503 });
  });
  await assert.rejects(fetchPublicJson('https://api.example/api', '/profile'), error => error instanceof PublicApiError && error.status === 503);
  assert.equal(calls, 1);

  calls = 0;
  timedOut = true;
  await assert.rejects(fetchPublicJson('https://api.example/api', '/profile'), error => error.name === 'TimeoutError');
  assert.equal(calls, 1);
});

test('private endpoints and malformed public response shapes are never accepted', async (context) => {
  await assert.rejects(fetchPublicJson('https://api.example/api', '/dashboard/stats'), error => error instanceof PublicApiError && error.status === 400);
  context.mock.method(globalThis, 'fetch', async () => Response.json({ id: 'wrong-shape' }));
  await assert.rejects(fetchPublicJson('https://api.example/api', '/projects'), error => error instanceof PublicApiError && error.status === 502);
});

test('authorization failures are returned without retrying', async (context) => {
  let calls = 0;
  context.mock.method(globalThis, 'fetch', async () => { calls += 1; return Response.json({ message: 'unauthorized' }, { status: 401 }); });
  await assert.rejects(fetchPublicJson('https://api.example/api', '/profile'), error => error instanceof PublicApiError && error.status === 401);
  assert.equal(calls, 1);
});
