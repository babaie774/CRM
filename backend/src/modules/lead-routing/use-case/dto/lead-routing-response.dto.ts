import { ApiProperty } from '@nestjs/swagger';

import {
  LeadRoutingMember,
  LeadRoutingRule,
  LeadRoutingSettings,
  LeadScoreRule,
} from '../../domain/entity';
import { RoutingStrategy, ScoreField, ScoreOperator } from '../../domain/enum';

export class RoutingSettingsResponseDto {
  @ApiProperty({ nullable: true }) reclaimAfterHours!: number | null;
  @ApiProperty({ nullable: true }) reactivateAfterDays!: number | null;

  static fromEntity(
    row: LeadRoutingSettings | null
  ): RoutingSettingsResponseDto {
    return {
      reclaimAfterHours: row?.reclaimAfterHours ?? null,
      reactivateAfterDays: row?.reactivateAfterDays ?? null,
    };
  }
}

export class RoutingMemberResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty({ type: [String] }) skills!: string[];
  @ApiProperty({ type: [String] }) cities!: string[];
  @ApiProperty({ nullable: true }) maxActiveLeads!: number | null;
  @ApiProperty() isAvailable!: boolean;
  @ApiProperty({ description: 'Open leads they own now.' }) openLeads!: number;

  static fromEntity(
    row: LeadRoutingMember,
    userName: string | null,
    openLeads: number
  ): RoutingMemberResponseDto {
    return {
      userId: row.userId,
      userName,
      skills: row.skills,
      cities: row.cities,
      maxActiveLeads: row.maxActiveLeads,
      isAvailable: row.isAvailable,
      openLeads,
    };
  }
}

export class RoutingRuleResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() priority!: number;
  @ApiProperty({ type: [String] }) sources!: string[];
  @ApiProperty({ type: [String] }) campaignIds!: string[];
  @ApiProperty({ type: [String] }) cities!: string[];
  @ApiProperty({ enum: RoutingStrategy }) strategy!: RoutingStrategy;
  @ApiProperty({ type: [String] }) memberUserIds!: string[];
  @ApiProperty() isSkillMatched!: boolean;
  @ApiProperty() isCityMatched!: boolean;
  @ApiProperty() isActive!: boolean;

  static fromEntity(row: LeadRoutingRule): RoutingRuleResponseDto {
    return {
      id: row.id,
      name: row.name,
      priority: row.priority,
      sources: row.sources,
      campaignIds: row.campaignIds,
      cities: row.cities,
      strategy: row.strategy,
      memberUserIds: row.memberUserIds,
      isSkillMatched: row.isSkillMatched,
      isCityMatched: row.isCityMatched,
      isActive: row.isActive,
    };
  }
}

export class ScoreRuleResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ScoreField }) field!: ScoreField;
  @ApiProperty({ enum: ScoreOperator }) operator!: ScoreOperator;
  @ApiProperty({ nullable: true }) value!: string | null;
  @ApiProperty() points!: number;
  @ApiProperty() isActive!: boolean;

  static fromEntity(row: LeadScoreRule): ScoreRuleResponseDto {
    return {
      id: row.id,
      field: row.field,
      operator: row.operator,
      value: row.value,
      points: row.points,
      isActive: row.isActive,
    };
  }
}
