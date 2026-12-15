import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';

import { SuccessFollowUp } from '../../domain/entity';
import { FollowUpReason, FollowUpStatus } from '../../domain/enum';

export class SectionUseResponseDto {
  @ApiProperty({ example: 'contacts' }) section!: string;
  @ApiProperty() requests!: number;
  @ApiProperty() users!: number;
}

export class WeekUseResponseDto {
  @ApiProperty({ example: '2026-12-07' }) weekStart!: string;
  @ApiProperty() activeUsers!: number;
}

export class CustomerUsageResponseDto {
  @ApiProperty({ description: 'Users active in the last 7 days.' })
  weeklyActiveUsers!: number;
  @ApiProperty({ description: 'Users active in the 7 days before.' })
  previousWeeklyActiveUsers!: number;
  @ApiProperty({ description: 'Active user accounts of the business.' })
  userCount!: number;
  @ApiProperty({ type: [WeekUseResponseDto] }) weeks!: WeekUseResponseDto[];
  @ApiProperty({ type: [SectionUseResponseDto], description: 'Last 30 days.' })
  sections!: SectionUseResponseDto[];
  @ApiProperty({
    type: [String],
    description: "Sections of the business's packages not used in 30 days.",
  })
  unusedSections!: string[];
  @ApiProperty({ description: 'Getting-started progress, 0–100.' })
  setupPercent!: number;
  @ApiProperty({ description: '0–100: active share, trend, breadth, setup.' })
  healthScore!: number;
  @ApiProperty({ nullable: true }) successOwnerId!: string | null;
}

export class SuccessOwnerRequestDto {
  @ApiPropertyOptional({
    nullable: true,
    description: 'A platform staff user; null removes the owner.',
  })
  @IsOptional()
  @IsUUID()
  userId?: string | null;
}

export class FollowUpQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: FollowUpStatus })
  @IsOptional()
  @IsEnum(FollowUpStatus)
  status?: FollowUpStatus;
}

export class FollowUpResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() tenantId!: string;
  @ApiProperty({ nullable: true }) tenantName!: string | null;
  @ApiProperty({ enum: FollowUpReason }) reason!: FollowUpReason;
  @ApiProperty() activeUsers!: number;
  @ApiProperty() previousActiveUsers!: number;
  @ApiProperty({ nullable: true }) ownerUserId!: string | null;
  @ApiProperty({ enum: FollowUpStatus }) status!: FollowUpStatus;
  @ApiProperty() createdAt!: string;
  @ApiProperty({ nullable: true }) doneAt!: string | null;

  static fromEntity(
    row: SuccessFollowUp,
    tenantName: string | null
  ): FollowUpResponseDto {
    return {
      id: row.id,
      tenantId: row.tenantId,
      tenantName,
      reason: row.reason,
      activeUsers: row.activeUsers,
      previousActiveUsers: row.previousActiveUsers,
      ownerUserId: row.ownerUserId,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
      doneAt: row.doneAt?.toISOString() ?? null,
    };
  }
}

export class StaffMemberResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() fullName!: string;
}
