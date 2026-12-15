/** Raw data goes through checking first; warm and old-customer lists go straight to sales (27.01, 27.08). */
export enum CallListKind {
  RAW = 'raw',
  WARM = 'warm',
  CUSTOMER = 'customer',
}

/**
 * pool: in the bank only; active: in the working batch (27.02); called: done
 * for this round (27.09); closed: the cycle ended; sales: sent to sales as a
 * lead; dnc: never call again (27.10).
 */
export enum BankRecordStatus {
  POOL = 'pool',
  ACTIVE = 'active',
  CALLED = 'called',
  CLOSED = 'closed',
  SALES = 'sales',
  DNC = 'dnc',
}
