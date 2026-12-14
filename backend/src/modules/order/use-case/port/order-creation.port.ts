export interface OrderFromDealInput {
  dealId: string;
  contactId: string;
  title: string;
  /** Rials; null = 0. */
  value: number | null;
}

export interface CreatedOrder {
  id: string;
  number: number;
}

/** The pipeline add-on turns a won deal into an order through this port (09.08). */
export interface OrderCreationPort {
  /** One order per deal: a second call returns the first order. */
  createFromDeal(input: OrderFromDealInput): Promise<CreatedOrder>;
}

export const ORDER_CREATION_PORT = Symbol('ORDER_CREATION_PORT');
