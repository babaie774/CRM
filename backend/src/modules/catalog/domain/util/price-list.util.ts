import { PriceList } from '../entity';

export interface PriceBuyer {
  contactId: string;
  tags: string[];
}

const isInDates = (list: PriceList, day: string): boolean =>
  (!list.validFrom || list.validFrom <= day) &&
  (!list.validTo || list.validTo >= day);

const isForBuyer = (list: PriceList, buyer: PriceBuyer | null): boolean => {
  const isGeneral = !list.contactTag && list.contactIds.length === 0;
  if (isGeneral) return true;
  if (!buyer) return false;
  return (
    list.contactIds.includes(buyer.contactId) ||
    (list.contactTag !== null && buyer.tags.includes(list.contactTag))
  );
};

/** How specific a list is: a named contact beats a group, a group beats everyone. */
const reach = (list: PriceList): number =>
  list.contactIds.length ? 2 : list.contactTag ? 1 : 0;

/**
 * The price of each product for this buyer on this day (09.03): from the
 * active list that applies, the highest priority first, then the most
 * specific one. Products no list names are left out.
 */
export const pickPrices = (
  lists: PriceList[],
  buyer: PriceBuyer | null,
  day: string
): Map<string, { unitPrice: number; listName: string }> => {
  const ordered = lists
    .filter(list => list.isActive && isInDates(list, day))
    .filter(list => isForBuyer(list, buyer))
    .sort((a, b) => b.priority - a.priority || reach(b) - reach(a));
  const prices = new Map<string, { unitPrice: number; listName: string }>();
  for (const list of ordered) {
    for (const item of list.items) {
      if (!prices.has(item.productId))
        prices.set(item.productId, {
          unitPrice: item.unitPrice,
          listName: list.name,
        });
    }
  }
  return prices;
};

/** Percent of the line's gross amount given as discount, rounded down. */
export const discountPercent = (
  quantity: number,
  unitPrice: number,
  discountAmount: number
): number => {
  const gross = quantity * unitPrice;
  const HUNDRED = 100;
  return gross > 0 ? Math.floor((discountAmount * HUNDRED) / gross) : 0;
};
