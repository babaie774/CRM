import { buildTaxId, verhoeffCheckDigit } from './tax-id.util';

describe('verhoeffCheckDigit', () => {
  it('matches the known examples', () => {
    expect(verhoeffCheckDigit('236')).toBe(3);
    expect(verhoeffCheckDigit('12345')).toBe(1);
    expect(verhoeffCheckDigit('142857')).toBe(0);
  });
});

describe('buildTaxId', () => {
  it('builds a 22-character id from memory id, day and serial', () => {
    const id = buildTaxId('a11216', new Date('2023-04-01T10:00:00Z'), 1);
    expect(id).toHaveLength(22);
    expect(id.startsWith('A11216')).toBe(true);
    // 2023-04-01 is day 19448 since 1970 (0x04bf8).
    expect(id.slice(6, 11)).toBe('04BF8');
    expect(id.slice(11, 21)).toBe('0000000001');
  });

  it('changes the check digit with the serial', () => {
    const day = new Date('2023-04-01T10:00:00Z');
    expect(buildTaxId('A11216', day, 1)).not.toBe(buildTaxId('A11216', day, 2));
  });
});
