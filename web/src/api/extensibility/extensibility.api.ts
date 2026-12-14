import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

import type { RoleType } from '../auth/auth.api';

export type ObjectFieldType =
  'text' | 'number' | 'date' | 'select' | 'boolean' | 'contact';
export type RelationCardinality = 'one_to_one' | 'one_to_many' | 'many_to_many';
export type ConfigKind =
  'object_type' | 'relation_type' | 'layout' | 'approval_flow' | 'portal_page';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type ApprovalScope = 'waiting' | 'mine' | 'all';
export type ResourceKind = 'person' | 'room' | 'equipment';
export type PortalBlockType = 'text' | 'records' | 'request_form' | 'files';
export type RecordValue = string | number | boolean | null;

export interface ObjectField {
  key: string;
  label: string;
  type: ObjectFieldType;
  options: string[];
  isRequired: boolean;
  isPortalVisible: boolean;
}

export interface ObjectState {
  key: string;
  label: string;
  next: string[];
}

export interface ObjectTypeInfo {
  id: string;
  key: string;
  name: string;
  fields: ObjectField[];
  states: ObjectState[];
  initialState: string;
  viewRoles: RoleType[];
  editRoles: RoleType[];
  packageKey: string | null;
  version: number;
  isArchived: boolean;
  canEdit: boolean;
}

export type SaveObjectTypeInput = Omit<
  ObjectTypeInfo,
  'id' | 'packageKey' | 'version' | 'canEdit'
>;

export interface ObjectRecordItem {
  id: string;
  typeId: string;
  title: string;
  data: Record<string, RecordValue>;
  state: string;
  contactId: string | null;
  contactName: string | null;
  isFromPortal: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SaveObjectRecordInput {
  title: string;
  data: Record<string, RecordValue>;
  contactId: string | null;
}

export interface LayoutSection {
  title: string;
  fieldKeys: string[];
}

export interface RecordLayoutInfo {
  id: string | null;
  role: RoleType;
  sections: LayoutSection[];
  isSummary: boolean;
  isSaved: boolean;
  version: number;
}

export interface RelationTypeInfo {
  id: string;
  key: string;
  label: string;
  inverseLabel: string;
  fromSide: string;
  toSide: string;
  cardinality: RelationCardinality;
  version: number;
}

export type SaveRelationInput = Omit<RelationTypeInfo, 'id' | 'version'>;

export interface RecordLinkItem {
  id: string;
  relationTypeId: string;
  label: string;
  otherId: string;
  otherTitle: string;
  otherSide: string;
}

export interface ConfigVersionItem {
  id: string;
  kind: ConfigKind;
  refId: string;
  version: number;
  note: string | null;
  createdBy: string | null;
  createdAt: string;
}

export interface ApprovalStep {
  label: string;
  role: RoleType | null;
  userId: string | null;
}

export interface ApprovalFlowInfo {
  id: string;
  key: string;
  name: string;
  steps: ApprovalStep[];
  autoApproveBelow: number | null;
  isActive: boolean;
  packageKey: string | null;
  version: number;
}

export interface SaveApprovalFlowInput {
  key: string;
  name: string;
  steps: { label: string; role?: RoleType; userId?: string }[];
  autoApproveBelow: number | null;
  isActive: boolean;
}

export interface ApprovalRequestItem {
  id: string;
  flowKey: string;
  title: string;
  subjectKind: string | null;
  subjectId: string | null;
  amount: number | null;
  note: string | null;
  status: ApprovalStatus;
  steps: ApprovalStep[];
  currentStep: number;
  decisions: {
    step: number;
    userId: string;
    decision: 'approve' | 'reject';
    note: string | null;
    at: string;
  }[];
  requestedBy: string;
  isMyTurn: boolean;
  createdAt: string;
  decidedAt: string | null;
}

export interface CreateApprovalInput {
  flowKey: string;
  title: string;
  amount?: number;
  note?: string;
}

export interface SharedResourceItem {
  id: string;
  name: string;
  kind: ResourceKind;
  userId: string | null;
  isActive: boolean;
}

export interface BookingItem {
  id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  resourceIds: string[];
  contactId: string | null;
  status: 'booked' | 'cancelled';
  notes: string | null;
  createdBy: string;
}

export interface CreateResourceBookingInput {
  title: string;
  startsAt: string;
  endsAt: string;
  resourceIds: string[];
  notes?: string;
}

export interface PortalBlock {
  type: PortalBlockType;
  title: string;
  text: string | null;
  typeKey: string | null;
}

export interface PortalPageInfo {
  id: string;
  key: string;
  title: string;
  blocks: PortalBlock[];
  sortOrder: number;
  isPublished: boolean;
  packageKey: string | null;
  version: number;
}

export type SavePortalPageInput = Omit<
  PortalPageInfo,
  'id' | 'packageKey' | 'version'
>;

export interface PackageInfo {
  key: string;
  name: string;
  version: string;
  coreRange: string;
  coreVersion: string;
  isLicensed: boolean;
  installedVersion: string | null;
  installedAt: string | null;
  blockers: string[];
  contents: Record<string, string[]>;
}

export interface PortalPageView {
  key: string;
  title: string;
  blocks: (PortalBlock & {
    fields: ObjectField[];
    states: ObjectState[];
    records: ObjectRecordItem[];
  })[];
}

const EXT_AREA = 'extensibility';
const PAGE_LIMIT = 20;
const BASE = '/extensibility';

const useExtMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [EXT_AREA]),
  });
};

/* record types and records (24.01, 24.03) */

export const useObjectTypesQuery = () =>
  useTenantQuery([EXT_AREA, 'types'], () =>
    apiGet<ObjectTypeInfo[]>(`${BASE}/types`)
  );

export const useObjectTypeQuery = (key: string) =>
  useTenantQuery(
    [EXT_AREA, 'type', key],
    () => apiGet<ObjectTypeInfo>(`${BASE}/types/${key}`),
    { isEnabled: Boolean(key) }
  );

export const useSaveObjectTypeMutation = () =>
  useExtMutation((input: { isNew: boolean; body: SaveObjectTypeInput }) =>
    input.isNew
      ? apiSend<ObjectTypeInfo>('POST', `${BASE}/types`, input.body)
      : apiSend<ObjectTypeInfo>(
          'PUT',
          `${BASE}/types/${input.body.key}`,
          input.body
        )
  );

export const useMyLayoutQuery = (typeKey: string) =>
  useTenantQuery([EXT_AREA, 'layout', typeKey], () =>
    apiGet<RecordLayoutInfo>(`${BASE}/types/${typeKey}/layout`)
  );

export const useLayoutsQuery = (typeKey: string) =>
  useTenantQuery([EXT_AREA, 'layouts', typeKey], () =>
    apiGet<RecordLayoutInfo[]>(`${BASE}/types/${typeKey}/layouts`)
  );

export const useSaveLayoutMutation = (typeKey: string) =>
  useExtMutation(
    (input: {
      role: RoleType;
      sections: LayoutSection[];
      isSummary: boolean;
    }) =>
      apiSend<RecordLayoutInfo>(
        'PUT',
        `${BASE}/types/${typeKey}/layouts/${input.role}`,
        { sections: input.sections, isSummary: input.isSummary }
      )
  );

export const useObjectRecordsQuery = (
  typeKey: string,
  filter: { state?: string; search?: string; page: number }
) =>
  useTenantQuery([EXT_AREA, 'records', typeKey, filter], () =>
    apiPage<ObjectRecordItem>(`${BASE}/types/${typeKey}/records`, {
      state: filter.state,
      search: filter.search || undefined,
      page: filter.page,
      limit: PAGE_LIMIT,
    })
  );

export const useObjectRecordQuery = (typeKey: string, id: string) =>
  useTenantQuery([EXT_AREA, 'record', typeKey, id], () =>
    apiGet<ObjectRecordItem>(`${BASE}/types/${typeKey}/records/${id}`)
  );

export const useSaveObjectRecordMutation = (typeKey: string) =>
  useExtMutation((input: { id?: string; body: SaveObjectRecordInput }) =>
    input.id
      ? apiSend<ObjectRecordItem>(
          'PUT',
          `${BASE}/types/${typeKey}/records/${input.id}`,
          input.body
        )
      : apiSend<ObjectRecordItem>(
          'POST',
          `${BASE}/types/${typeKey}/records`,
          input.body
        )
  );

export const useMoveRecordMutation = (typeKey: string) =>
  useExtMutation((input: { id: string; state: string }) =>
    apiSend<ObjectRecordItem>(
      'PATCH',
      `${BASE}/types/${typeKey}/records/${input.id}/state`,
      { state: input.state }
    )
  );

export const useDeleteRecordMutation = (typeKey: string) =>
  useExtMutation((id: string) =>
    apiSend<null>('DELETE', `${BASE}/types/${typeKey}/records/${id}`)
  );

/* relations (24.02) */

export const useRelationTypesQuery = () =>
  useTenantQuery([EXT_AREA, 'relations'], () =>
    apiGet<RelationTypeInfo[]>(`${BASE}/relations`)
  );

export const useSaveRelationMutation = () =>
  useExtMutation((input: { id?: string; body: SaveRelationInput }) =>
    input.id
      ? apiSend<RelationTypeInfo>(
          'PUT',
          `${BASE}/relations/${input.id}`,
          input.body
        )
      : apiSend<RelationTypeInfo>('POST', `${BASE}/relations`, input.body)
  );

export const useRecordLinksQuery = (recordId: string) =>
  useTenantQuery([EXT_AREA, 'links', recordId], () =>
    apiGet<RecordLinkItem[]>(`${BASE}/links`, { recordId })
  );

export const useCreateLinkMutation = () =>
  useExtMutation(
    (input: { relationTypeId: string; fromId: string; toId: string }) =>
      apiSend<null>('POST', `${BASE}/links`, input)
  );

export const useDeleteLinkMutation = () =>
  useExtMutation((id: string) =>
    apiSend<null>('DELETE', `${BASE}/links/${id}`)
  );

/* versions (24.05) */

export const useConfigVersionsQuery = (kind: ConfigKind, refId: string) =>
  useTenantQuery(
    [EXT_AREA, 'versions', kind, refId],
    () => apiGet<ConfigVersionItem[]>(`${BASE}/versions`, { kind, refId }),
    { isEnabled: Boolean(refId) }
  );

export const useRestoreVersionMutation = () =>
  useExtMutation((id: string) =>
    apiSend<ConfigVersionItem[]>('POST', `${BASE}/versions/${id}/restore`)
  );

/* approvals (24.07) */

export const useApprovalFlowsQuery = () =>
  useTenantQuery([EXT_AREA, 'flows'], () =>
    apiGet<ApprovalFlowInfo[]>(`${BASE}/approval-flows`)
  );

export const useSaveApprovalFlowMutation = () =>
  useExtMutation((input: { id?: string; body: SaveApprovalFlowInput }) =>
    input.id
      ? apiSend<ApprovalFlowInfo>(
          'PUT',
          `${BASE}/approval-flows/${input.id}`,
          input.body
        )
      : apiSend<ApprovalFlowInfo>('POST', `${BASE}/approval-flows`, input.body)
  );

export const useApprovalsQuery = (filter: {
  scope: ApprovalScope;
  status?: ApprovalStatus;
  page: number;
}) =>
  useTenantQuery([EXT_AREA, 'approvals', filter], () =>
    apiPage<ApprovalRequestItem>(`${BASE}/approvals`, {
      scope: filter.scope,
      status: filter.status,
      page: filter.page,
      limit: PAGE_LIMIT,
    })
  );

export const useCreateApprovalMutation = () =>
  useExtMutation((input: CreateApprovalInput) =>
    apiSend<ApprovalRequestItem>('POST', `${BASE}/approvals`, input)
  );

export const useDecideApprovalMutation = () =>
  useExtMutation(
    (input: { id: string; decision: 'approve' | 'reject'; note?: string }) =>
      apiSend<ApprovalRequestItem>(
        'POST',
        `${BASE}/approvals/${input.id}/decide`,
        { decision: input.decision, note: input.note }
      )
  );

export const useCancelApprovalMutation = () =>
  useExtMutation((id: string) =>
    apiSend<ApprovalRequestItem>('POST', `${BASE}/approvals/${id}/cancel`)
  );

/* shared resources (24.10) */

export const useResourcesQuery = () =>
  useTenantQuery([EXT_AREA, 'resources'], () =>
    apiGet<SharedResourceItem[]>(`${BASE}/resources`)
  );

export const useSaveResourceMutation = () =>
  useExtMutation(
    (input: { id?: string; body: Omit<SharedResourceItem, 'id'> }) =>
      input.id
        ? apiSend<SharedResourceItem>(
            'PUT',
            `${BASE}/resources/${input.id}`,
            input.body
          )
        : apiSend<SharedResourceItem>('POST', `${BASE}/resources`, input.body)
  );

export const useBookingsQuery = (window: { from: string; to: string }) =>
  useTenantQuery([EXT_AREA, 'bookings', window], () =>
    apiGet<BookingItem[]>(`${BASE}/bookings`, window)
  );

export const useCreateResourceBookingMutation = () =>
  useExtMutation((input: CreateResourceBookingInput) =>
    apiSend<BookingItem>('POST', `${BASE}/bookings`, input)
  );

export const useCancelResourceBookingMutation = () =>
  useExtMutation((id: string) =>
    apiSend<BookingItem>('POST', `${BASE}/bookings/${id}/cancel`)
  );

/* portal pages and packages (24.11, 24.04, 24.09) */

export const usePortalPagesAdminQuery = () =>
  useTenantQuery([EXT_AREA, 'portal-pages'], () =>
    apiGet<PortalPageInfo[]>(`${BASE}/portal-pages`)
  );

export const useSavePortalPageMutation = () =>
  useExtMutation((input: { id?: string; body: SavePortalPageInput }) =>
    input.id
      ? apiSend<PortalPageInfo>(
          'PUT',
          `${BASE}/portal-pages/${input.id}`,
          input.body
        )
      : apiSend<PortalPageInfo>('POST', `${BASE}/portal-pages`, input.body)
  );

export const usePackagesQuery = () =>
  useTenantQuery([EXT_AREA, 'packages'], () =>
    apiGet<PackageInfo[]>(`${BASE}/packages`)
  );

export const useInstallPackageMutation = () =>
  useExtMutation((key: string) =>
    apiSend<PackageInfo>('POST', `${BASE}/packages/${key}/install`)
  );

/* the customer's side; its cache keys start with "portal" */

export const usePortalPageListQuery = (isEnabled: boolean) =>
  useQuery({
    queryKey: ['portal', 'pages'],
    queryFn: () => apiGet<{ key: string; title: string }[]>('/portal/pages'),
    retry: false,
    enabled: isEnabled,
  });

export const usePortalPageViewQuery = (key: string) =>
  useQuery({
    queryKey: ['portal', 'page', key],
    queryFn: () => apiGet<PortalPageView>(`/portal/pages/${key}`),
    retry: false,
  });

export const usePortalRequestMutation = (key: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      blockIndex: number;
      title: string;
      data: Record<string, RecordValue>;
    }) =>
      apiSend<ObjectRecordItem>('POST', `/portal/pages/${key}/requests`, input),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: ['portal', 'page', key] }),
  });
};
