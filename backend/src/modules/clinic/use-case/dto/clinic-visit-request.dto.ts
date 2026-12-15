import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  DEPARTMENT_MAX_LENGTH,
  MAX_AMOUNT,
  MAX_FOLLOW_UP_DAYS,
  NAME_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  TEXT_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from '../../domain/constant';
import { ConsentLevel, ReferralStatus } from '../../domain/enum';
import { FormData } from '../../domain/interface';

export class CheckInRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;
  @ApiProperty() @IsUUID() doctorUserId!: string;
  @ApiProperty() @IsUUID() serviceId!: string;

  @ApiPropertyOptional({ description: 'Reception note, no clinical detail.' })
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_MAX_LENGTH)
  note?: string;
}

export class QueueQueryRequestDto {
  @ApiPropertyOptional({
    example: '2026-12-14',
    description: 'Default today (UTC).',
  })
  @IsOptional()
  @IsDateString()
  day?: string;

  @ApiPropertyOptional({ description: 'Default: me when I am a doctor.' })
  @IsOptional()
  @IsUUID()
  doctorUserId?: string;
}

export class FinishVisitRequestDto {
  @ApiPropertyOptional({ description: 'Rials added to the service price.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MAX_AMOUNT)
  extraAmount?: number;

  @ApiProperty({ description: 'Bill the service price at reception.' })
  @IsBoolean()
  isBilled!: boolean;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Book the next visit in N days.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_FOLLOW_UP_DAYS)
  nextInDays?: number | null;
}

export class SaveRecordRequestDto {
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  findings?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  actions?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  followUp?: string | null;

  @ApiPropertyOptional({ description: 'Values for the service form fields.' })
  @IsOptional()
  @IsObject()
  formData?: FormData;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isConfidential?: boolean;
}

export class AddConsentRequestDto {
  @ApiPropertyOptional({
    description: 'Uses the service consent text and version.',
  })
  @IsOptional()
  @IsUUID()
  serviceId?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID() visitId?: string;

  @ApiPropertyOptional({ description: 'Needed when there is no service.' })
  @IsOptional()
  @IsString()
  @MaxLength(TITLE_MAX_LENGTH)
  title?: string;

  @ApiPropertyOptional({ description: 'Needed when there is no service.' })
  @IsOptional()
  @IsString()
  @MaxLength(TEXT_MAX_LENGTH)
  body?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  signedByName!: string;

  @ApiProperty({ enum: ConsentLevel })
  @IsEnum(ConsentLevel)
  accessLevel!: ConsentLevel;
}

export class CreateReferralRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() toUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(DEPARTMENT_MAX_LENGTH)
  toDepartment?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID() serviceId?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(NOTE_MAX_LENGTH)
  reason!: string;
}

export class ReferralQueryRequestDto {
  @ApiPropertyOptional({ enum: ReferralStatus })
  @IsOptional()
  @IsEnum(ReferralStatus)
  status?: ReferralStatus;
}

export class AcceptReferralRequestDto {
  @ApiProperty({ description: 'Who sees the patient now.' })
  @IsUUID()
  doctorUserId!: string;

  @ApiProperty() @IsUUID() serviceId!: string;
}
