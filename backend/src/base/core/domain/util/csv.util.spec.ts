import { CSV_BOM, csvCell, parseCsv, toCsv } from './csv.util';

describe('csv', () => {
  it('quotes cells that need it', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(null)).toBe('');
    expect(csvCell(12)).toBe('12');
  });

  it('writes a header and rows with a BOM', () => {
    expect(toCsv(['a', 'b'], [[1, 'x,y']])).toBe(`${CSV_BOM}a,b\n1,"x,y"`);
  });

  it('reads quoted cells, CRLF, a BOM and skips empty lines', () => {
    const text = `${CSV_BOM}name,note\r\n"Ali, R","line1\nline2"\r\n\r\nSara,"a ""b"""\n`;
    expect(parseCsv(text)).toEqual([
      ['name', 'note'],
      ['Ali, R', 'line1\nline2'],
      ['Sara', 'a "b"'],
    ]);
  });

  it('reads back what it writes', () => {
    const rows = [['x', 'y,z', 'q"']];
    expect(parseCsv(toCsv(['a', 'b', 'c'], rows))).toEqual([
      ['a', 'b', 'c'],
      ...rows,
    ]);
  });
});
