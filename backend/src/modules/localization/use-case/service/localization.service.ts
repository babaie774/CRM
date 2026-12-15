import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  CalendarKind,
  CURRENCY_CODES,
  DEFAULT_CALENDAR,
  DEFAULT_CURRENCY,
  DEFAULT_LOCALE,
  DEFAULT_TIME_ZONE,
  isKnownTimeZone,
  LOCALIZATION_MESSAGES as M,
  UiLocale,
} from '../../domain/constant';
import { LocaleSettings, UserLocale } from '../../domain/entity';
import {
  LOCALIZATION_STORE_PORT,
  LocalizationStorePort,
} from '../../domain/interface';
import {
  LocaleOptionsResponseDto,
  MyLocaleResponseDto,
  OrganizationLocaleResponseDto,
  SaveMyLocaleRequestDto,
  SaveOrganizationLocaleRequestDto,
} from '../dto';

/** Language, time zone, calendar and currency per organization and user (23.10). */
@Injectable()
export class LocalizationService {
  constructor(
    @Inject(LOCALIZATION_STORE_PORT)
    private readonly store: LocalizationStorePort,
    private readonly context: RequestContextService
  ) {}

  options(): LocaleOptionsResponseDto {
    return {
      locales: Object.values(UiLocale),
      calendars: Object.values(CalendarKind),
      currencies: [...CURRENCY_CODES],
      timeZones: Intl.supportedValuesOf('timeZone'),
    };
  }

  async organization(): Promise<OrganizationLocaleResponseDto> {
    const row = await this.store.of(LocaleSettings).findOne({});
    return {
      locale: row?.locale ?? DEFAULT_LOCALE,
      timeZone: row?.timeZone ?? DEFAULT_TIME_ZONE,
      calendar: row?.calendar ?? DEFAULT_CALENDAR,
      currency: row?.currency ?? DEFAULT_CURRENCY,
    };
  }

  async saveOrganization(
    input: SaveOrganizationLocaleRequestDto
  ): Promise<OrganizationLocaleResponseDto> {
    this.checkTimeZone(input.timeZone);
    const settings = this.store.of(LocaleSettings);
    const row = await settings.findOne({});
    if (row) {
      await settings.save(Object.assign(row, input));
    } else {
      await settings.create(input);
    }
    return this.organization();
  }

  async mine(): Promise<MyLocaleResponseDto> {
    const organization = await this.organization();
    const own = await this.store
      .of(UserLocale)
      .findOne({ userId: this.context.getActor().userId });
    return {
      ...organization,
      locale: own?.locale ?? organization.locale,
      timeZone: own?.timeZone ?? organization.timeZone,
      organization,
      userLocale: own?.locale ?? null,
      userTimeZone: own?.timeZone ?? null,
    };
  }

  async saveMine(input: SaveMyLocaleRequestDto): Promise<MyLocaleResponseDto> {
    if (input.timeZone) this.checkTimeZone(input.timeZone);
    const userId = this.context.getActor().userId;
    const prefs = this.store.of(UserLocale);
    const row = await prefs.findOne({ userId });
    const values = {
      locale: input.locale ?? null,
      timeZone: input.timeZone ?? null,
    };
    if (row) {
      await prefs.save(Object.assign(row, values));
    } else {
      await prefs.create({ userId, ...values });
    }
    return this.mine();
  }

  private checkTimeZone(value: string): void {
    if (!isKnownTimeZone(value)) {
      throw AppException.badRequest(M.TIME_ZONE_INVALID);
    }
  }
}
