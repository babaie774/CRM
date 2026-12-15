import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { AttendanceStatus, GroupSessionStatus } from '../enum';

/** A prepaid number of sessions a customer may use (25.18). */
@Entity('service_credit')
@Index('ix_service_credit_contact', ['tenantId', 'contactId'])
export class ServiceCredit extends TenantOwnedEntity {
  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'int' })
  total!: number;

  @Column({ type: 'int', default: 0 })
  used!: number;

  @Column({ name: 'expires_at', type: 'timestamptz', nullable: true })
  expiresAt!: Date | null;
}

/** One class or workshop held for many customers at once (25.18). */
@Entity('group_session')
@Index('ix_group_session_time', ['tenantId', 'startsAt'])
export class GroupSession extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ name: 'starts_at', type: 'timestamptz' })
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamptz' })
  endsAt!: Date;

  @Column({ type: 'int' })
  capacity!: number;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ type: 'varchar', length: 160, nullable: true })
  place!: string | null;

  @Column({ type: 'varchar', length: 12 })
  status!: GroupSessionStatus;
}

@Entity('group_attendee')
@Index('uq_group_attendee', ['tenantId', 'sessionId', 'contactId'], {
  unique: true,
})
export class GroupAttendee extends TenantOwnedEntity {
  @Column({ name: 'session_id', type: 'uuid' })
  sessionId!: string;

  @Column({ name: 'contact_id', type: 'uuid' })
  contactId!: string;

  @Column({ type: 'varchar', length: 10 })
  status!: AttendanceStatus;

  /** The credit one session is taken from when the person attends. */
  @Column({ name: 'credit_id', type: 'uuid', nullable: true })
  creditId!: string | null;

  @Column({ name: 'is_credit_used', type: 'boolean', default: false })
  isCreditUsed!: boolean;
}
