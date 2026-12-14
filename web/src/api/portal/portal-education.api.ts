import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  ChangeRequest,
  DailyReport,
  PortalPlan,
  PortalService,
  PortalStudent,
  ProgressReport,
  SaveDailyReportInput,
} from '../education/education.types';
import { apiGet, apiSend } from '../http/request';

/**
 * Education pages of the customer portal: the student and their parents.
 * Keys start with "portal" like the rest of the portal cache.
 */
const EDU_KEY = ['portal', 'education'];

const usePortalEduQuery = <T>(
  parts: unknown[],
  path: string,
  isEnabled = true
) =>
  useQuery({
    queryKey: [...EDU_KEY, ...parts],
    queryFn: () => apiGet<T>(path),
    retry: false,
    enabled: isEnabled,
  });

export const usePortalStudentsQuery = (isEnabled = true) =>
  usePortalEduQuery<PortalStudent[]>(
    ['students'],
    '/portal/education/students',
    isEnabled
  );

const studentPath = (id: string) => `/portal/education/students/${id}`;

export const usePortalPlansQuery = (id: string, isEnabled: boolean) =>
  usePortalEduQuery<PortalPlan[]>(
    ['plans', id],
    `${studentPath(id)}/plans`,
    isEnabled
  );

export const usePortalReportsQuery = (id: string, isEnabled: boolean) =>
  usePortalEduQuery<DailyReport[]>(
    ['reports', id],
    `${studentPath(id)}/reports`,
    isEnabled
  );

export const usePortalProgressQuery = (id: string, isEnabled: boolean) =>
  usePortalEduQuery<ProgressReport[]>(
    ['progress', id],
    `${studentPath(id)}/progress`,
    isEnabled
  );

export const usePortalServicesQuery = (id: string, isEnabled: boolean) =>
  usePortalEduQuery<PortalService[]>(
    ['services', id],
    `${studentPath(id)}/services`,
    isEnabled
  );

export const usePortalRequestsQuery = () =>
  usePortalEduQuery<ChangeRequest[]>(
    ['requests'],
    '/portal/education/requests'
  );

const usePortalEduMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => client.invalidateQueries({ queryKey: EDU_KEY }),
  });
};

export const usePortalPlanMarkMutation = () =>
  usePortalEduMutation((input: { id: string; isAcknowledged: boolean }) =>
    apiSend<PortalPlan>(
      'POST',
      `/portal/education/plans/${input.id}/${input.isAcknowledged ? 'acknowledge' : 'seen'}`
    )
  );

export const usePortalSaveReportMutation = () =>
  usePortalEduMutation((input: SaveDailyReportInput) =>
    apiSend<DailyReport>('PUT', '/portal/education/reports', input)
  );

export const usePortalChangeRequestMutation = () =>
  usePortalEduMutation((input: { planId: string; text: string }) =>
    apiSend<ChangeRequest>('POST', '/portal/education/requests', input)
  );
