import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  DEPARTMENT_MAX_LENGTH,
  MAX_AMOUNT,
  MAX_CANCEL_HOURS,
  MAX_FIELD_OPTIONS,
  MAX_FOLLOW_UP_DAYS,
  MAX_FORM_FIELDS,
  MAX_OFFER_COUNT,
  MAX_RESCHEDULES,
  MAX_SERVICE_MINUTES,
  NAME_MAX_LENGTH,
  TEXT_MAX_LENGTH,
} from '../../domain/constant';
import { ClinicRole, FormFieldType } from '../../domain/enum';

const KEY_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;

export class SaveClinicSettingsRequestDto {
  @ApiProperty() @IsBoolean() hasWaitingStep!: boolean;
  @ApiProperty() @IsBoolean() hasCheckoutStep!: boolean;

  @ApiProperty({ example: 24 })
  @IsInt()
  @Min(0)
  @Max(MAX_CANCEL_HOURS)
  cancelHours!: number;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(0)
  @Max(MAX_AMOUNT)
  lateCancelFee!: number;

  @ApiProperty() @IsInt() @Min(0) @Max(MAX_RESCHEDULES) maxReschedules!: number;
  @ApiProperty() @IsInt() @Min(1) @Max(MAX_OFFER_COUNT) offerCount!: number;
  @ApiProperty() @IsBoolean() isConfidentialDefault!: boolean;

  @ApiPropertyOptional({
    description:
      'Economy mode (28.13): the panel shows only reception, bookings, patient files and payments. Left out: unchanged.',
  })
  @IsOptional()
  @IsBoolean()
  isEconomy?: boolean;
}

export class SaveMemberRequestDto {
  @ApiProperty({ enum: ClinicRole }) @IsEnum(ClinicRole) role!: ClinicRole;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(DEPARTMENT_MAX_LENGTH)
  department?: string | null;

  @ApiProperty() @IsBoolean() canSeeClinical!: boolean;
}

export class FormFieldRequestDto {
  @ApiProperty({ example: 'area' })
  @Matches(KEY_PATTERN)
  key!: string;

  @ApiProperty({ example: 'Area' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  label!: string;

  @ApiProperty({ enum: FormFieldType })
  @IsEnum(FormFieldType)
  type!: FormFieldType;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_FIELD_OPTIONS)
  @IsString({ each: true })
  @MaxLength(NAME_MAX_LENGTH, { each: true })
  options?: string[];
}

export class SaveServiceRequestDto {
  @ApiProperty({ example: 'Botox' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(DEPARTMENT_MAX_LENGTH)
  department?: string | null;

  @ApiProperty({ example: 30 })
  @IsInt()
  @Min(1)
  @Max(MAX_SERVICE_MINUTES)
  durationMinutes!: number;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(0)
  @Max(MAX_AMOUNT)
  price!: number;

  @ApiProperty({ description: 'Rials; 0 for no deposit.' })
  @IsInt()
  @Min(0)
  @Max(MAX_AMOUNT)
  depositAmount!: number;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_FOLLOW_UP_DAYS)
  followUpDays?: number | null;

  @ApiProperty({ type: [FormFieldRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_FORM_FIELDS)
  @ValidateNested({ each: true })
  @Type(() => FormFieldRequestDto)
  formFields!: FormFieldRequestDto[];

  @ApiPropertyOptional({
    nullable: true,
    description: 'A change makes a new version.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  consentText?: string | null;

  @ApiProperty() @IsBoolean() isActive!: boolean;
}
