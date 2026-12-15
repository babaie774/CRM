import { ConditionOperator, MessageVariant } from '../enum';

import { conditionHolds, testConditions, variantFor } from './workflow.util';

describe('workflow conditions', () => {
  it('compares text without case and checks lists', () => {
    expect(conditionHolds(ConditionOperator.EQUALS, 'Tehran', 'tehran')).toBe(
      true
    );
    expect(
      conditionHolds(ConditionOperator.NOT_EQUALS, 'Tehran', 'Karaj')
    ).toBe(true);
    expect(
      conditionHolds(ConditionOperator.CONTAINS, ['vip', 'old'], 'VI')
    ).toBe(true);
    expect(conditionHolds(ConditionOperator.EQUALS, ['vip'], 'new')).toBe(
      false
    );
  });

  it('handles numbers and empty values', () => {
    expect(conditionHolds(ConditionOperator.AT_LEAST, 50, '40')).toBe(true);
    expect(conditionHolds(ConditionOperator.AT_MOST, '50', '40')).toBe(false);
    expect(conditionHolds(ConditionOperator.IS_SET, null, null)).toBe(false);
    expect(conditionHolds(ConditionOperator.IS_EMPTY, [], null)).toBe(true);
    expect(conditionHolds(ConditionOperator.EQUALS, null, 'x')).toBe(false);
    expect(conditionHolds(ConditionOperator.NOT_EQUALS, null, 'x')).toBe(false);
  });

  it('needs every condition and reports each one', () => {
    const result = testConditions(
      [
        { field: 'city', operator: ConditionOperator.EQUALS, value: 'Tehran' },
        { field: 'source', operator: ConditionOperator.IS_SET, value: null },
      ],
      { city: 'tehran', source: null }
    );
    expect(result.passed).toBe(false);
    expect(result.results.map(row => row.passed)).toEqual([true, false]);
    expect(testConditions([], {}).passed).toBe(true);
  });
});

describe('variantFor', () => {
  it('gives the first share of the list variant B', () => {
    const variants = Array.from({ length: 10 }, (_, index) =>
      variantFor(index, 10, 30)
    );
    expect(
      variants.filter(variant => variant === MessageVariant.B)
    ).toHaveLength(3);
    expect(variantFor(0, 10, 0)).toBe(MessageVariant.A);
  });
});
