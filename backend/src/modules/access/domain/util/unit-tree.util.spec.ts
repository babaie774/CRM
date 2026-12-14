import { depthOf, makesLoop, unitsUnder } from './unit-tree.util';

const UNITS = [
  { id: 'tehran', parentId: null },
  { id: 'sales', parentId: 'tehran' },
  { id: 'north', parentId: 'sales' },
  { id: 'shiraz', parentId: null },
];

describe('unit tree', () => {
  it('finds every unit under a branch, the branch included', () => {
    expect(unitsUnder(UNITS, ['tehran']).sort()).toEqual([
      'north',
      'sales',
      'tehran',
    ]);
    expect(unitsUnder(UNITS, ['shiraz'])).toEqual(['shiraz']);
  });

  it('measures depth from the root', () => {
    expect(depthOf(UNITS, null)).toBe(0);
    expect(depthOf(UNITS, 'north')).toBe(3);
  });

  it('refuses a parent inside the unit itself', () => {
    expect(makesLoop(UNITS, 'tehran', 'north')).toBe(true);
    expect(makesLoop(UNITS, 'tehran', 'tehran')).toBe(true);
    expect(makesLoop(UNITS, 'north', 'shiraz')).toBe(false);
    expect(makesLoop(UNITS, 'north', null)).toBe(false);
  });
});
