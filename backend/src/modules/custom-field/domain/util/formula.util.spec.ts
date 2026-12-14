import { evaluateFormula, formulaVariables } from './formula.util';

describe('formula', () => {
  it('follows precedence and parentheses', () => {
    expect(evaluateFormula('2 + 3 * 4', {})).toBe(14);
    expect(evaluateFormula('(2 + 3) * 4', {})).toBe(20);
    expect(evaluateFormula('-2 * -3', {})).toBe(6);
  });

  it('reads field values', () => {
    expect(
      evaluateFormula('quantity * unit_price - discount', {
        quantity: 3,
        unit_price: 100,
        discount: 50,
      })
    ).toBe(250);
  });

  it('returns null for a missing value or division by zero', () => {
    expect(evaluateFormula('a + b', { a: 1 })).toBeNull();
    expect(evaluateFormula('a / 0', { a: 1 })).toBeNull();
  });

  it('lists variables and rejects bad formulas', () => {
    expect(formulaVariables('a * (b + a)')).toEqual(['a', 'b']);
    expect(formulaVariables('a +')).toBeNull();
    expect(formulaVariables('alert(1)')).toBeNull();
    expect(formulaVariables('a; b')).toBeNull();
    expect(formulaVariables('(a')).toBeNull();
  });
});
