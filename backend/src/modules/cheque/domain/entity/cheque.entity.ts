import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { moneyTransformer } from '@modules/base/repository/domain/transformer';

import { Column, Entity, Index } from 'typeorm';

import { ChequeDirection, ChequeStatus } from '../enum';

/** One received or paid cheque (18.19). Amounts are in rials. */
@Entity('cheque')
@Index('uq_cheque_sayad', ['tenantId', 'sayadNumber'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
@Index('ix_cheque_due', ['tenantId', 'status', 'dueDate'])
@Index('ix_cheque_contact', ['tenantId', 'contactId'])
export class Cheque extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 10 })
  direction!: ChequeDirection;

  @Column({ type: 'varchar', length: 12, default: ChequeStatus.PENDING })
  status!: ChequeStatus;

  @Column({ name: 'sayad_number', type: 'varchar', length: 16 })
  sayadNumber!: string;

  @Column({
    name: 'serial_number',
    type: 'varchar',
    length: 40,
    nullable: true,
  })
  serialNumber!: string | null;

  @Column({ name: 'bank_name', type: 'varchar', length: 120 })
  bankName!: string;

  @Column({ name: 'branch_name', type: 'varchar', length: 120, nullable: true })
  branchName!: string | null;

  /** Who wrote the cheque (received) or whom it is written to (paid). */
  @Column({ name: 'party_name', type: 'varchar', length: 120 })
  partyName!: string;

  @Column({ type: 'bigint', transformer: moneyTransformer })
  amount!: number;

  @Column({ name: 'issue_date', type: 'date', nullable: true })
  issueDate!: string | null;

  @Column({ name: 'due_date', type: 'date' })
  dueDate!: string;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ name: 'invoice_id', type: 'uuid', nullable: true })
  invoiceId!: string | null;

  /** Whom a received cheque was endorsed to. */
  @Column({ name: 'spent_to', type: 'varchar', length: 120, nullable: true })
  spentTo!: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy!: string | null;

  @Column({ name: 'status_changed_at', type: 'timestamptz', nullable: true })
  statusChangedAt!: Date | null;

  @Column({ name: 'reminder_sent_at', type: 'timestamptz', nullable: true })
  reminderSentAt!: Date | null;
}

/** Each status change, for the cheque's history. */
@Entity('cheque_event')
@Index('ix_cheque_event_cheque', ['tenantId', 'chequeId'])
export class ChequeEvent extends TenantOwnedEntity {
  @Column({ name: 'cheque_id', type: 'uuid' })
  chequeId!: string;

  @Column({ name: 'from_status', type: 'varchar', length: 12, nullable: true })
  fromStatus!: ChequeStatus | null;

  @Column({ name: 'to_status', type: 'varchar', length: 12 })
  toStatus!: ChequeStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note!: string | null;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;
}
