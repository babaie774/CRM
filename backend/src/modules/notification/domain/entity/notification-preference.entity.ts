import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { NotificationCategory } from '../constant';

/** Kinds of notification one user has turned off (15.06). */
@Entity('notification_preference')
@Index('uq_notification_preference_user', ['tenantId', 'userId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class NotificationPreference extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({
    name: 'muted_categories',
    type: 'text',
    array: true,
    default: '{}',
  })
  mutedCategories!: NotificationCategory[];
}
