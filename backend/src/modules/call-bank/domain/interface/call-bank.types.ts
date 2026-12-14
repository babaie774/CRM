/** A list field, e.g. grade or major; required ones gate the move to sales (27.07). */
export interface ListField {
  key: string;
  label: string;
  isRequired: boolean;
}

/** A call result code and what it does (27.06). */
export interface OutcomeCode {
  key: string;
  label: string;
  /** Ends the record's cycle. */
  isClosing: boolean;
  /** Sends the record to sales as a lead. */
  isToSales: boolean;
  /** Never call again; stops automated messages (27.10). */
  isDoNotContact: boolean;
  /** Back into the queue after this many hours. */
  retryInHours: number | null;
  /** A follow-up task for the caller in this many days. */
  taskInDays: number | null;
}

export type RecordData = Record<string, string>;

export interface ImportRow {
  phone: string;
  name: string | null;
  parentPhone: string | null;
  city: string | null;
  data: RecordData;
}

export interface ImportResult {
  inserted: number;
  duplicates: number;
  invalid: number;
  blocked: number;
}

export interface ListStats {
  pool: number;
  active: number;
  called: number;
  closed: number;
  sales: number;
  dnc: number;
  /** Active and not yet called in this round. */
  notCalled: number;
  /** Called at least once, ever. */
  everCalled: number;
  total: number;
}
