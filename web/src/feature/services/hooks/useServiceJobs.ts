'use client';

import {
  attachmentDownloadUrl,
  useCreateServiceJobMutation,
  useServiceChecklistsQuery,
  useServiceJobActionMutation,
  useServiceJobQuery,
  useServiceJobsQuery,
  useServiceStepMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useStaffRecordThread } from '@/shared/hooks/useRecordThread';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

import { JOB_STATUS_LABELS } from '../constants/services-text';
import type { ServiceJobStatus } from './types';

const isStatus = (value: string): value is ServiceJobStatus =>
  value in JOB_STATUS_LABELS;

export function useServiceJobsPage() {
  const url = useUrlState();
  const session = useSession();
  const scope =
    session.isManager && url.get('scope') === 'all' ? 'all' : 'mine';
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useServiceJobsQuery({ scope, status, page });
  const checklists = useServiceChecklistsQuery();
  const create = useCreateServiceJobMutation();
  return {
    scope,
    status: status ?? '',
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    canSeeAll: session.isManager,
    checklists: (checklists.data ?? []).filter(item => item.isActive),
    create: mutationState(create),
    setScope: (value: string) => url.set({ scope: value, page: undefined }),
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}

export function useServiceJob(id: string) {
  const query = useServiceJobQuery(id);
  const step = useServiceStepMutation();
  const action = useServiceJobActionMutation();
  const session = useSession();
  const users = useUserOptions();
  const thread = useStaffRecordThread({
    relatedType: 'service_job',
    relatedId: id,
  });
  return {
    job: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    myId: session.profile?.userId ?? '',
    users,
    step: mutationState(step),
    action: mutationState(action),
    thread,
  };
}

/** Files are downloaded through the file module. */
export const fileUrl = (attachmentId: string): string =>
  attachmentDownloadUrl(attachmentId);
