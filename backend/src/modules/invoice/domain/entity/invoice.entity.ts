import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { InvoiceKind, InvoiceStatus } from '../enum';

/** A quote or an invoice (18). Amounts are rials. */
@Entity('invoice')
@Index('uq_invoice_tenant_kind_number', ['tenantId', 'kind', 'number'], {
  unique: true,
})
@Index('idx_invoice_tenant_contact', ['tenantId', 'contactId', 'issueDate'])
@Index('idx_invoice_tenant_status', ['tenantId', 'kind', 'status', 'dueDate'])
export class Invoice extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 10 })
  kind!: InvoiceKind;

  /** Running number per tenant and kind (18.01, 18.04). */
  @Column({ type: 'int' })
  number!: number;

  @Column({ type: 'varchar', length: 20 })
  status!: InvoiceStatus;

  /** Who pays (18.13). */
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  /** Who receives the service, when it is another person (18.13). */
  @Column({ name: 'service_contact_id', type: 'uuid', nullable: true })
  serviceContactId!: string | null;

  @Column({ name: 'issue_date', type: 'date' })
  issueDate!: string;

  @Column({ name: 'due_date', type: 'date', nullable: true })
  dueDate!: string | null;

  /** Quote expiry (18.02). */
  @Column({ name: 'valid_until', type: 'date', nullable: true })
  validUntil!: string | null;

  @Column({ type: 'smallint', default: 1 })
  version!: number;

  @Column({ name: 'previous_version_id', type: 'uuid', nullable: true })
  previousVersionId!: string | null;

  @Column({ name: 'source_quote_id', type: 'uuid', nullable: true })
  sourceQuoteId!: string | null;

  @Column({ type: 'bigint', default: 0, transformer: moneyTransformer })
  subtotal!: number;

  @Column({
    name: 'discount_total',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  discountTotal!: number;

  @Column({
    name: 'tax_total',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  taxTotal!: number;

  @Column({ type: 'bigint', default: 0, transformer: moneyTransformer })
  total!: number;

  @Column({
    name: 'paid_total',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  paidTotal!: number;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @Column({
    name: 'cancel_reason',
    type: 'varchar',
    length: 300,
    nullable: true,
  })
  cancelReason!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ name: 'issued_at', type: 'timestamptz', nullable: true })
  issuedAt!: Date | null;

  @Column({ name: 'cancelled_at', type: 'timestamptz', nullable: true })
  cancelledAt!: Date | null;

  /** An expert gave more discount than the limit: a manager approves first (09.04). */
  @Column({
    name: 'needs_discount_approval',
    type: 'boolean',
    default: false,
  })
  needsDiscountApproval!: boolean;

  @Column({ name: 'discount_approved_by', type: 'uuid', nullable: true })
  discountApprovedBy!: string | null;
}
