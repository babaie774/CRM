import { ApiProperty } from '@nestjs/swagger';

import {
  DailyReport,
  ExamResult,
  GuardianLink,
  PlanChangeRequest,
  ProgressReport,
  StudentProfile,
  StudyPlan,
} from '../../domain/entity';
import {
  ChangeRequestStatus,
  PlanItemStatus,
  PlanStatus,
  ReportAuthor,
} from '../../domain/enum';
import { PlanItem, ReportEntry } from '../../domain/interface';

import { PlanItemResponseDto } from './case-response.dto';

type NameOf = (id: string | null) => string | null;

export class StudentProfileResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) grade!: string | null;
  @ApiProperty({ nullable: true }) field!: string | null;
  @ApiProperty({ nullable: true }) school!: string | null;
  @ApiProperty({ nullable: true }) targetExam!: string | null;
  @ApiProperty({ nullable: true }) targetRank!: number | null;

  static fromEntity(
    contactId: string,
    row: StudentProfile | null
  ): StudentProfileResponseDto {
    return {
      contactId,
      grade: row?.grade ?? null,
      field: row?.field ?? null,
      school: row?.school ?? null,
      targetExam: row?.targetExam ?? null,
      targetRank: row?.targetRank ?? null,
    };
  }
}

export class ExamResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() examName!: string;
  @ApiProperty() takenOn!: string;
  @ApiProperty({ nullable: true }) score!: number | null;
  @ApiProperty({ nullable: true }) level!: number | null;
  @ApiProperty({ nullable: true }) note!: string | null;

  static fromEntity(row: ExamResult): ExamResponseDto {
    return {
      id: row.id,
      examName: row.examName,
      takenOn: row.takenOn,
      score: row.score === null ? null : Number(row.score),
      level: row.level,
      note: row.note,
    };
  }
}

export class GuardianResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() parentContactId!: string;
  @ApiProperty({ nullable: true }) parentName!: string | null;
  @ApiProperty() studentContactId!: string;
  @ApiProperty({ nullable: true }) studentName!: string | null;
  @ApiProperty() canSeePlans!: boolean;
  @ApiProperty() canSeeReports!: boolean;
  @ApiProperty() canSeeProgress!: boolean;
  @ApiProperty() canSeeServices!: boolean;

  static fromEntity(row: GuardianLink, contactName: NameOf) {
    return {
      id: row.id,
      parentContactId: row.parentContactId,
      parentName: contactName(row.parentContactId),
      studentContactId: row.studentContactId,
      studentName: contactName(row.studentContactId),
      canSeePlans: row.canSeePlans,
      canSeeReports: row.canSeeReports,
      canSeeProgress: row.canSeeProgress,
      canSeeServices: row.canSeeServices,
    };
  }
}

export class ProgressReportResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() summary!: string;
  @ApiProperty({ nullable: true }) recommendations!: string | null;
  @ApiProperty() isPublished!: boolean;
  @ApiProperty({ nullable: true }) publishedAt!: Date | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(row: ProgressReport): ProgressReportResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      title: row.title,
      summary: row.summary,
      recommendations: row.recommendations,
      isPublished: row.isPublished,
      publishedAt: row.publishedAt,
      createdAt: row.createdAt,
    };
  }
}

/** A plan as the student or a permitted parent sees it. */
export class PortalPlanResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() weekStart!: string;
  @ApiProperty() version!: number;
  @ApiProperty({ type: [PlanItemResponseDto] }) items!: PlanItem[];
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ nullable: true }) publishedAt!: Date | null;
  @ApiProperty({ nullable: true }) seenAt!: Date | null;
  @ApiProperty({ nullable: true }) acknowledgedAt!: Date | null;

  static fromEntity(row: StudyPlan): PortalPlanResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      title: row.title,
      weekStart: row.weekStart,
      version: row.version,
      items: row.items,
      note: row.note,
      publishedAt: row.publishAt ?? row.publishedAt,
      seenAt: row.seenAt,
      acknowledgedAt: row.acknowledgedAt,
    };
  }
}

export class StudyPlanResponseDto extends PortalPlanResponseDto {
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) caseId!: string | null;
  @ApiProperty({ enum: PlanStatus }) status!: PlanStatus;
  @ApiProperty({ nullable: true }) previousId!: string | null;
  @ApiProperty({ nullable: true }) publishAt!: Date | null;
  @ApiProperty({ nullable: true }) reviewNote!: string | null;
  @ApiProperty({ nullable: true }) reviewedByName!: string | null;
  @ApiProperty({ nullable: true }) createdByName!: string | null;
  @ApiProperty() createdAt!: Date;

  static fromPlan(
    row: StudyPlan,
    contactName: string | null,
    userName: NameOf
  ): StudyPlanResponseDto {
    return {
      ...PortalPlanResponseDto.fromEntity(row),
      publishedAt: row.publishedAt,
      contactName,
      caseId: row.caseId,
      status: row.status,
      previousId: row.previousId,
      publishAt: row.publishAt,
      reviewNote: row.reviewNote,
      reviewedByName: userName(row.reviewedByUserId),
      createdByName: userName(row.createdByUserId),
      createdAt: row.createdAt,
    };
  }
}

export class ChangeRequestResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() planId!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() text!: string;
  @ApiProperty({ enum: ChangeRequestStatus }) status!: ChangeRequestStatus;
  @ApiProperty({ nullable: true }) answer!: string | null;
  @ApiProperty({ nullable: true }) answeredAt!: Date | null;
  @ApiProperty() createdAt!: Date;

  static fromEntity(
    row: PlanChangeRequest,
    contactName: string | null
  ): ChangeRequestResponseDto {
    return {
      id: row.id,
      planId: row.planId,
      contactId: row.contactId,
      contactName,
      text: row.text,
      status: row.status,
      answer: row.answer,
      answeredAt: row.answeredAt,
      createdAt: row.createdAt,
    };
  }
}

export class ReportEntryResponseDto {
  @ApiProperty() itemIndex!: number;
  @ApiProperty({ enum: PlanItemStatus }) status!: PlanItemStatus;
  @ApiProperty() minutes!: number;
  @ApiProperty() correct!: number;
  @ApiProperty() wrong!: number;
  @ApiProperty() blank!: number;
}

export class DailyReportResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty({ nullable: true }) planId!: string | null;
  @ApiProperty() reportDate!: string;
  @ApiProperty({ type: [ReportEntryResponseDto] }) entries!: ReportEntry[];
  @ApiProperty() studyMinutes!: number;
  @ApiProperty() testCount!: number;
  @ApiProperty() correctCount!: number;
  @ApiProperty({ nullable: true }) summary!: string | null;
  @ApiProperty({ nullable: true }) delayReason!: string | null;
  @ApiProperty({ nullable: true }) feedback!: string | null;
  @ApiProperty({ nullable: true }) feedbackByName!: string | null;
  @ApiProperty({ nullable: true }) feedbackAt!: Date | null;
  @ApiProperty({ enum: ReportAuthor }) author!: ReportAuthor;

  static fromEntity(
    row: DailyReport,
    contactName: string | null,
    userName: NameOf
  ): DailyReportResponseDto {
    return {
      id: row.id,
      contactId: row.contactId,
      contactName,
      planId: row.planId,
      reportDate: row.reportDate,
      entries: row.entries,
      studyMinutes: row.studyMinutes,
      testCount: row.testCount,
      correctCount: row.correctCount,
      summary: row.summary,
      delayReason: row.delayReason,
      feedback: row.feedback,
      feedbackByName: userName(row.feedbackByUserId),
      feedbackAt: row.feedbackAt,
      author: row.author,
    };
  }
}

/** A person whose education record the portal user may open (21.09). */
export class PortalStudentResponseDto {
  @ApiProperty() contactId!: string;
  @ApiProperty({ nullable: true }) name!: string | null;
  @ApiProperty({ description: 'The signed-in user is this student.' })
  isSelf!: boolean;
  @ApiProperty() canSeePlans!: boolean;
  @ApiProperty() canSeeReports!: boolean;
  @ApiProperty() canSeeProgress!: boolean;
  @ApiProperty() canSeeServices!: boolean;
}
