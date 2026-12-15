import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  ACCOUNTING_ERROR_MAX_LENGTH,
  ACCOUNTING_KEY_MAX_LENGTH,
  ACCOUNTING_REF_MAX_LENGTH,
} from '../constant';
import {
  AccountingDirection,
  AccountingDocumentType,
  AccountingSyncStatus,
} from '../enum';

/**
 * One financial document sent to, or received from, the accounting
 * software, with its error log (26.06). The key is unique per tenant, so a
 * retry never books the same document twice (26.07).
 */
@Entity('accounting_sync_item')
@Index('uq_accounting_sync_item_key', ['tenantId', 'idempotencyKey'], {
  unique: true,
})
@Index('idx_accounting_sync_item_list', ['tenantId', 'status', 'createdAt'])
@Index('idx_accounting_sync_item_invoice', ['tenantId', 'invoiceId'])
@Index('idx_accounting_sync_item_ref', ['tenantId', 'externalRef'])
export class AccountingSyncItem extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 10 })
  direction!: AccountingDirection;

  @Column({ name: 'document_type', type: 'varchar', length: 20 })
  documentType!: AccountingDocumentType;

  @Column({
    name: 'idempotency_key',
    type: 'varchar',
    length: ACCOUNTING_KEY_MAX_LENGTH,
  })
  idempotencyKey!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: AccountingSyncStatus;

  /** The invoice or payment in the CRM; null for an unmatched settlement. */
  @Column({ name: 'record_id', type: 'uuid', nullable: true })
  recordId!: string | null;

  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId!: string | null;

  /** The document's number in the accounting software (cross reference, 26.03). */
  @Column({
    name: 'external_ref',
    type: 'varchar',
    length: ACCOUNTING_REF_MAX_LENGTH,
    nullable: true,
  })
  externalRef!: string | null;

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;

  @Column({
    type: 'varchar',
    length: ACCOUNTING_ERROR_MAX_LENGTH,
    nullable: true,
  })
  error!: string | null;

  @Column({ type: 'smallint', default: 0 })
  attempts!: number;

  @Column({ name: 'processed_at', type: 'timestamptz', nullable: true })
  processedAt!: Date | null;
}
