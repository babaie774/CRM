import { ObjectField, ObjectState } from '../entity';
import { ObjectFieldType } from '../enum';

import {
  breakingChanges,
  canMoveState,
  checkRecordData,
  statesAreValid,
} from './object-schema.util';

const field = (
  key: string,
  type: ObjectFieldType,
  extra: Partial<ObjectField> = {}
): ObjectField => ({
  key,
  label: key,
  type,
  options: [],
  isRequired: false,
  isPortalVisible: false,
  ...extra,
});

const states: ObjectState[] = [
  { key: 'new', label: 'new', next: ['active'] },
  { key: 'active', label: 'active', next: ['retired'] },
  { key: 'retired', label: 'retired', next: [] },
];

describe('object schema util', () => {
  it('checks record data against the fields', () => {
    const fields = [
      field('serial', ObjectFieldType.TEXT, { isRequired: true }),
      field('floor', ObjectFieldType.NUMBER),
      field('kind', ObjectFieldType.SELECT, { options: ['a', 'b'] }),
      field('since', ObjectFieldType.DATE),
    ];
    const result = checkRecordData(fields, {
      serial: ' SN-1 ',
      floor: '3',
      kind: 'c',
      since: '2026-12-01',
      unknown: 'x',
    });
    expect(result.data).toEqual({ serial: 'SN-1', since: '2026-12-01' });
    expect(result.invalid).toEqual(['floor', 'kind']);
    expect(checkRecordData(fields, {}).invalid).toEqual(['serial']);
  });

  it('moves only along the life cycle', () => {
    expect(canMoveState(states, 'new', 'active')).toBe(true);
    expect(canMoveState(states, 'new', 'retired')).toBe(false);
    expect(canMoveState(states, 'retired', 'retired')).toBe(true);
    expect(statesAreValid(states, 'new')).toBe(true);
    expect(statesAreValid(states, 'gone')).toBe(false);
    expect(statesAreValid([{ key: 'a', label: 'a', next: ['b'] }], 'a')).toBe(
      false
    );
  });

  it('finds changes that break saved records', () => {
    const before = {
      fields: [
        field('serial', ObjectFieldType.TEXT),
        field('kind', ObjectFieldType.SELECT, { options: ['a', 'b'] }),
        field('unused', ObjectFieldType.TEXT),
      ],
      states,
    };
    const use = {
      usedFields: new Set(['serial', 'kind']),
      usedStates: new Set(['active']),
    };
    expect(breakingChanges(before, before, use)).toEqual([]);
    expect(
      breakingChanges(
        before,
        {
          fields: [
            field('serial', ObjectFieldType.NUMBER),
            field('kind', ObjectFieldType.SELECT, { options: ['a'] }),
          ],
          states: states.filter(state => state.key !== 'active'),
        },
        use
      )
    ).toEqual(['serial', 'kind', 'active']);
  });
});
