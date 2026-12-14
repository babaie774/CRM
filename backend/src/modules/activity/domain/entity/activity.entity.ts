import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { ActivityDirection, ActivityType } from '../enum';

/**
 * One entry of a timeline: a note, a call log, a meeting, an SMS (06, notes
 * and attachments of v2). It hangs on a contact and, optionally, on another
 * record (relatedType + relatedId: deal, invoice, case ...).
 */
@Entity('activity')
@Index('idx_activity_tenant_contact', ['tenantId', 'contactId', 'occurredAt'])
@Index('idx_activity_tenant_related', [
  'tenantId',
  'relatedType',
  'relatedId',
  'occurredAt',
])
export class Activity extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: 20 })
  type!: ActivityType;

  @Column({ type: 'varchar', length: 20, nullable: true })
  direction!: ActivityDirection | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  subject!: string | null;

  @Column({ type: 'text', nullable: true })
  body!: string | null;

  /** Call or meeting result: answered, no_answer, busy, interested ... */
  @Column({ type: 'varchar', length: 60, nullable: true })
  outcome!: string | null;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt!: Date;

  @Column({ name: 'duration_minutes', type: 'int', nullable: true })
  durationMinutes!: number | null;

  @Column({ name: 'related_type', type: 'varchar', length: 30, nullable: true })
  relatedType!: string | null;

  @Column({ name: 'related_id', type: 'uuid', nullable: true })
  relatedId!: string | null;

  @Column({ name: 'owner_user_id', type: 'uuid' })
  ownerUserId!: string;

  @Column({ name: 'contact_id', type: 'uuid', nullable: true })
  contactId!: string | null;

  /** Colleagues called with @ in an internal note (15.11); they get a notification. */
  @Column({
    name: 'mentioned_user_ids',
    type: 'uuid',
    array: true,
    default: () => "'{}'",
  })
  mentionedUserIds!: string[];
}
