import { compareVersions, satisfiesRange } from './semver.util';

describe('semver util', () => {
  it('compares versions part by part', () => {
    expect(compareVersions('1.10.0', '1.9.9')).toBe(1);
    expect(compareVersions('1.2', '1.2.0')).toBe(0);
    expect(compareVersions('0.9.0', '1.0.0')).toBe(-1);
  });

  it('checks ranges', () => {
    expect(satisfiesRange('1.6.0', '>=1.4 <2')).toBe(true);
    expect(satisfiesRange('2.0.0', '>=1.4 <2')).toBe(false);
    expect(satisfiesRange('1.6.3', '^1.5.0')).toBe(true);
    expect(satisfiesRange('2.1.0', '^1.5.0')).toBe(false);
    expect(satisfiesRange('1.4.9', '^1.5.0')).toBe(false);
    expect(satisfiesRange('1.6.0', '1.6.0')).toBe(true);
  });

  it('refuses bad input', () => {
    expect(satisfiesRange('one', '>=1')).toBe(false);
    expect(satisfiesRange('1.0.0', 'latest')).toBe(false);
    expect(satisfiesRange('1.0.0', '')).toBe(false);
  });
});
