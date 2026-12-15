import { ErrorSource } from '../enum';
import { ErrorInput } from '../interface';

import { errorFingerprint, percentile } from './monitoring.util';

const input = (message: string, route = '/api/contacts/:id'): ErrorInput => ({
  source: ErrorSource.SERVER,
  message,
  stack: null,
  method: 'GET',
  route,
  appVersion: null,
});

describe('errorFingerprint', () => {
  it('groups errors that differ only in numbers and ids', () => {
    expect(errorFingerprint(input('row 12 of 3f2a9c1e-77 missing'))).toBe(
      errorFingerprint(input('row 99 of 0b1c2d3e-11 missing'))
    );
  });

  it('keeps different routes apart', () => {
    expect(errorFingerprint(input('boom'))).not.toBe(
      errorFingerprint(input('boom', '/api/deals'))
    );
  });
});

describe('percentile', () => {
  it('reads the value at a share of sorted numbers', () => {
    const sorted = Array.from({ length: 100 }, (_, index) => index + 1);
    expect(percentile(sorted, 0.5)).toBe(51);
    expect(percentile(sorted, 0.99)).toBe(100);
    expect(percentile([], 0.5)).toBe(0);
  });
});
