import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend, apiUpload } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ServiceJobStatus =
  'open' | 'done' | 'confirmed' | 'disputed' | 'cancelled';
export type GroupSessionStatus = 'scheduled' | 'held' | 'cancelled';
export type AttendanceStatus = 'booked' | 'present' | 'absent' | 'excused';
export type DocumentItemKind = 'file' | 'text';
export type DocumentItemStatus =
  'missing' | 'submitted' | 'accepted' | 'rejected';
export type DocumentRequestStatus = 'open' | 'in_review' | 'complete';
export type ThreadAuthor = 'staff' | 'customer';

export interface ServiceChecklist {
  id: string;
  name: string;
  steps: { label: string; hint: string | null }[];
  isActive: boolean;
}

export interface SaveServiceChecklistInput {
  name: string;
  steps: { label: string; hint?: string }[];
  isActive: boolean;
}

export interface ServiceJobStep {
  index: number;
  label: string;
  hint: string | null;
  assigneeUserId: string | null;
  assigneeName: string | null;
  doneAt: string | null;
  doneByName: string | null;
  result: string | null;
}

export interface ServiceJob {
  id: string;
  title: string;
  contactId: string;
  contactName: string | null;
  ownerUserId: string;
  ownerName: string | null;
  status: ServiceJobStatus;
  dueAt: string | null;
  needsConfirmation: boolean;
  doneAt: string | null;
  answeredAt: string | null;
  customerNote: string | null;
  stepsDone: number;
  steps: ServiceJobStep[];
  canEdit: boolean;
  createdAt: string;
}

export interface CreateServiceJobInput {
  title: string;
  contactId: string;
  checklistId?: string;
  ownerUserId?: string;
  dueAt?: string;
  steps?: { label: string; assigneeUserId?: string }[];
  needsConfirmation: boolean;
}

export interface ServiceCredit {
  id: string;
  contactId: string;
  title: string;
  total: number;
  used: number;
  expiresAt: string | null;
}

export interface GroupSessionItem {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  booked: number;
  present: number;
  ownerUserId: string;
  ownerName: string | null;
  place: string | null;
  status: GroupSessionStatus;
}

export interface GroupAttendee {
  id: string;
  contactId: string;
  contactName: string | null;
  status: AttendanceStatus;
  creditId: string | null;
  creditTitle: string | null;
  creditLeft: number | null;
  isCreditUsed: boolean;
}

export interface GroupSessionDetail extends GroupSessionItem {
  attendees: GroupAttendee[];
}

export interface SaveGroupSessionInput {
  title: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  place?: string;
  status?: GroupSessionStatus;
}

export interface DocumentItemInfo {
  key: string;
  label: string;
  kind: DocumentItemKind;
  isRequired: boolean;
  status: DocumentItemStatus;
  textValue: string | null;
  attachmentId: string | null;
  fileName: string | null;
  reviewNote: string | null;
  sentAt: string | null;
}

export interface DocumentRequestInfo {
  id: string;
  title: string;
  contactId: string;
  contactName: string | null;
  ownerUserId: string;
  ownerName: string | null;
  dueAt: string | null;
  status: DocumentRequestStatus;
  note: string | null;
  items: DocumentItemInfo[];
  createdAt: string;
}

export interface CreateDocumentRequestInput {
  title: string;
  contactId: string;
  dueAt?: string;
  note?: string;
  items: { label: string; kind: DocumentItemKind; isRequired: boolean }[];
}

export interface ThreadMessage {
  id: string;
  author: ThreadAuthor;
  authorName: string | null;
  body: string;
  createdAt: string;
}

export interface ThreadRef {
  relatedType: string;
  relatedId: string;
}

export interface PortalServiceJob {
  id: string;
  title: string;
  status: ServiceJobStatus;
  doneAt: string | null;
  answeredAt: string | null;
  customerNote: string | null;
  canAnswer: boolean;
  steps: string[];
  stepsDone: number;
}

export interface PortalDocumentRequest {
  id: string;
  title: string;
  dueAt: string | null;
  status: DocumentRequestStatus;
  note: string | null;
  items: DocumentItemInfo[];
}

export interface PortalServices {
  jobs: PortalServiceJob[];
  documents: PortalDocumentRequest[];
  sessions: {
    id: string;
    title: string;
    startsAt: string;
    endsAt: string;
    place: string | null;
    status: GroupSessionStatus;
    attendance: AttendanceStatus;
  }[];
  credits: ServiceCredit[];
}

const AREA = 'service-delivery';
const PAGE_LIMIT = 20;

const useAreaMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [AREA]),
  });
};

/* checklists */

export const useServiceChecklistsQuery = () =>
  useTenantQuery([AREA, 'checklists'], () =>
    apiGet<ServiceChecklist[]>('/service-checklists')
  );

export const useSaveServiceChecklistMutation = () =>
  useAreaMutation((input: { id?: string; body: SaveServiceChecklistInput }) =>
    input.id
      ? apiSend<ServiceChecklist>(
          'PUT',
          `/service-checklists/${input.id}`,
          input.body
        )
      : apiSend<ServiceChecklist>('POST', '/service-checklists', input.body)
  );

/* jobs */

export const useServiceJobsQuery = (filter: {
  scope?: 'mine' | 'all';
  status?: ServiceJobStatus;
  contactId?: string;
  page: number;
}) =>
  useTenantQuery([AREA, 'jobs', filter], () =>
    apiPage<ServiceJob>('/service-jobs', { ...filter, limit: PAGE_LIMIT })
  );

export const useServiceJobQuery = (id: string) =>
  useTenantQuery([AREA, 'job', id], () =>
    apiGet<ServiceJob>(`/service-jobs/${id}`)
  );

export const useCreateServiceJobMutation = () =>
  useAreaMutation((input: CreateServiceJobInput) =>
    apiSend<ServiceJob>('POST', '/service-jobs', input)
  );

export const useServiceStepMutation = () =>
  useAreaMutation(
    (input: {
      id: string;
      index: number;
      isDone: boolean;
      result?: string;
      assigneeUserId?: string;
    }) =>
      apiSend<ServiceJob>(
        'POST',
        `/service-jobs/${input.id}/steps/${input.index}`,
        {
          isDone: input.isDone,
          result: input.result,
          assigneeUserId: input.assigneeUserId,
        }
      )
  );

export const useServiceJobActionMutation = () =>
  useAreaMutation((input: { id: string; action: 'finish' | 'cancel' }) =>
    apiSend<ServiceJob>('POST', `/service-jobs/${input.id}/${input.action}`)
  );

/* group sessions and credits */

export const useGroupSessionsQuery = (filter: {
  isUpcoming?: boolean;
  contactId?: string;
  page: number;
}) =>
  useTenantQuery([AREA, 'sessions', filter], () =>
    apiPage<GroupSessionItem>('/group-sessions', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

export const useGroupSessionQuery = (id: string) =>
  useTenantQuery([AREA, 'session', id], () =>
    apiGet<GroupSessionDetail>(`/group-sessions/${id}`)
  );

export const useSaveGroupSessionMutation = () =>
  useAreaMutation((input: { id?: string; body: SaveGroupSessionInput }) =>
    input.id
      ? apiSend<GroupSessionDetail>(
          'PUT',
          `/group-sessions/${input.id}`,
          input.body
        )
      : apiSend<GroupSessionDetail>('POST', '/group-sessions', input.body)
  );

export const useGroupAttendeeMutation = () =>
  useAreaMutation(
    (input: {
      sessionId: string;
      action: 'add' | 'status' | 'remove';
      contactId?: string;
      creditId?: string;
      attendeeId?: string;
      status?: AttendanceStatus;
    }) => {
      const base = `/group-sessions/${input.sessionId}/attendees`;
      if (input.action === 'add') {
        return apiSend<GroupSessionDetail>('POST', base, {
          contactId: input.contactId,
          creditId: input.creditId,
        });
      }
      return input.action === 'remove'
        ? apiSend<GroupSessionDetail>('DELETE', `${base}/${input.attendeeId}`)
        : apiSend<GroupSessionDetail>('POST', `${base}/${input.attendeeId}`, {
            status: input.status,
          });
    }
  );

export const useServiceCreditsQuery = (contactId: string) =>
  useTenantQuery(
    [AREA, 'credits', contactId],
    () => apiGet<ServiceCredit[]>('/service-credits', { contactId }),
    { isEnabled: Boolean(contactId) }
  );

export const useAddServiceCreditMutation = () =>
  useAreaMutation(
    (input: {
      contactId: string;
      title: string;
      total: number;
      expiresAt?: string;
    }) => apiSend<ServiceCredit>('POST', '/service-credits', input)
  );

/* document requests */

export const useDocumentRequestsQuery = (filter: {
  status?: DocumentRequestStatus;
  contactId?: string;
  page: number;
}) =>
  useTenantQuery([AREA, 'documents', filter], () =>
    apiPage<DocumentRequestInfo>('/document-requests', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

export const useDocumentRequestQuery = (id: string) =>
  useTenantQuery([AREA, 'document', id], () =>
    apiGet<DocumentRequestInfo>(`/document-requests/${id}`)
  );

export const useCreateDocumentRequestMutation = () =>
  useAreaMutation((input: CreateDocumentRequestInput) =>
    apiSend<DocumentRequestInfo>('POST', '/document-requests', input)
  );

export const useReviewDocumentItemMutation = () =>
  useAreaMutation(
    (input: { id: string; key: string; isAccepted: boolean; note?: string }) =>
      apiSend<DocumentRequestInfo>(
        'POST',
        `/document-requests/${input.id}/items/${input.key}/review`,
        { isAccepted: input.isAccepted, note: input.note }
      )
  );

/* talk under a record: staff side */

export const useStaffThreadQuery = (ref: ThreadRef) =>
  useTenantQuery([AREA, 'thread', ref], () =>
    apiGet<ThreadMessage[]>('/record-threads', { ...ref })
  );

export const useStaffThreadMutation = () =>
  useAreaMutation((input: ThreadRef & { body: string }) =>
    apiSend<ThreadMessage[]>('POST', '/record-threads', input)
  );

/* the customer portal */

const PORTAL_KEY = ['portal', 'services'];

const usePortalMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => client.invalidateQueries({ queryKey: PORTAL_KEY }),
  });
};

export const usePortalDeliveryQuery = () =>
  useQuery({
    queryKey: PORTAL_KEY,
    queryFn: () => apiGet<PortalServices>('/portal/services'),
    retry: false,
  });

export const usePortalAnswerJobMutation = () =>
  usePortalMutation(
    (input: { id: string; isConfirmed: boolean; note?: string }) =>
      apiSend<PortalServiceJob>(
        'POST',
        `/portal/services/jobs/${input.id}/answer`,
        { isConfirmed: input.isConfirmed, note: input.note }
      )
  );

export const usePortalSendItemMutation = () =>
  usePortalMutation(
    (input: { id: string; key: string; text?: string; file?: File }) => {
      const path = `/portal/services/documents/${input.id}/items/${input.key}`;
      return input.file
        ? apiUpload<PortalDocumentRequest>(`${path}/file`, input.file)
        : apiSend<PortalDocumentRequest>('POST', `${path}/text`, {
            text: input.text,
          });
    }
  );

export const usePortalThreadQuery = (ref: ThreadRef) =>
  useQuery({
    queryKey: [...PORTAL_KEY, 'thread', ref],
    queryFn: () => apiGet<ThreadMessage[]>('/portal/threads', { ...ref }),
    retry: false,
  });

export const usePortalThreadMutation = () =>
  usePortalMutation((input: ThreadRef & { body: string }) =>
    apiSend<ThreadMessage[]>('POST', '/portal/threads', input)
  );
