import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

/** An in-panel message to one user: reminders, overdue alerts, assignments. */
@Entity('notification')
@Index('idx_notification_tenant_user', [
  'tenantId',
  'userId',
  'readAt',
  'createdAt',
])
export class Notification extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  body!: string | null;

  /** Panel path to open, e.g. /tasks?id=... */
  @Column({ type: 'varchar', length: 200, nullable: true })
  link!: string | null;

  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt!: Date | null;
}
