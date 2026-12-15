import { TenantStorePort } from '@modules/base/repository/domain/interface';

export type DocTemplateStorePort = TenantStorePort;
export const DT_STORE_PORT = Symbol('DT_STORE_PORT');

export type RawRow = Record<string, unknown>;

export interface RawItem {
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

/** A record with its customer and lines, as stored. */
export interface RawRecord {
  row: RawRow;
  contactId: string | null;
  items: RawItem[];
}

/**
 * Read-only reads of the records a template is filled from. An owner id keeps
 * an agent to their own records.
 */
export interface DocDataReaderPort {
  business(): Promise<RawRow>;
  contact(id: string, ownerUserId?: string): Promise<RawRow | null>;
  invoice(id: string, ownerUserId?: string): Promise<RawRecord | null>;
  contract(id: string, ownerUserId?: string): Promise<RawRecord | null>;
}

export const DOC_DATA_READER_PORT = Symbol('DOC_DATA_READER_PORT');
