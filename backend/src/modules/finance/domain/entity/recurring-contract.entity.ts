import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { FINANCE_NOTE_MAX_LENGTH, FINANCE_TITLE_MAX_LENGTH } from '../constant';
import { ContractPeriod, ContractStatus } from '../enum';

/** One line of a contract; amounts are rials. */
export interface ContractLine {
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  /** Percent; null takes the product's rate. */
  taxRate: number | null;
}

/** A monthly, quarterly or yearly contract that invoices itself (18.17). */
@Entity('recurring_contract')
@Index('ix_recurring_contract_due', ['status', 'nextInvoiceDate'])
@Index('ix_recurring_contract_contact', ['tenantId', 'contactId'])
export class RecurringContract extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: FINANCE_TITLE_MAX_LENGTH })
  title!: string;

  /** Who pays. */
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  /** Who receives the service, when not the payer (18.13). */
  @Column({ name: 'service_contact_id', type: 'uuid', nullable: true })
  serviceContactId!: string | null;

  @Column({ type: 'varchar', length: 12 })
  period!: ContractPeriod;

  @Column({ type: 'varchar', length: 12, default: ContractStatus.ACTIVE })
  status!: ContractStatus;

  @Column({ name: 'start_date', type: 'date' })
  startDate!: string;

  /** The last day of service; null runs until cancelled. */
  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate!: string | null;

  /** The first day of the next period to invoice. */
  @Column({ name: 'next_invoice_date', type: 'date' })
  nextInvoiceDate!: string;

  @Column({ type: 'jsonb' })
  lines!: ContractLine[];

  /** Issue the invoice at once; otherwise leave a draft to check. */
  @Column({ name: 'is_auto_issue', type: 'boolean', default: true })
  isAutoIssue!: boolean;

  /** SMS a payment link with each issued invoice. */
  @Column({ name: 'is_send_pay_link', type: 'boolean', default: false })
  isSendPayLink!: boolean;

  @Column({ type: 'varchar', length: FINANCE_NOTE_MAX_LENGTH, nullable: true })
  notes!: string | null;

  @Column({ name: 'invoice_count', type: 'int', default: 0 })
  invoiceCount!: number;

  @Column({ name: 'last_invoice_id', type: 'uuid', nullable: true })
  lastInvoiceId!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;
}
