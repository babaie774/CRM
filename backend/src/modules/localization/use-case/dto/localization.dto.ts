import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

import {
  CalendarKind,
  CURRENCY_CODES,
  CurrencyCode,
  TIME_ZONE_MAX_LENGTH,
  UiLocale,
} from '../../domain/constant';

export class SaveOrganizationLocaleRequestDto {
  @ApiProperty({ enum: UiLocale })
  @IsEnum(UiLocale)
  locale!: UiLocale;

  @ApiProperty({ example: 'Asia/Tehran' })
  @IsString()
  @MaxLength(TIME_ZONE_MAX_LENGTH)
  timeZone!: string;

  @ApiProperty({ enum: CalendarKind })
  @IsEnum(CalendarKind)
  calendar!: CalendarKind;

  @ApiProperty({ enum: CURRENCY_CODES })
  @IsIn(CURRENCY_CODES)
  currency!: CurrencyCode;
}

export class SaveMyLocaleRequestDto {
  @ApiPropertyOptional({
    enum: UiLocale,
    nullable: true,
    description: 'Null follows the organization.',
  })
  @IsOptional()
  @IsEnum(UiLocale)
  locale?: UiLocale | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Null follows the organization.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(TIME_ZONE_MAX_LENGTH)
  timeZone?: string | null;
}

export class OrganizationLocaleResponseDto {
  @ApiProperty({ enum: UiLocale }) locale!: UiLocale;
  @ApiProperty() timeZone!: string;
  @ApiProperty({ enum: CalendarKind }) calendar!: CalendarKind;
  @ApiProperty({ enum: CURRENCY_CODES }) currency!: string;
}

export class MyLocaleResponseDto extends OrganizationLocaleResponseDto {
  @ApiProperty({ type: OrganizationLocaleResponseDto })
  organization!: OrganizationLocaleResponseDto;
  @ApiProperty({ enum: UiLocale, nullable: true, type: String })
  userLocale!: UiLocale | null;
  @ApiProperty({ nullable: true, type: String })
  userTimeZone!: string | null;
}

export class LocaleOptionsResponseDto {
  @ApiProperty({ enum: UiLocale, isArray: true }) locales!: UiLocale[];
  @ApiProperty({ enum: CalendarKind, isArray: true })
  calendars!: CalendarKind[];
  @ApiProperty({ enum: CURRENCY_CODES, isArray: true }) currencies!: string[];
  @ApiProperty({ type: [String] }) timeZones!: string[];
}
