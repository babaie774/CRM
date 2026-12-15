import { recordLink } from './record-link.util';

describe('recordLink', () => {
  it('prefers the related record', () => {
    expect(
      recordLink({ contactId: 'c1', relatedType: 'ticket', relatedId: 't1' })
    ).toBe('/tickets/t1');
  });

  it('falls back to the contact, then to null', () => {
    expect(
      recordLink({ contactId: 'c1', relatedType: 'unknown', relatedId: 'x' })
    ).toBe('/contacts/c1');
    expect(
      recordLink({ contactId: null, relatedType: null, relatedId: null })
    ).toBeNull();
  });
});
