import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  EXTENSION_MAX_LENGTH,
  EXTERNAL_ID_MAX_LENGTH,
  PHONE_MAX_LENGTH,
  URL_MAX_LENGTH,
} from '../constant/call-center.constants';
import { CallDirection, CallOutcome, CallStatus } from '../enum';

/** One phone call, from the phone system or from click to call (06.01). */
@Entity('call_record')
@Index('uq_call_record_external', ['tenantId', 'externalId'], {
  unique: true,
  where: '"external_id" IS NOT NULL',
})
@Index('idx_call_record_started', ['tenantId', 'startedAt'])
@Index('idx_call_record_number', ['tenantId', 'customerNumber', 'status'])
@Index('idx_call_record_user', ['tenantId', 'userId', 'startedAt'])
export class CallRecord extends TenantOwnedEntity {
  /** The phone system's own id of the call. */
  @Column({
    name: 'external_id',
    type: 'varchar',
    length: EXTERNAL_ID_MAX_LENGTH,
    nullable: true,
  })
  externalId!: string | null;

  @Column({ type: 'varchar', length: 10 })
  direction!: CallDirection;

  @Column({ type: 'varchar', length: 10 })
  status!: CallStatus;

  @Column({ name: 'from_number', type: 'varchar', length: PHONE_MAX_LENGTH })
  fromNumber!: string;

  @Column({ name: 'to_number', type: 'varchar', length: PHONE_MAX_LENGTH })
  toNumber!: string;

  /** The customer's side, normalised: from for inbound, to for outbound. */
  @Column({
    name: 'customer_number',
    type: 'varchar',
    length: PHONE_MAX_LENGTH,
  })
  customerNumber!: string;

  @Column({ type: 'varchar', length: EXTENSION_MAX_LENGTH, nullable: true })
  extension!: string | null;

  /** The operator: by extension, the dialer, or a transfer. */
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId!: string | null;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId!: string | null;

  @Column({ name: 'started_at', type: 'timestamptz' })
  startedAt!: Date;

  @Column({ name: 'answered_at', type: 'timestamptz', nullable: true })
  answeredAt!: Date | null;

  @Column({ name: 'ended_at', type: 'timestamptz', nullable: true })
  endedAt!: Date | null;

  /** Seconds from ringing to answer, or to hang-up when missed (06.13). */
  @Column({ name: 'wait_seconds', type: 'int', nullable: true })
  waitSeconds!: number | null;

  @Column({ name: 'talk_seconds', type: 'int', nullable: true })
  talkSeconds!: number | null;

  /** Link to the recording on the phone system; cleared after retention (06.06, 06.15). */
  @Column({
    name: 'recording_url',
    type: 'varchar',
    length: URL_MAX_LENGTH,
    nullable: true,
  })
  recordingUrl!: string | null;

  @Column({ name: 'recording_purged_at', type: 'timestamptz', nullable: true })
  recordingPurgedAt!: Date | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  outcome!: CallOutcome | null;

  @Column({ type: 'text', nullable: true })
  note!: string | null;

  @Column({ name: 'result_at', type: 'timestamptz', nullable: true })
  resultAt!: Date | null;

  @Column({ name: 'activity_id', type: 'uuid', nullable: true })
  activityId!: string | null;

  @Column({ name: 'follow_up_task_id', type: 'uuid', nullable: true })
  followUpTaskId!: string | null;

  @Column({ name: 'transferred_from_user_id', type: 'uuid', nullable: true })
  transferredFromUserId!: string | null;
}
