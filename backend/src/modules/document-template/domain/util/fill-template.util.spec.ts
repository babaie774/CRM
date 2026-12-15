import { DocSectionType } from '../enum';

import { fillTemplate, fillText } from './fill-template.util';

describe('fillTemplate', () => {
  it('fills known fields and drops unknown ones', () => {
    expect(
      fillText('سلام {{ contact.name }} {{x.y}}!', { 'contact.name': 'علی' })
    ).toBe('سلام علی !');
  });

  it('splits text around the items marker', () => {
    const rows = [
      {
        description: 'a',
        quantity: '1',
        unitPrice: '2',
        discount: '0',
        tax: '0',
        total: '2',
      },
    ];
    const sections = fillTemplate('A {{n}}\n  {{items}} \nB', { n: '1' }, rows);
    expect(sections).toEqual([
      { type: DocSectionType.TEXT, text: 'A 1' },
      { type: DocSectionType.ITEMS, rows },
      { type: DocSectionType.TEXT, text: 'B' },
    ]);
  });

  it('leaves out the table when the record has no lines', () => {
    expect(fillTemplate('{{items}}', {}, null)).toEqual([]);
  });
});
