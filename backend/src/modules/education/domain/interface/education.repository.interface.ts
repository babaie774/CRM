import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import {
  CaseEvent,
  CaseGoal,
  CaseService,
  DailyReport,
  EducationSettings,
  ExamResult,
  GuardianLink,
  PlanChangeRequest,
  ProgressReport,
  ServiceCase,
  StudentProfile,
  StudyPlan,
} from '../entity';
import { CaseStatus, CaseType, ChangeRequestStatus, PlanStatus } from '../enum';

export interface CaseFilter {
  status?: CaseStatus;
  caseType?: CaseType;
  contactId?: string;
  /** Files where this user is on the team (agents). */
  memberUserId?: string;
}

/** An active education file whose student went quiet (22.11); any tenant. */
export interface AlertCandidate {
  tenantId: string;
  caseId: string;
  contactId: string;
  assigneeUserId: string;
  silentDays: number;
}

export interface EducationSettingsRepositoryPort {
  find(): Promise<EducationSettings | null>;
  upsert(values: Partial<EducationSettings>): Promise<EducationSettings>;
}

export interface ServiceCaseRepositoryPort {
  findPage(filter: CaseFilter, page: PageRequest): Promise<Page<ServiceCase>>;
  findById(id: string): Promise<ServiceCase | null>;
  /** Active education files, newest first, for dashboards and alerts. */
  listActive(filter: {
    memberUserId?: string;
    limit: number;
  }): Promise<ServiceCase[]>;
  create(values: Partial<ServiceCase>): Promise<ServiceCase>;
  save(row: ServiceCase): Promise<ServiceCase>;
  /** System query over all tenants, for the worker. */
  findAlertCandidates(today: string, limit: number): Promise<AlertCandidate[]>;
  markAlerted(id: string, day: string): Promise<void>;
}

export interface CaseLogRepositoryPort {
  addEvent(values: Partial<CaseEvent>): Promise<CaseEvent>;
  listEvents(caseId: string): Promise<CaseEvent[]>;
  addService(values: Partial<CaseService>): Promise<CaseService>;
  findService(caseId: string, id: string): Promise<CaseService | null>;
  listServices(caseId: string): Promise<CaseService[]>;
  /** Services of many files from a day on (dashboard, 19.13). */
  listServicesSince(caseIds: string[], from: string): Promise<CaseService[]>;
  listGoals(caseId: string): Promise<CaseGoal[]>;
  findGoal(caseId: string, id: string): Promise<CaseGoal | null>;
  saveGoal(values: Partial<CaseGoal>): Promise<CaseGoal>;
}

export interface StudentRecordRepositoryPort {
  findProfile(contactId: string): Promise<StudentProfile | null>;
  saveProfile(values: Partial<StudentProfile>): Promise<StudentProfile>;
  listExams(contactId: string): Promise<ExamResult[]>;
  findExam(contactId: string, id: string): Promise<ExamResult | null>;
  saveExam(values: Partial<ExamResult>): Promise<ExamResult>;
  deleteExam(id: string): Promise<void>;
  listGuardians(filter: {
    studentContactId?: string;
    parentContactId?: string;
  }): Promise<GuardianLink[]>;
  findGuardian(id: string): Promise<GuardianLink | null>;
  saveGuardian(values: Partial<GuardianLink>): Promise<GuardianLink>;
  deleteGuardian(id: string): Promise<void>;
  listProgress(
    contactId: string,
    isPublishedOnly: boolean
  ): Promise<ProgressReport[]>;
  findProgress(id: string): Promise<ProgressReport | null>;
  saveProgress(values: Partial<ProgressReport>): Promise<ProgressReport>;
}

export interface PlanFilter {
  contactId?: string;
  status?: PlanStatus;
  /** Plans of students whose files this user works on. */
  contactIds?: string[];
}

export interface StudyPlanRepositoryPort {
  findPage(filter: PlanFilter, page: PageRequest): Promise<Page<StudyPlan>>;
  findById(id: string): Promise<StudyPlan | null>;
  /** Published plans the student may see now (25.28), newest week first. */
  listVisible(
    contactId: string,
    now: Date,
    limit: number
  ): Promise<StudyPlan[]>;
  /** Visible plans of many students for weeks starting on or after a day. */
  listVisibleSince(
    contactIds: string[],
    fromWeekStart: string,
    now: Date
  ): Promise<StudyPlan[]>;
  /** The visible plan covering a day, if any. */
  findVisibleForDay(
    contactId: string,
    day: string,
    now: Date
  ): Promise<StudyPlan | null>;
  create(values: Partial<StudyPlan>): Promise<StudyPlan>;
  save(row: StudyPlan): Promise<StudyPlan>;
  /** Marks older published versions of the same week superseded. */
  supersede(row: StudyPlan): Promise<void>;
  findRequests(filter: {
    status?: ChangeRequestStatus;
    contactIds?: string[];
    contactId?: string;
  }): Promise<PlanChangeRequest[]>;
  findRequest(id: string): Promise<PlanChangeRequest | null>;
  saveRequest(values: Partial<PlanChangeRequest>): Promise<PlanChangeRequest>;
  /** Open requests per student. */
  countOpenRequests(contactIds: string[]): Promise<Map<string, number>>;
}

export interface ReportFilter {
  contactId?: string;
  contactIds?: string[];
  from?: string;
  to?: string;
  hasNoFeedback?: boolean;
}

export interface StudentDayFacts {
  contactId: string;
  lastReportDate: string | null;
  minutesThisWindow: number;
  minutesLastWindow: number;
}

export interface DailyReportRepositoryPort {
  findPage(filter: ReportFilter, page: PageRequest): Promise<Page<DailyReport>>;
  findById(id: string): Promise<DailyReport | null>;
  findByDay(contactId: string, day: string): Promise<DailyReport | null>;
  list(filter: ReportFilter): Promise<DailyReport[]>;
  save(values: Partial<DailyReport>): Promise<DailyReport>;
  /** Last report day and study minutes of this and the previous window. */
  dayFacts(
    contactIds: string[],
    today: string,
    windowDays: number
  ): Promise<StudentDayFacts[]>;
}

export const EDUCATION_SETTINGS_REPOSITORY_TOKEN = Symbol(
  'EDUCATION_SETTINGS_REPOSITORY_TOKEN'
);
export const SERVICE_CASE_REPOSITORY_TOKEN = Symbol(
  'SERVICE_CASE_REPOSITORY_TOKEN'
);
export const CASE_LOG_REPOSITORY_TOKEN = Symbol('CASE_LOG_REPOSITORY_TOKEN');
export const STUDENT_RECORD_REPOSITORY_TOKEN = Symbol(
  'STUDENT_RECORD_REPOSITORY_TOKEN'
);
export const STUDY_PLAN_REPOSITORY_TOKEN = Symbol(
  'STUDY_PLAN_REPOSITORY_TOKEN'
);
export const DAILY_REPORT_REPOSITORY_TOKEN = Symbol(
  'DAILY_REPORT_REPOSITORY_TOKEN'
);
