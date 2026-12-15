import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ApiError } from '../http/api-error';

import { classifyError, isQueuedChange, isRetryable } from './offline-sync';

test('no answer or a server error is kept for a later try', () => {
  assert.equal(isRetryable(new ApiError('offline', 0, 'NETWORK')), true);
  assert.equal(isRetryable(new ApiError('bad gateway', 502, 'X')), true);
  assert.equal(isRetryable(new ApiError('invalid', 400, 'X')), false);
  assert.equal(isRetryable(new Error('other')), false);
});

test('a refused change becomes a conflict, a lost session waits', () => {
  assert.equal(classifyError(new ApiError('x', 0, 'NETWORK')), 'retry');
  assert.equal(classifyError(new ApiError('x', 401, 'X')), 'signed-out');
  assert.equal(classifyError(new ApiError('x', 409, 'X')), 'conflict');
  assert.equal(classifyError(new ApiError('x', 422, 'X')), 'conflict');
});

test('a queued answer is told apart from a saved record', () => {
  assert.equal(isQueuedChange({ isQueued: true, id: 'a' }), true);
  assert.equal(isQueuedChange({ id: 'a' }), false);
  assert.equal(isQueuedChange(null), false);
});
