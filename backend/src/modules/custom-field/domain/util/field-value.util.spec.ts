import { RoleType } from '@modules/base/auth/domain/enum';

import { CustomFieldType } from '../enum';

import {
  canRoleSeeField,
  computeFields,
  FieldShape,
  isFieldShown,
  normalizeFieldValue,
} from './field-value.util';

const field = (overrides: Partial<FieldShape>): FieldShape => ({
  key: 'f',
  type: CustomFieldType.TEXT,
  options: [],
  visibleRoles: [],
  condition: null,
  formula: null,
  ...overrides,
});

describe('normalizeFieldValue', () => {
  it('trims text and clears empty values', () => {
    expect(normalizeFieldValue(field({}), '  hi ')).toBe('hi');
    expect(normalizeFieldValue(field({}), '')).toBeNull();
    expect(normalizeFieldValue(field({}), 5)).toBeUndefined();
  });

  it('accepts numbers and numeric strings only', () => {
    const numeric = field({ type: CustomFieldType.NUMBER });
    expect(normalizeFieldValue(numeric, '12.5')).toBe(12.5);
    expect(normalizeFieldValue(numeric, 'x')).toBeUndefined();
  });

  it('checks dates', () => {
    const day = field({ type: CustomFieldType.DATE });
    expect(normalizeFieldValue(day, '2026-12-14')).toBe('2026-12-14');
    expect(normalizeFieldValue(day, '2026-13-40')).toBeUndefined();
  });

  it('keeps select values inside the options', () => {
    const select = field({ type: CustomFieldType.SELECT, options: ['a', 'b'] });
    const multi = field({
      type: CustomFieldType.MULTI_SELECT,
      options: ['a', 'b'],
    });
    expect(normalizeFieldValue(select, 'a')).toBe('a');
    expect(normalizeFieldValue(select, 'c')).toBeUndefined();
    expect(normalizeFieldValue(multi, ['a', 'a', 'b'])).toEqual(['a', 'b']);
    expect(normalizeFieldValue(multi, ['c'])).toBeUndefined();
  });

  it('never writes a computed field', () => {
    const computed = field({ type: CustomFieldType.COMPUTED });
    expect(normalizeFieldValue(computed, 3)).toBeUndefined();
  });
});

describe('visibility and conditions', () => {
  it('hides a field from roles not listed', () => {
    const finance = field({ visibleRoles: [RoleType.OWNER] });
    expect(canRoleSeeField(finance, RoleType.AGENT)).toBe(false);
    expect(canRoleSeeField(finance, RoleType.OWNER)).toBe(true);
  });

  it('shows a conditional field only when the other value matches', () => {
    const company = field({
      condition: { fieldKey: 'customer_type', equals: 'company' },
    });
    expect(isFieldShown(company, { customer_type: 'company' })).toBe(true);
    expect(isFieldShown(company, { customer_type: 'person' })).toBe(false);
  });
});

describe('computeFields', () => {
  it('computes from number values', () => {
    const total = field({
      key: 'total',
      type: CustomFieldType.COMPUTED,
      formula: 'qty * price',
    });
    expect(computeFields([total], { qty: 2, price: 30 })).toEqual({
      total: 60,
    });
  });
});
