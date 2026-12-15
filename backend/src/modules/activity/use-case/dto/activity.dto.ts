import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  ACTIVITY_BODY_MAX_LENGTH,
  ACTIVITY_MAX_MENTIONS,
  ACTIVITY_MAX_DURATION_MINUTES,
  ACTIVITY_OUTCOME_MAX_LENGTH,
  ACTIVITY_RELATED_TYPE_MAX_LENGTH,
  ACTIVITY_SUBJECT_MAX_LENGTH,
} from '../../domain/constant';
import { Activity } from '../../domain/entity';
import { ActivityDirection, ActivityType } from '../../domain/enum';

export class SaveActivityRequestDto {
  @ApiProperty({ enum: ActivityType })
  @IsEnum(ActivityType)
  type!: ActivityType;

  @ApiPropertyOptional({ enum: ActivityDirection })
  @IsOptional()
  @IsEnum(ActivityDirection)
  direction?: ActivityDirection;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(ACTIVITY_SUBJECT_MAX_LENGTH)
  subject?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(ACTIVITY_BODY_MAX_LENGTH)
  body?: string;

  @ApiPropertyOptional({ example: 'answered' })
  @IsOptional()
  @IsString()
  @MaxLength(ACTIVITY_OUTCOME_MAX_LENGTH)
  outcome?: string;

  @ApiPropertyOptional({ description: 'Defaults to now.' })
  @IsOptional()
  @IsDateString()
  occurredAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(ACTIVITY_MAX_DURATION_MINUTES)
  durationMinutes?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional({ example: 'deal' })
  @IsOptional()
  @IsString()
  @MaxLength(ACTIVITY_RELATED_TYPE_MAX_LENGTH)
  relatedType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedId?: string;

  @ApiPropertyOptional({
    type: [String],
    description:
      'Colleagues called with @ in a note; each gets a notification once (15.11).',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(ACTIVITY_MAX_MENTIONS)
  @IsUUID('all', { each: true })
  mentionedUserIds?: string[];
}

export class ActivityListQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(ACTIVITY_RELATED_TYPE_MAX_LENGTH)
  relatedType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  relatedId?: string;

  @ApiPropertyOptional({ enum: ActivityType })
  @IsOptional()
  @IsEnum(ActivityType)
  type?: ActivityType;
}

export class ActivityResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ActivityType }) type!: ActivityType;
  @ApiProperty({ enum: ActivityDirection, nullable: true })
  direction!: ActivityDirection | null;
  @ApiProperty({ nullable: true }) subject!: string | null;
  @ApiProperty({ nullable: true }) body!: string | null;
  @ApiProperty({ nullable: true }) outcome!: string | null;
  @ApiProperty() occurredAt!: string;
  @ApiProperty({ nullable: true }) durationMinutes!: number | null;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) relatedType!: string | null;
  @ApiProperty({ nullable: true }) relatedId!: string | null;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ type: [String] }) mentionedUserIds!: string[];
  @ApiProperty() createdAt!: string;

  static fromEntity(
    activity: Activity,
    ownerName: string | null
  ): ActivityResponseDto {
    return {
      id: activity.id,
      type: activity.type,
      direction: activity.direction,
      subject: activity.subject,
      body: activity.body,
      outcome: activity.outcome,
      occurredAt: activity.occurredAt.toISOString(),
      durationMinutes: activity.durationMinutes,
      contactId: activity.contactId,
      relatedType: activity.relatedType,
      relatedId: activity.relatedId,
      ownerUserId: activity.ownerUserId,
      ownerName,
      mentionedUserIds: activity.mentionedUserIds,
      createdAt: activity.createdAt.toISOString(),
    };
  }
}
