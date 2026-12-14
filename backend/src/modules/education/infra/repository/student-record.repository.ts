import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import {
  ExamResult,
  GuardianLink,
  ProgressReport,
  StudentProfile,
} from '../../domain/entity';
import { StudentRecordRepositoryPort } from '../../domain/interface';

import { upsertRow } from './row-upsert.util';

/** A student's profile, exams, parents and parent reports. */
@Injectable()
export class StudentRecordRepository implements StudentRecordRepositoryPort {
  private readonly profiles: TenantScopedRepository<StudentProfile>;
  private readonly exams: TenantScopedRepository<ExamResult>;
  private readonly guardians: TenantScopedRepository<GuardianLink>;
  private readonly progress: TenantScopedRepository<ProgressReport>;

  constructor(
    @InjectRepository(StudentProfile) profiles: Repository<StudentProfile>,
    @InjectRepository(ExamResult) exams: Repository<ExamResult>,
    @InjectRepository(GuardianLink) guardians: Repository<GuardianLink>,
    @InjectRepository(ProgressReport) progress: Repository<ProgressReport>,
    context: RequestContextService
  ) {
    this.profiles = new TenantScopedRepository(profiles, context);
    this.exams = new TenantScopedRepository(exams, context);
    this.guardians = new TenantScopedRepository(guardians, context);
    this.progress = new TenantScopedRepository(progress, context);
  }

  findProfile(contactId: string): Promise<StudentProfile | null> {
    return this.profiles.orm.findOne({
      where: this.profiles.scopedWhere({ contactId }),
    });
  }

  saveProfile(values: Partial<StudentProfile>): Promise<StudentProfile> {
    return upsertRow(this.profiles, values);
  }

  listExams(contactId: string): Promise<ExamResult[]> {
    return this.exams.orm.find({
      where: this.exams.scopedWhere({ contactId }),
      order: { takenOn: 'DESC' },
    });
  }

  findExam(contactId: string, id: string): Promise<ExamResult | null> {
    return this.exams.orm.findOne({
      where: this.exams.scopedWhere({ contactId, id }),
    });
  }

  saveExam(values: Partial<ExamResult>): Promise<ExamResult> {
    return upsertRow(this.exams, values);
  }

  deleteExam(id: string): Promise<void> {
    return this.exams.softDelete(id);
  }

  listGuardians(filter: {
    studentContactId?: string;
    parentContactId?: string;
  }): Promise<GuardianLink[]> {
    const where: FindOptionsWhere<GuardianLink> = {};
    if (filter.studentContactId)
      where.studentContactId = filter.studentContactId;
    if (filter.parentContactId) where.parentContactId = filter.parentContactId;
    return this.guardians.orm.find({
      where: this.guardians.scopedWhere(where),
      order: { createdAt: 'ASC' },
    });
  }

  findGuardian(id: string): Promise<GuardianLink | null> {
    return this.guardians.findById(id);
  }

  saveGuardian(values: Partial<GuardianLink>): Promise<GuardianLink> {
    return upsertRow(this.guardians, values);
  }

  deleteGuardian(id: string): Promise<void> {
    return this.guardians.softDelete(id);
  }

  listProgress(
    contactId: string,
    isPublishedOnly: boolean
  ): Promise<ProgressReport[]> {
    return this.progress.orm.find({
      where: this.progress.scopedWhere(
        isPublishedOnly ? { contactId, isPublished: true } : { contactId }
      ),
      order: { createdAt: 'DESC' },
    });
  }

  findProgress(id: string): Promise<ProgressReport | null> {
    return this.progress.findById(id);
  }

  saveProgress(values: Partial<ProgressReport>): Promise<ProgressReport> {
    return upsertRow(this.progress, values);
  }
}
