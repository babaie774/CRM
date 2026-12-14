import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  TENANT_MAX_SMS_LIMIT,
  TENANT_MAX_STORAGE_MB_LIMIT,
  TENANT_MAX_USERS_LIMIT,
} from '@modules/tenant/domain/constant';

import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import {
  ArrayUnique,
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
} from 'class-validator';

import {
  MAX_TRIAL_DAYS,
  PLAN_CODE_PATTERN,
  PLAN_DESCRIPTION_MAX_LENGTH,
  PLAN_NAME_MAX_LENGTH,
  PLAN_PRICE_MAX,
} from '../../domain/constant';
import { SubscriptionPlan } from '../../domain/entity';

export class CreatePlanRequestDto {
  @ApiProperty({
    example: 'pro',
    description: 'Latin letters, digits, dashes.',
  })
  @Matches(PLAN_CODE_PATTERN)
  code!: string;

  @ApiProperty({ example: 'Pro' })
  @IsString()
  @MaxLength(PLAN_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PLAN_DESCRIPTION_MAX_LENGTH)
  description?: string;

  @ApiProperty({ enum: PackageKey, isArray: true })
  @IsArray()
  @ArrayUnique()
  @IsEnum(PackageKey, { each: true })
  packages!: PackageKey[];

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(TENANT_MAX_USERS_LIMIT)
  maxUsers!: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(TENANT_MAX_STORAGE_MB_LIMIT)
  maxStorageMb!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(TENANT_MAX_SMS_LIMIT)
  maxSmsPerMonth!: number;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(0)
  @Max(PLAN_PRICE_MAX)
  monthlyPrice!: number;

  @ApiProperty({ description: 'Rials.' })
  @IsInt()
  @Min(0)
  @Max(PLAN_PRICE_MAX)
  yearlyPrice!: number;

  @ApiProperty()
  @IsInt()
  @Min(0)
  @Max(MAX_TRIAL_DAYS)
  trialDays!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePlanRequestDto extends PartialType(CreatePlanRequestDto) {}

export class PlanResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() code!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) description!: string | null;
  @ApiProperty({ enum: PackageKey, isArray: true }) packages!: PackageKey[];
  @ApiProperty() maxUsers!: number;
  @ApiProperty() maxStorageMb!: number;
  @ApiProperty() maxSmsPerMonth!: number;
  @ApiProperty() monthlyPrice!: number;
  @ApiProperty() yearlyPrice!: number;
  @ApiProperty() trialDays!: number;
  @ApiProperty() isActive!: boolean;

  static fromEntity(plan: SubscriptionPlan): PlanResponseDto {
    return {
      id: plan.id,
      code: plan.code,
      name: plan.name,
      description: plan.description,
      packages: plan.packages,
      maxUsers: plan.maxUsers,
      maxStorageMb: plan.maxStorageMb,
      maxSmsPerMonth: plan.maxSmsPerMonth,
      monthlyPrice: plan.monthlyPrice,
      yearlyPrice: plan.yearlyPrice,
      trialDays: plan.trialDays,
      isActive: plan.isActive,
    };
  }
}
