import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  INSURANCE_CODE_MAX_LENGTH,
  INSURANCE_SECRET_MAX_LENGTH,
  INSURANCE_TEXT_MAX_LENGTH,
  INSURANCE_URL_MAX_LENGTH,
  NATIONAL_CODE_PATTERN,
  PERCENT_MAX,
  PRESCRIPTION_MAX_ITEMS,
  PRESCRIPTION_MAX_QUANTITY,
} from '../../domain/constant';
import {
  InsuranceCheck,
  InsuranceLink,
  Prescription,
} from '../../domain/entity';
import {
  CoverageStatus,
  InsuranceLinkMode,
  InsurerKind,
  PrescriptionStatus,
} from '../../domain/enum';

export class SaveInsuranceLinkRequestDto {
  @ApiProperty({ enum: InsuranceLinkMode })
  @IsEnum(InsuranceLinkMode)
  mode!: InsuranceLinkMode;

  @ApiPropertyOptional({
    nullable: true,
    example: 'https://bridge.example.ir/api',
  })
  @IsOptional()
  @IsUrl({ require_tld: false, protocols: ['http', 'https'] })
  @MaxLength(INSURANCE_URL_MAX_LENGTH)
  baseUrl?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_CODE_MAX_LENGTH)
  centerCode?: string | null;

  @ApiPropertyOptional({
    description: 'Write-only. Leave out to keep it; an empty string clears it.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_SECRET_MAX_LENGTH)
  apiToken?: string;
}

export class InsuranceLinkResponseDto {
  @ApiProperty({ enum: InsuranceLinkMode }) mode!: InsuranceLinkMode;
  @ApiProperty({ nullable: true, type: String }) baseUrl!: string | null;
  @ApiProperty({ nullable: true, type: String }) centerCode!: string | null;
  @ApiProperty() hasApiToken!: boolean;
  @ApiProperty({ nullable: true, type: String }) lastError!: string | null;

  static fromEntity(
    link: InsuranceLink | null,
    hasApiToken: boolean
  ): InsuranceLinkResponseDto {
    return {
      mode: link?.mode ?? InsuranceLinkMode.MANUAL,
      baseUrl: link?.baseUrl ?? null,
      centerCode: link?.centerCode ?? null,
      hasApiToken,
      lastError: link?.lastError ?? null,
    };
  }
}

export class ManualCoverageRequestDto {
  @ApiProperty() @IsBoolean() isCovered!: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_TEXT_MAX_LENGTH)
  planName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(PERCENT_MAX)
  coverPercent?: number;

  @ApiPropertyOptional({ example: '2027-03-20' })
  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_TEXT_MAX_LENGTH)
  note?: string;
}

export class CreateInsuranceCheckRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID() visitId?: string;

  @ApiProperty({ enum: InsurerKind })
  @IsEnum(InsurerKind)
  insurer!: InsurerKind;

  @ApiPropertyOptional({
    description: "Ten digits; defaults to the contact's national id.",
  })
  @IsOptional()
  @Matches(NATIONAL_CODE_PATTERN)
  nationalCode?: string;

  @ApiPropertyOptional({
    type: ManualCoverageRequestDto,
    description:
      'The result typed from the insurer site; required in manual mode.',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ManualCoverageRequestDto)
  manual?: ManualCoverageRequestDto;
}

export class InsuranceCheckQueryRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;
}

export class InsuranceCheckResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true, type: String }) visitId!: string | null;
  @ApiProperty({ enum: InsurerKind }) insurer!: InsurerKind;
  @ApiProperty() nationalCode!: string;
  @ApiProperty({ enum: CoverageStatus }) status!: CoverageStatus;
  @ApiProperty() isManual!: boolean;
  @ApiProperty({ nullable: true, type: String }) planName!: string | null;
  @ApiProperty({ nullable: true, type: Number }) coverPercent!: number | null;
  @ApiProperty({ nullable: true, type: String }) validUntil!: string | null;
  @ApiProperty({ nullable: true, type: String }) message!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(row: InsuranceCheck): InsuranceCheckResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      visitId: row.visitId,
      insurer: row.insurer,
      nationalCode: row.nationalCode,
      status: row.status,
      isManual: row.isManual,
      planName: row.planName,
      coverPercent: row.coverPercent,
      validUntil: row.validUntil,
      message: row.message,
      createdAt: row.createdAt,
    };
  }
}

export class PrescriptionItemRequestDto {
  @ApiPropertyOptional({ description: 'National drug or service code.' })
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_CODE_MAX_LENGTH)
  code?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(INSURANCE_TEXT_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_TEXT_MAX_LENGTH)
  dose?: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(PRESCRIPTION_MAX_QUANTITY)
  quantity!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_TEXT_MAX_LENGTH)
  instructions?: string;
}

export class SavePrescriptionRequestDto {
  @ApiProperty() @IsUUID() contactId!: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID() visitId?: string;

  @ApiProperty({ enum: InsurerKind })
  @IsEnum(InsurerKind)
  insurer!: InsurerKind;

  @ApiPropertyOptional({
    description: "Ten digits; defaults to the contact's national id.",
  })
  @IsOptional()
  @Matches(NATIONAL_CODE_PATTERN)
  nationalCode?: string;

  @ApiProperty({ description: 'Medical council number of the doctor.' })
  @IsString()
  @MinLength(1)
  @MaxLength(INSURANCE_CODE_MAX_LENGTH)
  doctorCode!: string;

  @ApiProperty({ type: [PrescriptionItemRequestDto] })
  @ArrayMinSize(1)
  @ArrayMaxSize(PRESCRIPTION_MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemRequestDto)
  items!: PrescriptionItemRequestDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(INSURANCE_TEXT_MAX_LENGTH)
  note?: string;
}

export class PrescriptionQueryRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() visitId?: string;
}

export class SendPrescriptionRequestDto {
  @ApiPropertyOptional({
    description: 'Manual mode: the tracking code from the insurer system.',
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(INSURANCE_CODE_MAX_LENGTH)
  trackingCode?: string;
}

export class PrescriptionItemResponseDto {
  @ApiProperty({ nullable: true, type: String }) code!: string | null;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true, type: String }) dose!: string | null;
  @ApiProperty() quantity!: number;
  @ApiProperty({ nullable: true, type: String }) instructions!: string | null;
}

export class PrescriptionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true, type: String }) visitId!: string | null;
  @ApiProperty() doctorUserId!: string;
  @ApiProperty({ nullable: true, type: String }) doctorName!: string | null;
  @ApiProperty() doctorCode!: string;
  @ApiProperty({ enum: InsurerKind }) insurer!: InsurerKind;
  @ApiProperty({ nullable: true, type: String }) nationalCode!: string | null;
  @ApiProperty({ type: [PrescriptionItemResponseDto] })
  items!: PrescriptionItemResponseDto[];
  @ApiProperty({ nullable: true, type: String }) note!: string | null;
  @ApiProperty({ enum: PrescriptionStatus }) status!: PrescriptionStatus;
  @ApiProperty({ nullable: true, type: String }) trackingCode!: string | null;
  @ApiProperty() isManual!: boolean;
  @ApiProperty({ nullable: true, type: Date }) sentAt!: Date | null;
  @ApiProperty({ nullable: true, type: String }) error!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: Prescription,
    doctorName: string | null
  ): PrescriptionResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      visitId: row.visitId,
      doctorUserId: row.doctorUserId,
      doctorName,
      doctorCode: row.doctorCode,
      insurer: row.insurer,
      nationalCode: row.nationalCode,
      items: row.items,
      note: row.note,
      status: row.status,
      trackingCode: row.trackingCode,
      isManual: row.isManual,
      sentAt: row.sentAt,
      error: row.error,
      createdAt: row.createdAt,
    };
  }
}
