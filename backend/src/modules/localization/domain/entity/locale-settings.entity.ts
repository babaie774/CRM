import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';

import { Column, Entity, Index } from 'typeorm';

import {
  CalendarKind,
  CURRENCY_MAX_LENGTH,
  LOCALE_MAX_LENGTH,
  TIME_ZONE_MAX_LENGTH,
  UiLocale,
} from '../constant';

/** The organization's language, time zone, calendar and currency (23.10). */
@Entity('locale_settings')
@Index('uq_locale_settings_tenant', ['tenantId'], {
  unique: true,
  where: '"deleted_at" IS NULL',
})
export class LocaleSettings extends TenantOwnedEntity {
  @Column({ type: 'varchar', length: LOCALE_MAX_LENGTH })
  locale!: UiLocale;

  @Column({ name: 'time_zone', type: 'varchar', length: TIME_ZONE_MAX_LENGTH })
  timeZone!: string;

  @Column({ type: 'varchar', length: LOCALE_MAX_LENGTH })
  calendar!: CalendarKind;

  @Column({ type: 'varchar', length: CURRENCY_MAX_LENGTH })
  currency!: string;
}
