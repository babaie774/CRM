import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  NotEquals,
  ValidateNested,
} from 'class-validator';

import {
  CODE_MAX_LENGTH,
  CODE_MIN_LENGTH,
  CODE_PATTERN,
  MAX_CODE_CONTACTS,
  MAX_CODE_USES,
  MAX_MONEY,
  MAX_PERCENT,
  MAX_POINTS_ADJUST,
  MAX_TIERS,
  NAME_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  PERCENT_DECIMALS,
} from '../../domain/constant';
import {
  CommissionRole,
  CommissionStatus,
  DiscountKind,
  DiscountStatus,
} from '../../domain/enum';

const PERCENT_RULE = { maxDecimalPlaces: PERCENT_DECIMALS };

export class LoyaltyTierRequestDto {
  @ApiProperty({ example: 'Gold' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ example: 500 })
  @IsInt()
  @Min(1)
  @Max(MAX_POINTS_ADJUST)
  minPoints!: number;
}

export class SaveGrowthSettingsRequestDto {
  @ApiPropertyOptional({ nullable: true, description: 'Null = never ask.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_PERCENT)
  approvalPercent?: number | null;

  @ApiPropertyOptional({
    nullable: true,
    description: 'Rials. Null = never ask.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_MONEY)
  approvalAmount?: number | null;

  @ApiProperty({ example: 5 })
  @IsNumber(PERCENT_RULE)
  @Min(0)
  @Max(MAX_PERCENT)
  ownerPercent!: number;

  @ApiProperty({ example: 2 })
  @IsNumber(PERCENT_RULE)
  @Min(0)
  @Max(MAX_PERCENT)
  assistPercent!: number;

  @ApiProperty({ example: 1.5 })
  @IsNumber(PERCENT_RULE)
  @Min(0)
  @Max(MAX_PERCENT)
  referrerPercent!: number;

  @ApiPropertyOptional({ nullable: true, description: 'Null = loyalty off.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_MONEY)
  rialsPerPoint?: number | null;

  @ApiProperty({ type: [LoyaltyTierRequestDto] })
  @IsArray()
  @ArrayMaxSize(MAX_TIERS)
  @ValidateNested({ each: true })
  @Type(() => LoyaltyTierRequestDto)
  loyaltyTiers!: LoyaltyTierRequestDto[];
}

export class CreateDiscountCodeRequestDto {
  @ApiProperty({ example: 'YALDA15' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value
  )
  @IsString()
  @MinLength(CODE_MIN_LENGTH)
  @MaxLength(CODE_MAX_LENGTH)
  @Matches(CODE_PATTERN)
  code!: string;

  @ApiProperty({ example: 'Yalda night' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: DiscountKind })
  @IsEnum(DiscountKind)
  kind!: DiscountKind;

  @ApiProperty({ description: 'Percent (1-100) or rials.' })
  @IsInt()
  @Min(1)
  @Max(MAX_MONEY)
  value!: number;

  @ApiPropertyOptional({ nullable: true, example: '2026-12-15' })
  @IsOptional()
  @IsDateString()
  startsOn?: string | null;

  @ApiPropertyOptional({ nullable: true, example: '2026-12-22' })
  @IsOptional()
  @IsDateString()
  endsOn?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_CODE_USES)
  maxUses?: number | null;

  @ApiPropertyOptional({ nullable: true, description: 'Rials.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(MAX_MONEY)
  minAmount?: number | null;

  @ApiPropertyOptional({ type: [String], description: 'Empty = anyone.' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_CODE_CONTACTS)
  @IsUUID('all', { each: true })
  contactIds?: string[];
}

export class DiscountListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: DiscountStatus })
  @IsOptional()
  @IsEnum(DiscountStatus)
  status?: DiscountStatus;
}

export class CheckDiscountRequestDto {
  @ApiProperty({ example: 'YALDA15' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value
  )
  @IsString()
  @MaxLength(CODE_MAX_LENGTH)
  code!: string;

  @ApiProperty()
  @IsUUID()
  contactId!: string;

  @ApiProperty({ description: 'Purchase amount before the discount, rials.' })
  @IsInt()
  @Min(1)
  @Max(MAX_MONEY)
  amount!: number;
}

export class RedeemDiscountRequestDto extends CheckDiscountRequestDto {
  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  invoiceId?: string | null;
}

export class CommissionListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: CommissionStatus })
  @IsOptional()
  @IsEnum(CommissionStatus)
  status?: CommissionStatus;

  @ApiPropertyOptional({ description: 'Managers only; agents see their own.' })
  @IsOptional()
  @IsUUID()
  userId?: string;
}

export class AddCommissionRequestDto {
  @ApiProperty()
  @IsUUID()
  dealId!: string;

  @ApiProperty({ enum: [CommissionRole.ASSIST, CommissionRole.REFERRER] })
  @IsIn([CommissionRole.ASSIST, CommissionRole.REFERRER])
  role!: CommissionRole;

  @ApiPropertyOptional({ nullable: true, description: 'For a helping expert.' })
  @IsOptional()
  @IsUUID()
  userId?: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'For a referrer.' })
  @IsOptional()
  @IsString()
  @MaxLength(NAME_MAX_LENGTH)
  referrerName?: string | null;

  @ApiPropertyOptional({ description: 'Left out: the share in the settings.' })
  @IsOptional()
  @IsNumber(PERCENT_RULE)
  @Min(0)
  @Max(MAX_PERCENT)
  percent?: number;
}

export class UpdateCommissionStatusRequestDto {
  @ApiProperty({
    enum: [
      CommissionStatus.APPROVED,
      CommissionStatus.PAID,
      CommissionStatus.CANCELLED,
    ],
  })
  @IsIn([
    CommissionStatus.APPROVED,
    CommissionStatus.PAID,
    CommissionStatus.CANCELLED,
  ])
  status!: CommissionStatus;
}

export class AdjustLoyaltyRequestDto {
  @ApiProperty({ example: -20, description: 'Plus or minus; never zero.' })
  @IsInt()
  @NotEquals(0)
  @Min(-MAX_POINTS_ADJUST)
  @Max(MAX_POINTS_ADJUST)
  points!: number;

  @ApiProperty({ example: 'Birthday gift' })
  @IsString()
  @MinLength(1)
  @MaxLength(NOTE_MAX_LENGTH)
  note!: string;
}
