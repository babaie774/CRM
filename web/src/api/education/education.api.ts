import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

import type {
  AddServiceInput,
  CaseAction,
  CaseEvent,
  CaseGoal,
  CaseServiceEntry,
  CaseStatus,
  CaseType,
  ChangeRequest,
  ChangeRequestStatus,
  CommitmentRow,
  CreateCaseInput,
  CreatePlanInput,
  DailyReport,
  EducationSettings,
  ExamResult,
  GuardianAccess,
  GuardianLink,
  PlanContentInput,
  PlanStatus,
  ProgressReport,
  SaveDailyReportInput,
  SaveExamInput,
  SaveGoalInput,
  SaveProgressInput,
  ServiceCaseFile,
  StudentProfile,
  StudyPlan,
  BoardRow,
  UsageRow,
} from './education.types';

export * from './education.types';

const EDUCATION_AREA = 'education';
const PAGE_LIMIT = 30;

export interface CaseFilter {
  page: number;
  status?: CaseStatus;
  caseType?: CaseType;
  contactId?: string;
}

export interface PlanFilter {
  page: number;
  contactId?: string;
  status?: PlanStatus;
}

export interface ReportFilter {
  page: number;
  contactId?: string;
  from?: string;
  to?: string;
  hasNoFeedback?: boolean;
}

const key = (...parts: unknown[]) => [EDUCATION_AREA, ...parts];

export const useEducationSettingsQuery = () =>
  useTenantQuery(key('settings'), () =>
    apiGet<EducationSettings>('/education/settings')
  );

export const useEducationBoardQuery = () =>
  useTenantQuery(key('board'), () =>
    apiGet<BoardRow[]>('/education/dashboard')
  );

export const useCommitmentsQuery = (range: { from?: string; to?: string }) =>
  useTenantQuery(key('commitments', range), () =>
    apiGet<CommitmentRow[]>('/education/commitments', range)
  );

export const useCasesQuery = (filter: CaseFilter) =>
  useTenantQuery(key('cases', filter), () =>
    apiPage<ServiceCaseFile>('/education/cases', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

export const useCaseQuery = (id: string) =>
  useTenantQuery(key('case', id), () =>
    apiGet<ServiceCaseFile>(`/education/cases/${id}`)
  );

export const useCaseEventsQuery = (id: string) =>
  useTenantQuery(key('case', id, 'events'), () =>
    apiGet<CaseEvent[]>(`/education/cases/${id}/events`)
  );

export const useCaseServicesQuery = (id: string) =>
  useTenantQuery(key('case', id, 'services'), () =>
    apiGet<CaseServiceEntry[]>(`/education/cases/${id}/services`)
  );

export const useCaseUsageQuery = (id: string) =>
  useTenantQuery(key('case', id, 'usage'), () =>
    apiGet<UsageRow[]>(`/education/cases/${id}/usage`)
  );

export const useCaseGoalsQuery = (id: string) =>
  useTenantQuery(key('case', id, 'goals'), () =>
    apiGet<CaseGoal[]>(`/education/cases/${id}/goals`)
  );

const student = (contactId: string) => `/education/students/${contactId}`;

export const useStudentProfileQuery = (contactId: string) =>
  useTenantQuery(key('student', contactId, 'profile'), () =>
    apiGet<StudentProfile>(`${student(contactId)}/profile`)
  );

export const useExamsQuery = (contactId: string) =>
  useTenantQuery(key('student', contactId, 'exams'), () =>
    apiGet<ExamResult[]>(`${student(contactId)}/exams`)
  );

export const useGuardiansQuery = (contactId: string) =>
  useTenantQuery(key('student', contactId, 'guardians'), () =>
    apiGet<GuardianLink[]>(`${student(contactId)}/guardians`)
  );

export const useProgressReportsQuery = (contactId: string) =>
  useTenantQuery(key('student', contactId, 'progress'), () =>
    apiGet<ProgressReport[]>(`${student(contactId)}/progress-reports`)
  );

export const usePlansQuery = (filter: PlanFilter) =>
  useTenantQuery(key('plans', filter), () =>
    apiPage<StudyPlan>('/education/plans', { ...filter, limit: PAGE_LIMIT })
  );

export const usePlanQuery = (id: string | null) =>
  useTenantQuery(
    key('plan', id),
    () => apiGet<StudyPlan>(`/education/plans/${id}`),
    { isEnabled: Boolean(id) }
  );

export const usePlanRequestsQuery = (status?: ChangeRequestStatus) =>
  useTenantQuery(key('plan-requests', status), () =>
    apiGet<ChangeRequest[]>('/education/plan-requests', { status })
  );

export const useDailyReportsQuery = (filter: ReportFilter) =>
  useTenantQuery(key('reports', filter), () =>
    apiPage<DailyReport>('/education/daily-reports', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

const useEducationMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [EDUCATION_AREA]),
  });
};

export const useSaveEducationSettingsMutation = () =>
  useEducationMutation((input: EducationSettings) =>
    apiSend<EducationSettings>('PUT', '/education/settings', input)
  );

export const useCreateCaseMutation = () =>
  useEducationMutation((input: CreateCaseInput) =>
    apiSend<ServiceCaseFile>('POST', '/education/cases', input)
  );

export const useUpdateCaseMutation = () =>
  useEducationMutation(
    (input: {
      id: string;
      title?: string;
      intake?: Record<string, string>;
    }) => {
      const { id, ...body } = input;
      return apiSend<ServiceCaseFile>('PUT', `/education/cases/${id}`, body);
    }
  );

/** Transfer, suspend, resume, renew, tier change and close (22.03–22.07). */
export const useCaseActionMutation = () =>
  useEducationMutation((input: CaseAction & { id: string }) =>
    apiSend<ServiceCaseFile>(
      'POST',
      `/education/cases/${input.id}/${input.kind}`,
      input.body
    )
  );

export const useCaseChecklistMutation = () =>
  useEducationMutation(
    (input: {
      id: string;
      items: { label: string; isDone: boolean }[];
      note?: string;
    }) => {
      const { id, ...body } = input;
      return apiSend<CaseEvent>(
        'POST',
        `/education/cases/${id}/checklist`,
        body
      );
    }
  );

export const useAddServiceMutation = () =>
  useEducationMutation((input: AddServiceInput & { caseId: string }) => {
    const { caseId, ...body } = input;
    return apiSend<CaseServiceEntry>(
      'POST',
      `/education/cases/${caseId}/services`,
      body
    );
  });

export const useSaveGoalMutation = () =>
  useEducationMutation(
    (input: SaveGoalInput & { caseId: string; goalId?: string }) => {
      const { caseId, goalId, ...body } = input;
      const path = `/education/cases/${caseId}/goals`;
      return goalId
        ? apiSend<CaseGoal>('PUT', `${path}/${goalId}`, body)
        : apiSend<CaseGoal>('POST', path, body);
    }
  );

export const useSaveStudentProfileMutation = () =>
  useEducationMutation((input: StudentProfile) => {
    const { contactId, ...body } = input;
    return apiSend<StudentProfile>(
      'PUT',
      `${student(contactId)}/profile`,
      body
    );
  });

export const useSaveExamMutation = () =>
  useEducationMutation(
    (input: SaveExamInput & { contactId: string; examId?: string }) => {
      const { contactId, examId, ...body } = input;
      const path = `${student(contactId)}/exams`;
      return examId
        ? apiSend<ExamResult>('PUT', `${path}/${examId}`, body)
        : apiSend<ExamResult>('POST', path, body);
    }
  );

export const useDeleteExamMutation = () =>
  useEducationMutation((input: { contactId: string; examId: string }) =>
    apiSend<null>('DELETE', `${student(input.contactId)}/exams/${input.examId}`)
  );

export const useAddGuardianMutation = () =>
  useEducationMutation(
    (
      input: GuardianAccess & { contactId: string; parentContactId: string }
    ) => {
      const { contactId, ...body } = input;
      return apiSend<GuardianLink>(
        'POST',
        `${student(contactId)}/guardians`,
        body
      );
    }
  );

export const useGuardianAccessMutation = () =>
  useEducationMutation(
    (input: GuardianAccess & { contactId: string; linkId: string }) => {
      const { contactId, linkId, ...body } = input;
      return apiSend<GuardianLink>(
        'PUT',
        `${student(contactId)}/guardians/${linkId}`,
        body
      );
    }
  );

export const useRemoveGuardianMutation = () =>
  useEducationMutation((input: { contactId: string; linkId: string }) =>
    apiSend<null>(
      'DELETE',
      `${student(input.contactId)}/guardians/${input.linkId}`
    )
  );

export const useSaveProgressReportMutation = () =>
  useEducationMutation(
    (input: SaveProgressInput & { contactId: string; reportId?: string }) => {
      const { contactId, reportId, ...body } = input;
      const path = `${student(contactId)}/progress-reports`;
      return reportId
        ? apiSend<ProgressReport>('PUT', `${path}/${reportId}`, body)
        : apiSend<ProgressReport>('POST', path, body);
    }
  );

export const useCreatePlanMutation = () =>
  useEducationMutation((input: CreatePlanInput) =>
    apiSend<StudyPlan>('POST', '/education/plans', input)
  );

export const useUpdatePlanMutation = () =>
  useEducationMutation((input: PlanContentInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<StudyPlan>('PUT', `/education/plans/${id}`, body);
  });

/** Submit for review, publish now or later, or start a new version (21.11). */
export const usePlanStepMutation = () =>
  useEducationMutation(
    (input: {
      id: string;
      step: 'submit' | 'publish' | 'new-version';
      publishAt?: string;
    }) =>
      apiSend<StudyPlan>(
        'POST',
        `/education/plans/${input.id}/${input.step}`,
        input.step === 'new-version'
          ? undefined
          : { publishAt: input.publishAt }
      )
  );

export const useReviewPlanMutation = () =>
  useEducationMutation(
    (input: { id: string; isApproved: boolean; note?: string }) => {
      const { id, ...body } = input;
      return apiSend<StudyPlan>('POST', `/education/plans/${id}/review`, body);
    }
  );

export const useAnswerRequestMutation = () =>
  useEducationMutation(
    (input: { id: string; status: ChangeRequestStatus; answer: string }) => {
      const { id, ...body } = input;
      return apiSend<ChangeRequest>(
        'POST',
        `/education/plan-requests/${id}/answer`,
        body
      );
    }
  );

export const useStaffDailyReportMutation = () =>
  useEducationMutation((input: SaveDailyReportInput & { contactId: string }) =>
    apiSend<DailyReport>('POST', '/education/daily-reports', input)
  );

export const useReportFeedbackMutation = () =>
  useEducationMutation((input: { id: string; feedback: string }) =>
    apiSend<DailyReport>(
      'POST',
      `/education/daily-reports/${input.id}/feedback`,
      { feedback: input.feedback }
    )
  );
