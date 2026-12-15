import { PriceBuyer } from '../../domain/util';

export type { PriceBuyer } from '../../domain/util';

export interface ProductSnapshot {
  id: string;
  name: string;
  unit: string | null;
  /** The buyer's price-list price when one applies, else the base price. */
  unitPrice: number;
  taxRate: number;
  /** The price list the price came from (09.03). */
  priceListName: string | null;
  /** The base price holds until this day (09.02). */
  priceValidUntil: string | null;
}

/** Invoices copy name, price and tax of a product when a line is added. */
export interface ProductLookupPort {
  findSnapshots(
    ids: string[],
    buyer?: PriceBuyer | null
  ): Promise<Map<string, ProductSnapshot>>;
  /** The line discount an expert may give without approval; null = no limit (09.04). */
  findMaxDiscountPercent(): Promise<number | null>;
}

export const PRODUCT_LOOKUP_PORT = Symbol('PRODUCT_LOOKUP_PORT');
