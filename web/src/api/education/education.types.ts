/** Education add-on: service files, study plans, daily reports and parents. */
export type CaseType = 'education' | 'workshop' | 'periodic';
export type CaseStatus = 'active' | 'suspended' | 'closed';
export type CaseTier = 'standard' | 'vip';
export type CaseEventKind =
  | 'created'
  | 'team_changed'
  | 'suspended'
  | 'resumed'
  | 'renewed'
  | 'tier_changed'
  | 'closed'
  | 'checklist';
export type ServiceKind = 'session' | 'follow_up';
export type ServiceStatus =
  'delivered' | 'cancelled_by_center' | 'cancelled_by_client' | 'compensation';
export type GoalStatus = 'open' | 'achieved' | 'missed';
export type PlanStatus = 'draft' | 'in_review' | 'published' | 'superseded';
export type PlanItemStatus = 'done' | 'partial' | 'missed';
export type ChangeRequestStatus = 'open' | 'done' | 'rejected';
export type HealthLevel = 'good' | 'at_risk' | 'critical';
export type HealthReason =
  | 'no_report'
  | 'low_completion'
  | 'client_cancels'
  | 'portal_idle'
  | 'open_requests';

export interface PlanItem {
  day: number;
  subject: string;
  activity: string;
  minutes: number;
}

export interface PlanTemplate {
  id?: string;
  name: string;
  items: PlanItem[];
}

export type IntakeTemplates = Partial<Record<CaseType, string[]>>;

export interface EducationSettings {
  missingReportDays: number;
  isPlanReviewRequired: boolean;
  checklistItems: string[];
  intakeTemplates: IntakeTemplates;
  planTemplates: PlanTemplate[];
}

export interface CaseTeam {
  counselorUserId: string;
  assistantUserId?: string | null;
  supervisorUserId?: string | null;
}

export interface ServiceCaseFile {
  id: string;
  contactId: string;
  contactName: string | null;
  caseType: CaseType;
  title: string;
  status: CaseStatus;
  tier: CaseTier;
  counselorUserId: string;
  counselorName: string | null;
  assistantUserId: string | null;
  assistantName: string | null;
  supervisorUserId: string | null;
  supervisorName: string | null;
  intake: Record<string, string>;
  sessionsPerMonth: number;
  followUpsPerMonth: number;
  startsOn: string;
  endsOn: string | null;
  suspendedUntil: string | null;
  closeReason: string | null;
  closedAt: string | null;
  createdAt: string;
}

export interface CreateCaseInput extends CaseTeam {
  contactId: string;
  caseType: CaseType;
  title: string;
  tier?: CaseTier;
  intake?: Record<string, string>;
  sessionsPerMonth: number;
  followUpsPerMonth: number;
  startsOn: string;
  endsOn?: string | null;
}

export interface CaseEvent {
  id: string;
  kind: CaseEventKind;
  note: string | null;
  userName: string | null;
  data: Record<string, unknown>;
  createdAt: string;
}

export interface CaseServiceEntry {
  id: string;
  kind: ServiceKind;
  status: ServiceStatus;
  deliveredOn: string;
  compensatesId: string | null;
  note: string | null;
  userName: string | null;
}

export interface AddServiceInput {
  kind: ServiceKind;
  status: ServiceStatus;
  deliveredOn: string;
  compensatesId?: string;
  note?: string;
}

export interface UsageRow {
  month: string;
  kind: ServiceKind;
  promised: number;
  used: number;
  remaining: number;
  expired: number;
}

export interface CaseGoal {
  id: string;
  month: string;
  title: string;
  ownerUserId: string;
  ownerName: string | null;
  actions: string | null;
  result: string | null;
  status: GoalStatus;
}

export interface SaveGoalInput {
  month: string;
  title: string;
  ownerUserId: string;
  actions?: string | null;
  result?: string | null;
  status?: GoalStatus;
}

export interface CaseAction {
  kind: 'suspend' | 'resume' | 'renew' | 'tier' | 'close' | 'transfer';
  body?: Record<string, unknown>;
}

export interface CommitmentRow {
  caseId: string;
  title: string;
  contactName: string | null;
  counselorName: string | null;
  promisedSessions: number;
  givenSessions: number;
  promisedFollowUps: number;
  givenFollowUps: number;
  percent: number | null;
}

export interface BoardRow {
  caseId: string;
  contactId: string;
  contactName: string | null;
  counselorName: string | null;
  tier: CaseTier;
  completion: number | null;
  minutesThisWeek: number;
  minutesLastWeek: number;
  lastReportDate: string | null;
  lastPortalAt: string | null;
  openRequests: number;
  sessionsUsed: number;
  sessionsPromised: number;
  healthScore: number;
  healthLevel: HealthLevel;
  healthReasons: HealthReason[];
}

export interface StudentProfile {
  contactId: string;
  grade: string | null;
  field: string | null;
  school: string | null;
  targetExam: string | null;
  targetRank: number | null;
}

export interface ExamResult {
  id: string;
  examName: string;
  takenOn: string;
  score: number | null;
  level: number | null;
  note: string | null;
}

export type SaveExamInput = Omit<ExamResult, 'id'>;

export interface GuardianAccess {
  canSeePlans: boolean;
  canSeeReports: boolean;
  canSeeProgress: boolean;
  canSeeServices: boolean;
}

export interface GuardianLink extends GuardianAccess {
  id: string;
  parentContactId: string;
  parentName: string | null;
  studentContactId: string;
  studentName: string | null;
}

export interface ProgressReport {
  id: string;
  contactId: string;
  title: string;
  summary: string;
  recommendations: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
}

export interface SaveProgressInput {
  title: string;
  summary: string;
  recommendations?: string | null;
  isPublished: boolean;
}

export interface PortalPlan {
  id: string;
  contactId: string;
  title: string;
  weekStart: string;
  version: number;
  items: PlanItem[];
  note: string | null;
  publishedAt: string | null;
  seenAt: string | null;
  acknowledgedAt: string | null;
}

export interface StudyPlan extends PortalPlan {
  contactName: string | null;
  caseId: string | null;
  status: PlanStatus;
  previousId: string | null;
  publishAt: string | null;
  reviewNote: string | null;
  reviewedByName: string | null;
  createdByName: string | null;
  createdAt: string;
}

export interface PlanContentInput {
  title: string;
  weekStart: string;
  items: PlanItem[];
  note?: string | null;
}

export interface CreatePlanInput extends PlanContentInput {
  contactId: string;
  caseId?: string | null;
}

export interface ChangeRequest {
  id: string;
  planId: string;
  contactId: string;
  contactName: string | null;
  text: string;
  status: ChangeRequestStatus;
  answer: string | null;
  answeredAt: string | null;
  createdAt: string;
}

export interface ReportEntry {
  itemIndex: number;
  status: PlanItemStatus;
  minutes: number;
  correct: number;
  wrong: number;
  blank: number;
}

export interface DailyReport {
  id: string;
  contactId: string;
  contactName: string | null;
  planId: string | null;
  reportDate: string;
  entries: ReportEntry[];
  studyMinutes: number;
  testCount: number;
  correctCount: number;
  summary: string | null;
  delayReason: string | null;
  feedback: string | null;
  feedbackByName: string | null;
  feedbackAt: string | null;
  author: 'student' | 'staff';
}

export interface SaveDailyReportInput {
  reportDate: string;
  entries: ReportEntry[];
  summary?: string | null;
  delayReason?: string | null;
}

export interface PortalStudent extends GuardianAccess {
  contactId: string;
  name: string | null;
  isSelf: boolean;
}

export interface PortalService {
  title: string;
  caseType: CaseType;
  tier: CaseTier;
  status: CaseStatus;
  startsOn: string;
  endsOn: string | null;
  usage: UsageRow[];
}
