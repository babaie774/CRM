import { normalizeEmail, normalizePhone } from './phone.util';

describe('normalizePhone', () => {
  it('turns Persian and Arabic digits into latin digits', () => {
    expect(normalizePhone('۰۹۱۲۳۴۵۶۷۸۹')).toBe('09123456789');
    expect(normalizePhone('٠٩١٢٣٤٥٦٧٨٩')).toBe('09123456789');
  });

  it('drops spaces, dashes and brackets', () => {
    expect(normalizePhone('0912 345-67 89')).toBe('09123456789');
    expect(normalizePhone('(021) 8888-1234')).toBe('02188881234');
  });

  it('writes Iranian mobiles with the country code as a local number', () => {
    expect(normalizePhone('+989123456789')).toBe('09123456789');
    expect(normalizePhone('00989123456789')).toBe('09123456789');
    expect(normalizePhone('989123456789')).toBe('09123456789');
  });

  it('keeps foreign numbers as they are', () => {
    expect(normalizePhone('+4915112345678')).toBe('+4915112345678');
  });
});

describe('normalizeEmail', () => {
  it('trims and lower-cases', () => {
    expect(normalizeEmail('  Ali@Example.COM ')).toBe('ali@example.com');
  });
});
