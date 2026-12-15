import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { PayLinkStatus } from '../enum';

/** A payment link for one invoice or one installment (18.16). */
@Entity('pay_link')
@Index('uq_pay_link_token', ['token'], { unique: true })
@Index('ix_pay_link_invoice', ['tenantId', 'invoiceId'])
export class PayLink extends TenantOwnedEntity {
  @Column({ name: 'invoice_id', type: 'uuid' })
  invoiceId!: string;

  @Column({ name: 'installment_id', type: 'uuid', nullable: true })
  installmentId!: string | null;

  @Column({ name: 'invoice_number', type: 'int' })
  invoiceNumber!: number;

  /** Rials. */
  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ type: 'varchar', length: 64 })
  token!: string;

  @Column({ type: 'varchar', length: 12, default: PayLinkStatus.OPEN })
  status!: PayLinkStatus;

  @Column({ name: 'expires_at', type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ type: 'varchar', length: 64, nullable: true })
  authority!: string | null;

  @Column({ name: 'ref_id', type: 'varchar', length: 64, nullable: true })
  refId!: string | null;

  @Column({ name: 'paid_at', type: 'timestamptz', nullable: true })
  paidAt!: Date | null;

  @Column({ name: 'payment_id', type: 'uuid', nullable: true })
  paymentId!: string | null;

  @Column({ name: 'sent_to', type: 'varchar', length: 20, nullable: true })
  sentTo!: string | null;

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;
}
