import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  CaseEvent,
  CaseGoal,
  CaseService,
  EducationSettings,
  ServiceCase,
} from '../../domain/entity';
import {
  CaseEventKind,
  CaseStatus,
  CaseTier,
  CaseType,
  GoalStatus,
  HealthLevel,
  ServiceKind,
  ServiceStatus,
} from '../../domain/enum';
import {
  IntakeTemplates,
  PlanItem,
  PlanTemplate,
} from '../../domain/interface';

type NameOf = (id: string | null) => string | null;

export class PlanItemResponseDto {
  @ApiProperty() day!: number;
  @ApiProperty() subject!: string;
  @ApiProperty() activity!: string;
  @ApiProperty() minutes!: number;
}

export class PlanTemplateResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: [PlanItemResponseDto] }) items!: PlanItem[];
}

export class EducationSettingsResponseDto {
  @ApiProperty() missingReportDays!: number;
  @ApiProperty() isPlanReviewRequired!: boolean;
  @ApiProperty({ type: [String] }) checklistItems!: string[];
  @ApiProperty({
    description: 'Intake questions by case type.',
    example: { education: ['Main goal', 'Weak subjects'] },
  })
  intakeTemplates!: IntakeTemplates;
  @ApiProperty({ type: [PlanTemplateResponseDto] })
  planTemplates!: PlanTemplate[];

  static fromEntity(row: EducationSettings): EducationSettingsResponseDto {
    return {
      missingReportDays: row.missingReportDays,
      isPlanReviewRequired: row.isPlanReviewRequired,
      checklistItems: row.checklistItems,
      intakeTemplates: row.intakeTemplates,
      planTemplates: row.planTemplates,
    };
  }
}

export class CaseResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ enum: CaseType }) caseType!: CaseType;
  @ApiProperty() title!: string;
  @ApiProperty({ enum: CaseStatus }) status!: CaseStatus;
  @ApiProperty({ enum: CaseTier }) tier!: CaseTier;
  @ApiProperty() counselorUserId!: string;
  @ApiProperty({ nullable: true }) counselorName!: string | null;
  @ApiProperty({ nullable: true }) assistantUserId!: string | null;
  @ApiProperty({ nullable: true }) assistantName!: string | null;
  @ApiProperty({ nullable: true }) supervisorUserId!: string | null;
  @ApiProperty({ nullable: true }) supervisorName!: string | null;
  @ApiProperty({ description: 'Intake answers; staff only.' })
  intake!: Record<string, string>;
  @ApiProperty() sessionsPerMonth!: number;
  @ApiProperty() followUpsPerMonth!: number;
  @ApiProperty() startsOn!: string;
  @ApiProperty({ nullable: true }) endsOn!: string | null;
  @ApiProperty({ nullable: true }) suspendedUntil!: string | null;
  @ApiProperty({ nullable: true }) closeReason!: string | null;
  @ApiProperty({ nullable: true }) closedAt!: Date | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: ServiceCase,
    contactName: string | null,
    userName: NameOf
  ): CaseResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      contactName,
      caseType: row.caseType,
      title: row.title,
      status: row.status,
      tier: row.tier,
      counselorUserId: row.counselorUserId,
      counselorName: userName(row.counselorUserId),
      assistantUserId: row.assistantUserId,
      assistantName: userName(row.assistantUserId),
      supervisorUserId: row.supervisorUserId,
      supervisorName: userName(row.supervisorUserId),
      intake: row.intake,
      sessionsPerMonth: row.sessionsPerMonth,
      followUpsPerMonth: row.followUpsPerMonth,
      startsOn: row.startsOn,
      endsOn: row.endsOn,
      suspendedUntil: row.suspendedUntil,
      closeReason: row.closeReason,
      closedAt: row.closedAt,
      createdAt: row.createdAt,
    };
  }
}

export class CaseEventResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: CaseEventKind }) kind!: CaseEventKind;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;
  @ApiProperty({ description: 'Details, e.g. old and new team or tier.' })
  data!: Record<string, unknown>;
  @ApiProperty() createdAt!: Date;

  static fromEntity(row: CaseEvent, userName: NameOf): CaseEventResponseDto {
    return {
      id: row.id,
      kind: row.kind,
      note: row.note,
      userName: userName(row.userId),
      data: row.data,
      createdAt: row.createdAt,
    };
  }
}

export class CaseServiceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ServiceKind }) kind!: ServiceKind;
  @ApiProperty({ enum: ServiceStatus }) status!: ServiceStatus;
  @ApiProperty() deliveredOn!: string;
  @ApiProperty({ nullable: true }) compensatesId!: string | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) userName!: string | null;

  static fromEntity(
    row: CaseService,
    userName: NameOf
  ): CaseServiceResponseDto {
    return {
      id: row.id,
      kind: row.kind,
      status: row.status,
      deliveredOn: row.deliveredOn,
      compensatesId: row.compensatesId,
      note: row.note,
      userName: userName(row.userId),
    };
  }
}

/** Promised, used and left of one service in one month (19.05–19.07). */
export class UsageRowResponseDto {
  @ApiProperty({ example: '2026-12' }) month!: string;
  @ApiProperty({ enum: ServiceKind }) kind!: ServiceKind;
  @ApiProperty() promised!: number;
  @ApiProperty({
    description: 'Given, compensated or cancelled by the client.',
  })
  used!: number;
  @ApiProperty() remaining!: number;
  @ApiProperty({ description: 'Left unused in a past month.' })
  expired!: number;
}

export class CaseGoalResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() month!: string;
  @ApiProperty() title!: string;
  @ApiProperty() ownerUserId!: string;
  @ApiProperty({ nullable: true }) ownerName!: string | null;
  @ApiProperty({ nullable: true }) actions!: string | null;
  @ApiProperty({ nullable: true }) result!: string | null;
  @ApiProperty({ enum: GoalStatus }) status!: GoalStatus;

  static fromEntity(row: CaseGoal, userName: NameOf): CaseGoalResponseDto {
    return {
      id: row.id,
      month: row.month,
      title: row.title,
      ownerUserId: row.ownerUserId,
      ownerName: userName(row.ownerUserId),
      actions: row.actions,
      result: row.result,
      status: row.status,
    };
  }
}

/** How much of the promised service a file got (19.13). */
export class CommitmentRowResponseDto {
  @ApiProperty() caseId!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) counselorName!: string | null;
  @ApiProperty() promisedSessions!: number;
  @ApiProperty() givenSessions!: number;
  @ApiProperty() promisedFollowUps!: number;
  @ApiProperty() givenFollowUps!: number;
  @ApiProperty({ nullable: true, description: 'Given ÷ promised, percent.' })
  percent!: number | null;
}

/** One student on the counselor's board (22.12, 22.16, 25.20, 25.27). */
export class DashboardRowResponseDto {
  @ApiProperty() caseId!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) counselorName!: string | null;
  @ApiProperty({ enum: CaseTier }) tier!: CaseTier;
  @ApiProperty({ nullable: true, description: 'Plan done this week, percent.' })
  completion!: number | null;
  @ApiProperty() minutesThisWeek!: number;
  @ApiProperty() minutesLastWeek!: number;
  @ApiProperty({ nullable: true }) lastReportDate!: string | null;
  @ApiProperty({ nullable: true }) lastPortalAt!: Date | null;
  @ApiProperty() openRequests!: number;
  @ApiProperty() sessionsUsed!: number;
  @ApiProperty() sessionsPromised!: number;
  @ApiProperty() healthScore!: number;
  @ApiProperty({ enum: HealthLevel }) healthLevel!: HealthLevel;
  @ApiPropertyOptional({
    type: [String],
    example: ['no_report', 'portal_idle'],
  })
  healthReasons!: string[];
}
