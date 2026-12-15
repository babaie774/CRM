import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import { LOCALE_MAX_LENGTH, TIME_ZONE_MAX_LENGTH, UiLocale } from '../constant';

/** A user's own language and time zone; empty means the organization's. */
@Entity('user_locale')
@Index('uq_user_locale_user', ['tenantId', 'userId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class UserLocale extends TenantOwnedEntity {
  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: LOCALE_MAX_LENGTH, nullable: true })
  locale!: UiLocale | null;

  @Column({
    name: 'time_zone',
    type: 'varchar',
    length: TIME_ZONE_MAX_LENGTH,
    nullable: true,
  })
  timeZone!: string | null;
}
