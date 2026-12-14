import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

/** One instalment of an invoice payment plan (18.09). */
@Entity('installment')
@Index('idx_installment_tenant_invoice', ['tenantId', 'invoiceId', 'dueDate'])
@Index('idx_installment_due', ['dueDate'], {
  where: 'reminder_sent_at IS NULL AND deleted_at IS NULL',
})
export class Installment extends TenantOwnedEntity {
  @Column({ name: 'invoice_id', type: 'uuid' })
  invoiceId!: string;

  @Column({ name: 'due_date', type: 'date' })
  dueDate!: string;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  /** Filled from the invoice paid total, oldest instalment first. */
  @Column({
    name: 'paid_amount',
    type: 'bigint',
    default: 0,
    transformer: moneyTransformer,
  })
  paidAmount!: number;

  /** Reminder sent (18.11). */
  @Column({ name: 'reminder_sent_at', type: 'timestamptz', nullable: true })
  reminderSentAt!: Date | null;
}
