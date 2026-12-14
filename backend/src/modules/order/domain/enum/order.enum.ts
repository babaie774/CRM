/** draft -> confirmed -> fulfilled, or cancelled before fulfilment (09.08). */
export enum OrderStatus {
  DRAFT = 'draft',
  CONFIRMED = 'confirmed',
  FULFILLED = 'fulfilled',
  CANCELLED = 'cancelled',
}

export enum OrderSource {
  MANUAL = 'manual',
  /** Made from a won deal of the marketing add-on. */
  DEAL = 'deal',
}
