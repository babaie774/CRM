import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { EDUCATION_MESSAGES } from '../../domain/constant';
import { GuardianLink } from '../../domain/entity';
import {
  STUDENT_RECORD_REPOSITORY_TOKEN,
  StudentRecordRepositoryPort,
} from '../../domain/interface';
import {
  AddGuardianRequestDto,
  ExamResponseDto,
  GuardianAccessRequestDto,
  GuardianResponseDto,
  ProgressReportResponseDto,
  SaveExamRequestDto,
  SaveProgressReportRequestDto,
  SaveStudentProfileRequestDto,
  StudentProfileResponseDto,
} from '../dto';

import { CaseAccessService } from './case-access.service';

const text = (value: string | null | undefined): string | null =>
  value?.trim() || null;

/** Academic profile, exams, parents and parent reports of a student (22.01, 22.02, 21.09, 22.15). */
@Injectable()
export class StudentRecordService {
  constructor(
    @Inject(STUDENT_RECORD_REPOSITORY_TOKEN)
    private readonly records: StudentRecordRepositoryPort,
    private readonly access: CaseAccessService
  ) {}

  async profile(contactId: string): Promise<StudentProfileResponseDto> {
    await this.access.assertStudent(contactId);
    return StudentProfileResponseDto.fromEntity(
      contactId,
      await this.records.findProfile(contactId)
    );
  }

  async saveProfile(
    contactId: string,
    body: SaveStudentProfileRequestDto
  ): Promise<StudentProfileResponseDto> {
    await this.access.assertStudent(contactId);
    const current = await this.records.findProfile(contactId);
    const saved = await this.records.saveProfile({
      ...(current ? { id: current.id } : {}),
      contactId,
      grade: text(body.grade),
      field: text(body.field),
      school: text(body.school),
      targetExam: text(body.targetExam),
      targetRank: body.targetRank ?? null,
    });
    return StudentProfileResponseDto.fromEntity(contactId, saved);
  }

  async exams(contactId: string): Promise<ExamResponseDto[]> {
    await this.access.assertStudent(contactId);
    const rows = await this.records.listExams(contactId);
    return rows.map(row => ExamResponseDto.fromEntity(row));
  }

  async saveExam(
    contactId: string,
    body: SaveExamRequestDto,
    examId?: string
  ): Promise<ExamResponseDto> {
    await this.access.assertStudent(contactId);
    if (examId) await this.getExam(contactId, examId);
    const saved = await this.records.saveExam({
      ...(examId ? { id: examId } : {}),
      contactId,
      examName: body.examName.trim(),
      takenOn: body.takenOn,
      score:
        body.score === undefined || body.score === null
          ? null
          : String(body.score),
      level: body.level ?? null,
      note: text(body.note),
    });
    return ExamResponseDto.fromEntity(saved);
  }

  async deleteExam(contactId: string, examId: string): Promise<void> {
    await this.access.assertStudent(contactId);
    await this.getExam(contactId, examId);
    await this.records.deleteExam(examId);
  }

  private async getExam(contactId: string, examId: string) {
    const row = await this.records.findExam(contactId, examId);
    if (!row) throw AppException.notFound(EDUCATION_MESSAGES.EXAM_NOT_FOUND);
    return row;
  }

  async guardians(contactId: string): Promise<GuardianResponseDto[]> {
    await this.access.assertStudent(contactId);
    return this.toGuardians(
      await this.records.listGuardians({ studentContactId: contactId })
    );
  }

  async addGuardian(
    contactId: string,
    body: AddGuardianRequestDto
  ): Promise<GuardianResponseDto> {
    await this.access.assertStudent(contactId);
    if (body.parentContactId === contactId) {
      throw AppException.badRequest(EDUCATION_MESSAGES.GUARDIAN_SELF);
    }
    await this.access.assertContact(body.parentContactId);
    const [current] = await this.records.listGuardians({
      studentContactId: contactId,
      parentContactId: body.parentContactId,
    });
    const saved = await this.records.saveGuardian({
      ...(current ? { id: current.id } : {}),
      studentContactId: contactId,
      parentContactId: body.parentContactId,
      ...this.accessOf(body),
    });
    return (await this.toGuardians([saved]))[0];
  }

  async updateGuardian(
    contactId: string,
    linkId: string,
    body: GuardianAccessRequestDto
  ): Promise<GuardianResponseDto> {
    const link = await this.getGuardian(contactId, linkId);
    const saved = await this.records.saveGuardian({
      id: link.id,
      ...this.accessOf(body),
    });
    return (await this.toGuardians([saved]))[0];
  }

  async deleteGuardian(contactId: string, linkId: string): Promise<void> {
    const link = await this.getGuardian(contactId, linkId);
    await this.records.deleteGuardian(link.id);
  }

  private accessOf(body: GuardianAccessRequestDto) {
    return {
      canSeePlans: body.canSeePlans,
      canSeeReports: body.canSeeReports,
      canSeeProgress: body.canSeeProgress,
      canSeeServices: body.canSeeServices,
    };
  }

  private async getGuardian(contactId: string, linkId: string) {
    await this.access.assertStudent(contactId);
    const link = await this.records.findGuardian(linkId);
    if (!link || link.studentContactId !== contactId) {
      throw AppException.notFound(EDUCATION_MESSAGES.GUARDIAN_NOT_FOUND);
    }
    return link;
  }

  private async toGuardians(
    rows: GuardianLink[]
  ): Promise<GuardianResponseDto[]> {
    const contactName = await this.access.contactNames(
      rows.flatMap(row => [row.parentContactId, row.studentContactId])
    );
    return rows.map(row => GuardianResponseDto.fromEntity(row, contactName));
  }

  async progressReports(
    contactId: string
  ): Promise<ProgressReportResponseDto[]> {
    await this.access.assertStudent(contactId);
    const rows = await this.records.listProgress(contactId, false);
    return rows.map(row => ProgressReportResponseDto.fromEntity(row));
  }

  async saveProgress(
    contactId: string,
    body: SaveProgressReportRequestDto,
    reportId?: string
  ): Promise<ProgressReportResponseDto> {
    await this.access.assertStudent(contactId);
    const current = reportId ? await this.records.findProgress(reportId) : null;
    if (reportId && current?.contactId !== contactId) {
      throw AppException.notFound(EDUCATION_MESSAGES.PROGRESS_NOT_FOUND);
    }
    const saved = await this.records.saveProgress({
      ...(current ? { id: current.id } : {}),
      contactId,
      title: body.title.trim(),
      summary: body.summary.trim(),
      recommendations: text(body.recommendations),
      isPublished: body.isPublished,
      publishedAt: body.isPublished
        ? (current?.publishedAt ?? new Date())
        : null,
      ...(current ? {} : { createdByUserId: this.access.userId() }),
    });
    return ProgressReportResponseDto.fromEntity(saved);
  }
}
