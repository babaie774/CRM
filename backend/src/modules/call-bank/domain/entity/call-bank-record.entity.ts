import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { BankRecordStatus } from '../enum';
import { RecordData } from '../interface/call-bank.types';

/**
 * One row of the call bank. Not a contact: a million raw rows stay here and
 * only a qualified one becomes a contact and a lead (27.01, 27.15).
 */
@Entity('call_bank_record')
@Index('uq_call_bank_record_phone', ['tenantId', 'phone'], {
  unique: true,
  where: 'deleted_at IS NULL',
})
@Index('idx_call_bank_record_queue', [
  'tenantId',
  'listId',
  'status',
  'nextCallAt',
])
@Index('idx_call_bank_record_lock', ['tenantId', 'lockedByUserId'])
export class CallBankRecord extends TenantOwnedEntity {
  @Column({ name: 'list_id', type: 'uuid' })
  listId!: string;

  /** Normalised; one row per phone in the whole bank (27.13). */
  @Column({ type: 'varchar', length: 20 })
  phone!: string;

  @Column({ type: 'varchar', length: 120, nullable: true })
  name!: string | null;

  /** A parent's phone is kept apart from the record's own (27.13). */
  @Column({ name: 'parent_phone', type: 'varchar', length: 20, nullable: true })
  parentPhone!: string | null;

  @Column({ type: 'varchar', length: 80, nullable: true })
  city!: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  data!: RecordData;

  @Column({ type: 'varchar', length: 12, default: BankRecordStatus.POOL })
  status!: BankRecordStatus;

  @Column({ type: 'int', default: 1 })
  round!: number;

  @Column({ type: 'int', default: 0 })
  attempts!: number;

  @Column({ name: 'last_code', type: 'varchar', length: 40, nullable: true })
  lastCode!: string | null;

  @Column({ name: 'last_called_at', type: 'timestamptz', nullable: true })
  lastCalledAt!: Date | null;

  @Column({ name: 'last_called_by', type: 'uuid', nullable: true })
  lastCalledBy!: string | null;

  @Column({ name: 'next_call_at', type: 'timestamptz', nullable: true })
  nextCallAt!: Date | null;

  /** The short hold while an operator works on the row (27.04). */
  @Column({ name: 'locked_by_user_id', type: 'uuid', nullable: true })
  lockedByUserId!: string | null;

  @Column({ name: 'locked_until', type: 'timestamptz', nullable: true })
  lockedUntil!: Date | null;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId!: string | null;
}
