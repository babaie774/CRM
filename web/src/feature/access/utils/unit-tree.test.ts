import assert from 'node:assert/strict';
import { test } from 'node:test';

import { selfAndBelow, toTreeRows } from './unit-tree';

const unit = (id: string, parentId: string | null) => ({
  id,
  name: id,
  kind: 'unit' as const,
  parentId,
  memberIds: [],
});

const units = [unit('b', 'a'), unit('a', null), unit('c', 'b'), unit('d', 'x')];

test('rows come in tree order with their depth', () => {
  assert.deepEqual(
    toTreeRows(units).map(row => `${row.unit.id}${row.depth}`),
    ['a0', 'b1', 'c2', 'd0']
  );
});

test('a unit and its descendants are found', () => {
  assert.deepEqual(selfAndBelow(units, 'a'), ['a', 'b', 'c']);
});
