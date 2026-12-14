import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';

import { API_URL } from '../config/env';

import { ApiError } from './api-error';
import { apiGet, apiPage, apiSend } from './request';

interface Call {
  url: string;
  method: string;
}

const realFetch = globalThis.fetch;
let calls: Call[] = [];

/** Answers each request with the next status and envelope. */
const answer = (...replies: Array<[number, unknown]>) => {
  calls = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({
      url: url.slice(API_URL.length),
      method: init.method ?? 'GET',
    });
    const [status, body] = replies.shift() ?? [500, null];
    return new Response(JSON.stringify(body), { status });
  }) as typeof fetch;
};

afterEach(() => {
  globalThis.fetch = realFetch;
});

test('returns the data of the envelope and drops empty query values', async () => {
  answer([200, { success: true, data: { id: 'a' } }]);
  const data = await apiGet<{ id: string }>('/contacts/a', {
    search: '',
    page: 2,
    owner: undefined,
  });
  assert.deepEqual(data, { id: 'a' });
  assert.equal(calls[0].url, '/contacts/a?page=2');
});

test('reads a page with its paging numbers', async () => {
  answer([200, { success: true, data: [1, 2], total: 7, page: 2, limit: 2 }]);
  const page = await apiPage<number>('/contacts');
  assert.deepEqual(page, { items: [1, 2], total: 7, page: 2, limit: 2 });
});

test('refreshes a staff session once and repeats the request', async () => {
  answer(
    [401, { success: false }],
    [200, { success: true }],
    [200, { success: true, data: 'ok' }]
  );
  assert.equal(await apiGet('/tickets'), 'ok');
  assert.deepEqual(
    calls.map(call => `${call.method} ${call.url}`),
    ['GET /tickets', 'POST /auth/refresh', 'GET /tickets']
  );
});

test('refreshes a portal customer with the portal route', async () => {
  answer(
    [401, { success: false }],
    [200, { success: true }],
    [200, { success: true, data: [] }]
  );
  await apiGet('/portal/me/invoices');
  assert.equal(calls[1].url, '/portal/auth/refresh');
});

test('never refreshes for a sign-in call and keeps the server message', async () => {
  answer([401, { success: false, message: 'wrong', errorCode: 'AUTH' }]);
  await assert.rejects(
    apiSend('POST', '/auth/login', { phone: '0912' }),
    (error: unknown) =>
      error instanceof ApiError &&
      error.status === 401 &&
      error.message === 'wrong' &&
      error.errorCode === 'AUTH'
  );
  assert.equal(calls.length, 1);
});

test('turns a network failure into an ApiError with status 0', async () => {
  globalThis.fetch = (async () => {
    throw new TypeError('offline');
  }) as typeof fetch;
  await assert.rejects(
    apiGet('/tasks'),
    (error: unknown) => error instanceof ApiError && error.status === 0
  );
});
