import { toSearchTerm } from './search-term.util';

describe('toSearchTerm', () => {
  it('turns Persian digits into latin and drops phone separators', () => {
    expect(toSearchTerm(' ۰۹۱۲-۱۲۳ ۴۵ ')).toBe('091212345');
  });

  it('keeps spaces inside a name', () => {
    expect(toSearchTerm('علی رضا')).toBe('علی رضا');
  });

  it('removes LIKE wildcards', () => {
    expect(toSearchTerm('50%_off\\')).toBe('50off');
  });
});
