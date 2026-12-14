export interface ProductSnapshot {
  id: string;
  name: string;
  unit: string | null;
  unitPrice: number;
  taxRate: number;
}

/** Invoices copy name, price and tax of a product when a line is added. */
export interface ProductLookupPort {
  findSnapshots(ids: string[]): Promise<Map<string, ProductSnapshot>>;
}

export const PRODUCT_LOOKUP_PORT = Symbol('PRODUCT_LOOKUP_PORT');
