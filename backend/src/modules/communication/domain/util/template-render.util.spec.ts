import { listPlaceholders, renderTemplate } from './template-render.util';

describe('message templates', () => {
  it('lists each placeholder once', () => {
    expect(listPlaceholders('{{name}} {{ date }} {{name}}')).toEqual([
      'name',
      'date',
    ]);
  });

  it('fills the values it has', () => {
    expect(
      renderTemplate('Hi {{name}}, at {{ time }}', { name: 'Ali', time: '10' })
    ).toEqual({ text: 'Hi Ali, at 10', missing: [] });
  });

  it('reports missing values and leaves them visible', () => {
    expect(renderTemplate('Hi {{name}} {{code}}', { name: 'Ali' })).toEqual({
      text: 'Hi Ali {{code}}',
      missing: ['code'],
    });
  });

  it('treats an empty value as missing', () => {
    expect(renderTemplate('{{name}}', { name: '' }).missing).toEqual(['name']);
  });
});
