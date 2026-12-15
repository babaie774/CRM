import { PriceList } from '../entity';

import { discountPercent, pickPrices } from './price-list.util';

const list = (values: Partial<PriceList>): PriceList =>
  ({
    name: 'L',
    contactTag: null,
    contactIds: [],
    validFrom: null,
    validTo: null,
    priority: 0,
    items: [],
    isActive: true,
    ...values,
  }) as PriceList;

describe('pickPrices', () => {
  const buyer = { contactId: 'c1', tags: ['vip'] };
  const day = '2026-12-15';

  it('takes the group price for a tagged contact over the general one', () => {
    const prices = pickPrices(
      [
        list({ name: 'All', items: [{ productId: 'p', unitPrice: 100 }] }),
        list({
          name: 'VIP',
          contactTag: 'vip',
          items: [{ productId: 'p', unitPrice: 80 }],
        }),
      ],
      buyer,
      day
    );
    expect(prices.get('p')).toEqual({ unitPrice: 80, listName: 'VIP' });
  });

  it('skips lists out of date, inactive or for others', () => {
    const prices = pickPrices(
      [
        list({
          validTo: '2026-12-01',
          items: [{ productId: 'p', unitPrice: 1 }],
        }),
        list({ isActive: false, items: [{ productId: 'p', unitPrice: 2 }] }),
        list({ contactIds: ['c2'], items: [{ productId: 'p', unitPrice: 3 }] }),
      ],
      buyer,
      day
    );
    expect(prices.size).toBe(0);
  });

  it('lets priority win over reach', () => {
    const prices = pickPrices(
      [
        list({
          name: 'Contract',
          contactIds: ['c1'],
          items: [{ productId: 'p', unitPrice: 50 }],
        }),
        list({
          name: 'Campaign',
          priority: 5,
          items: [{ productId: 'p', unitPrice: 40 }],
        }),
      ],
      buyer,
      day
    );
    expect(prices.get('p')?.listName).toBe('Campaign');
  });

  it('works out the discount percent of a line', () => {
    expect(discountPercent(2, 1000, 300)).toBe(15);
    expect(discountPercent(1, 0, 10)).toBe(0);
  });
});
