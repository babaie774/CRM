import { PackageKey } from '@modules/base/auth/domain/enum';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';
import { EXAMPLE_TENANT_NAME } from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsDateString,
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
  TENANT_MAX_SMS_LIMIT,
  TENANT_MAX_STORAGE_MB_LIMIT,
  TENANT_MAX_USERS_LIMIT,
  TENANT_NAME_MAX_LENGTH,
  TENANT_SLUG_PATTERN,
} from '../../domain/constant';
import { TenantStatus } from '../../domain/enum';

const PHONE_MAX_LENGTH = 20;
const SEARCH_MAX_LENGTH = 100;

export class CreateTenantRequestDto {
  @ApiProperty({ example: EXAMPLE_TENANT_NAME })
  @IsString()
  @MaxLength(TENANT_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({
    example: 'navid',
    description: 'Lower-case latin letters, digits and dashes.',
  })
  @Matches(TENANT_SLUG_PATTERN)
  slug!: string;

  @ApiProperty({ enum: PackageKey, isArray: true })
  @IsArray()
  @ArrayUnique()
  @IsEnum(PackageKey, { each: true })
  packages!: PackageKey[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(TENANT_MAX_USERS_LIMIT)
  maxUsers?: number;

  @ApiPropertyOptional({ description: 'Attachment storage limit, MB.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(TENANT_MAX_STORAGE_MB_LIMIT)
  maxStorageMb?: number;

  @ApiPropertyOptional({ description: 'SMS limit per Jalali month.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(TENANT_MAX_SMS_LIMIT)
  maxSmsPerMonth?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(PHONE_MAX_LENGTH)
  contactPhone?: string;

  @ApiPropertyOptional({ example: '2027-03-20' })
  @IsOptional()
  @IsDateString()
  subscriptionEndsAt?: string;
}

export class UpdateTenantRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(TENANT_NAME_MAX_LENGTH)
  name?: string;

  @ApiPropertyOptional({ enum: PackageKey, isArray: true })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(PackageKey, { each: true })
  packages?: PackageKey[];

  @ApiPropertyOptional({ enum: TenantStatus })
  @IsOptional()
  @IsEnum(TenantStatus)
  status?: TenantStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(TENANT_MAX_USERS_LIMIT)
  maxUsers?: number;

  @ApiPropertyOptional({ description: 'Attachment storage limit, MB.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(TENANT_MAX_STORAGE_MB_LIMIT)
  maxStorageMb?: number;

  @ApiPropertyOptional({ description: 'SMS limit per Jalali month.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(TENANT_MAX_SMS_LIMIT)
  maxSmsPerMonth?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  subscriptionEndsAt?: string;
}

export class TenantListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(SEARCH_MAX_LENGTH)
  search?: string;
}
