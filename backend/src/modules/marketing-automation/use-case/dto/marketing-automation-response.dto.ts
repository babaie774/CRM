import { ApiProperty } from '@nestjs/swagger';

import {
  CampaignMessage,
  ContactSegment,
  FollowUpSequence,
  MarketingWorkflow,
  SequenceEnrollment,
} from '../../domain/entity';
import {
  CampaignMessageStatus,
  EnrollmentStatus,
  EnrollmentStopReason,
  RuleEntityType,
  RuleEvent,
} from '../../domain/enum';
import {
  RuleAction,
  RuleCondition,
  SegmentCondition,
  SegmentContact,
  SequenceStep,
} from '../../domain/interface';

export class WorkflowResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: RuleEntityType }) entityType!: RuleEntityType;
  @ApiProperty({ enum: RuleEvent }) event!: RuleEvent;
  @ApiProperty({ nullable: true }) watchField!: string | null;
  @ApiProperty({ type: Object, isArray: true }) conditions!: RuleCondition[];
  @ApiProperty({ type: Object, isArray: true }) actions!: RuleAction[];
  @ApiProperty({ type: Object, isArray: true }) elseActions!: RuleAction[];
  @ApiProperty() delayMinutes!: number;
  @ApiProperty() isActive!: boolean;
  @ApiProperty() runCount!: number;
  @ApiProperty({ nullable: true }) lastRunAt!: string | null;

  static fromEntity(row: MarketingWorkflow): WorkflowResponseDto {
    return {
      id: row.id,
      name: row.name,
      entityType: row.entityType,
      event: row.event,
      watchField: row.watchField,
      conditions: row.conditions,
      actions: row.actions,
      elseActions: row.elseActions,
      delayMinutes: row.delayMinutes,
      isActive: row.isActive,
      runCount: row.runCount,
      lastRunAt: row.lastRunAt?.toISOString() ?? null,
    };
  }
}

class ConditionResultResponseDto {
  @ApiProperty() field!: string;
  @ApiProperty() operator!: string;
  @ApiProperty({ nullable: true }) expected!: string | null;
  @ApiProperty({ nullable: true, description: 'The record value as text.' })
  actual!: string | null;
  @ApiProperty() passed!: boolean;
}

export class WorkflowTestResponseDto {
  @ApiProperty({ description: 'The conditions all hold.' }) passed!: boolean;
  @ApiProperty({ type: [ConditionResultResponseDto] })
  conditions!: ConditionResultResponseDto[];
  @ApiProperty({
    type: Object,
    isArray: true,
    description: 'What would run; nothing ran.',
  })
  actions!: RuleAction[];
}

class EnrollmentCountsResponseDto {
  @ApiProperty() active!: number;
  @ApiProperty() completed!: number;
  @ApiProperty() stopped!: number;
}

export class SequenceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: Object, isArray: true }) steps!: SequenceStep[];
  @ApiProperty() stopOnReply!: boolean;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ type: EnrollmentCountsResponseDto })
  enrollments!: EnrollmentCountsResponseDto;

  static fromEntity(
    row: FollowUpSequence,
    enrollments: EnrollmentCountsResponseDto
  ): SequenceResponseDto {
    return {
      id: row.id,
      name: row.name,
      steps: row.steps,
      stopOnReply: row.stopOnReply,
      isActive: row.isActive,
      enrollments,
    };
  }
}

export class EnrollmentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() stepIndex!: number;
  @ApiProperty({ nullable: true }) nextRunAt!: string | null;
  @ApiProperty({ enum: EnrollmentStatus }) status!: EnrollmentStatus;
  @ApiProperty({ enum: EnrollmentStopReason, nullable: true })
  stopReason!: EnrollmentStopReason | null;
  @ApiProperty() createdAt!: string;

  static fromEntity(
    row: SequenceEnrollment,
    contactName: string | null
  ): EnrollmentResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      contactName,
      stepIndex: row.stepIndex,
      nextRunAt: row.nextRunAt?.toISOString() ?? null,
      status: row.status,
      stopReason: row.stopReason,
      createdAt: row.createdAt.toISOString(),
    };
  }
}

export class EnrollResultResponseDto {
  @ApiProperty() added!: number;
  @ApiProperty({ description: 'Already in the sequence.' }) skipped!: number;
}

export class SegmentResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: Object, isArray: true }) conditions!: SegmentCondition[];
  @ApiProperty({ description: 'Contacts matching now.' }) size!: number;

  static fromEntity(row: ContactSegment, size: number): SegmentResponseDto {
    return { id: row.id, name: row.name, conditions: row.conditions, size };
  }
}

export class SegmentPreviewResponseDto {
  @ApiProperty() size!: number;
  @ApiProperty({ type: Object, isArray: true }) sample!: SegmentContact[];
}

class VariantStatsResponseDto {
  @ApiProperty() recipients!: number;
  @ApiProperty() sent!: number;
  @ApiProperty({ description: 'Contacted us within the result window.' })
  replied!: number;
  @ApiProperty({ description: 'Converted a lead or won a deal in the window.' })
  converted!: number;
}

export class CampaignMessageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true }) campaignId!: string | null;
  @ApiProperty() segmentId!: string;
  @ApiProperty() templateId!: string;
  @ApiProperty({ nullable: true }) variantTemplateId!: string | null;
  @ApiProperty() variantPercent!: number;
  @ApiProperty() scheduledAt!: string;
  @ApiProperty({ enum: CampaignMessageStatus }) status!: CampaignMessageStatus;
  @ApiProperty({ nullable: true }) sentAt!: string | null;
  @ApiProperty({ type: VariantStatsResponseDto })
  variantA!: VariantStatsResponseDto;
  @ApiProperty({ type: VariantStatsResponseDto, nullable: true })
  variantB!: VariantStatsResponseDto | null;

  static fromEntity(
    row: CampaignMessage,
    variantA: VariantStatsResponseDto,
    variantB: VariantStatsResponseDto | null
  ): CampaignMessageResponseDto {
    return {
      id: row.id,
      name: row.name,
      campaignId: row.campaignId,
      segmentId: row.segmentId,
      templateId: row.templateId,
      variantTemplateId: row.variantTemplateId,
      variantPercent: row.variantPercent,
      scheduledAt: row.scheduledAt.toISOString(),
      status: row.status,
      sentAt: row.sentAt?.toISOString() ?? null,
      variantA,
      variantB,
    };
  }
}
