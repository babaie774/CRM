import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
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
  ROUTING_MAX_ACTIVE_LEADS,
  ROUTING_MAX_MEMBERS,
  ROUTING_MAX_REACTIVATE_DAYS,
  ROUTING_MAX_RECLAIM_HOURS,
  ROUTING_MAX_TAGS,
  ROUTING_NAME_MAX_LENGTH,
  ROUTING_TAG_MAX_LENGTH,
  SCORE_POINTS_LIMIT,
  SCORE_VALUE_MAX_LENGTH,
} from '../../domain/constant';
import { RoutingStrategy, ScoreField, ScoreOperator } from '../../domain/enum';

export class SaveRoutingSettingsRequestDto {
  @ApiProperty({ nullable: true, description: 'null turns reclaiming off.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(ROUTING_MAX_RECLAIM_HOURS)
  reclaimAfterHours!: number | null;

  @ApiProperty({ nullable: true, description: 'null turns reactivation off.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(ROUTING_MAX_REACTIVATE_DAYS)
  reactivateAfterDays!: number | null;
}

export class SaveRoutingMemberRequestDto {
  @ApiProperty({ type: [String], example: ['math'] })
  @IsArray()
  @ArrayMaxSize(ROUTING_MAX_TAGS)
  @IsString({ each: true })
  @MaxLength(ROUTING_TAG_MAX_LENGTH, { each: true })
  skills!: string[];

  @ApiProperty({ type: [String], example: ['Tehran'] })
  @IsArray()
  @ArrayMaxSize(ROUTING_MAX_TAGS)
  @IsString({ each: true })
  @MaxLength(ROUTING_TAG_MAX_LENGTH, { each: true })
  cities!: string[];

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(ROUTING_MAX_ACTIVE_LEADS)
  maxActiveLeads?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}

export class SaveRoutingRuleRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(ROUTING_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ description: 'Lower runs first.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(ROUTING_MAX_ACTIVE_LEADS)
  priority?: number;

  @ApiProperty({ type: [String], description: 'Empty: any source.' })
  @IsArray()
  @ArrayMaxSize(ROUTING_MAX_TAGS)
  @IsString({ each: true })
  @MaxLength(ROUTING_TAG_MAX_LENGTH, { each: true })
  sources!: string[];

  @ApiProperty({ type: [String], description: 'Empty: any campaign.' })
  @IsArray()
  @ArrayMaxSize(ROUTING_MAX_TAGS)
  @IsUUID('all', { each: true })
  campaignIds!: string[];

  @ApiProperty({ type: [String], description: 'Empty: any city.' })
  @IsArray()
  @ArrayMaxSize(ROUTING_MAX_TAGS)
  @IsString({ each: true })
  @MaxLength(ROUTING_TAG_MAX_LENGTH, { each: true })
  cities!: string[];

  @ApiProperty({ enum: RoutingStrategy })
  @IsEnum(RoutingStrategy)
  strategy!: RoutingStrategy;

  @ApiProperty({ type: [String], description: 'Experts in turn order.' })
  @IsArray()
  @ArrayMaxSize(ROUTING_MAX_MEMBERS)
  @IsUUID('all', { each: true })
  memberUserIds!: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isSkillMatched?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isCityMatched?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SaveScoreRuleRequestDto {
  @ApiProperty({ enum: ScoreField })
  @IsEnum(ScoreField)
  field!: ScoreField;

  @ApiProperty({ enum: ScoreOperator })
  @IsEnum(ScoreOperator)
  operator!: ScoreOperator;

  @ApiPropertyOptional({ nullable: true, description: 'Not used by is_set.' })
  @IsOptional()
  @IsString()
  @MaxLength(SCORE_VALUE_MAX_LENGTH)
  value?: string | null;

  @ApiProperty({ description: 'May be negative.' })
  @IsInt()
  @Min(-SCORE_POINTS_LIMIT)
  @Max(SCORE_POINTS_LIMIT)
  points!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
