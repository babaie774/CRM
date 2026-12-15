import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import {
  SUPPORT_ACCESS_MAX_HOURS,
  SUPPORT_ACCESS_REASON_MAX_LENGTH,
} from '../../domain/constant';
import { SupportAccess } from '../../domain/entity';
import { SupportAccessStatus } from '../../domain/enum';

const REASON_MIN_LENGTH = 5;

export class RequestSupportAccessRequestDto {
  @ApiProperty()
  @IsUUID()
  tenantId!: string;

  @ApiProperty({ example: 'Check the invoice error the customer reported' })
  @IsString()
  @MinLength(REASON_MIN_LENGTH)
  @MaxLength(SUPPORT_ACCESS_REASON_MAX_LENGTH)
  reason!: string;

  @ApiProperty({ minimum: 1, maximum: SUPPORT_ACCESS_MAX_HOURS })
  @IsInt()
  @Min(1)
  @Max(SUPPORT_ACCESS_MAX_HOURS)
  hours!: number;
}

export class SupportAccessQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ description: 'Staff routes only.' })
  @IsOptional()
  @IsUUID()
  tenantId?: string;

  @ApiPropertyOptional({ enum: SupportAccessStatus })
  @IsOptional()
  @IsEnum(SupportAccessStatus)
  status?: SupportAccessStatus;
}

export class SupportAccessResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() tenantId!: string;
  @ApiProperty({ nullable: true }) tenantName!: string | null;
  @ApiProperty() staffId!: string;
  @ApiProperty({ nullable: true }) staffName!: string | null;
  @ApiProperty() reason!: string;
  @ApiProperty() hours!: number;
  @ApiProperty({ enum: SupportAccessStatus }) status!: SupportAccessStatus;
  @ApiProperty({ nullable: true }) decidedAt!: string | null;
  @ApiProperty({ nullable: true }) expiresAt!: string | null;
  @ApiProperty({ nullable: true }) lastEnteredAt!: string | null;
  @ApiProperty() entryCount!: number;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    row: SupportAccess,
    names: { tenantName: string | null; staffName: string | null }
  ): SupportAccessResponseDto {
    return {
      id: row.id,
      tenantId: row.tenantId,
      tenantName: names.tenantName,
      staffId: row.staffId,
      staffName: names.staffName,
      reason: row.reason,
      hours: row.hours,
      status: row.status,
      decidedAt: row.decidedAt?.toISOString() ?? null,
      expiresAt: row.expiresAt?.toISOString() ?? null,
      lastEnteredAt: row.lastEnteredAt?.toISOString() ?? null,
      entryCount: row.entryCount,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
