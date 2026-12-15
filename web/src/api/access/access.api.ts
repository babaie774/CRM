import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';
import type { RoleType } from '../auth/auth.api';
import { USERS_AREA } from '../users/users.api';

export type AccessSection =
  | 'contacts'
  | 'leads'
  | 'deals'
  | 'invoices'
  | 'orders'
  | 'tasks'
  | 'tickets'
  | 'activities'
  | 'appointments'
  | 'products'
  | 'calls'
  | 'campaigns'
  | 'reports';

export type AccessAction = 'view' | 'create' | 'edit' | 'delete' | 'export';
export type DataScope = 'own' | 'team' | 'branch' | 'org';

export interface SectionAccess {
  actions: AccessAction[];
  scope: DataScope;
}

export type SectionMatrix = Partial<Record<AccessSection, SectionAccess>>;
export type HiddenFields = Partial<Record<AccessSection, string[]>>;

export interface RolePreset {
  key: string;
  name: string;
  baseRole: RoleType;
  sections: SectionMatrix;
}

export interface AccessOptions {
  sections: AccessSection[];
  actions: AccessAction[];
  scopes: DataScope[];
  hideableFields: Partial<Record<AccessSection, string[]>>;
  presets: RolePreset[];
}

export interface CustomRole {
  id: string;
  name: string;
  description: string | null;
  baseRole: RoleType;
  sections: SectionMatrix;
  hiddenFields: HiddenFields;
  userCount: number;
}

export interface CustomRoleInput {
  name: string;
  description?: string | null;
  baseRole: RoleType;
  sections: SectionMatrix;
  hiddenFields?: HiddenFields;
}

export interface RoleAssignment {
  userId: string;
  roleId: string;
}

export type OrgUnitKind = 'branch' | 'unit';

export interface OrgUnit {
  id: string;
  name: string;
  kind: OrgUnitKind;
  parentId: string | null;
  memberIds: string[];
}

export interface OrgUnitInput {
  name: string;
  kind: OrgUnitKind;
  parentId?: string | null;
}

export const ACCESS_AREA = 'access';
export const ORG_UNITS_AREA = 'org-units';

export const useAccessOptionsQuery = () =>
  useTenantQuery([ACCESS_AREA, 'options'], () =>
    apiGet<AccessOptions>('/access/options')
  );

export const useCustomRolesQuery = () =>
  useTenantQuery([ACCESS_AREA, 'roles'], () =>
    apiGet<CustomRole[]>('/access/roles')
  );

export const useRoleAssignmentsQuery = () =>
  useTenantQuery([ACCESS_AREA, 'assignments'], () =>
    apiGet<RoleAssignment[]>('/access/assignments')
  );

export const useOrgUnitsQuery = (isEnabled = true) =>
  useTenantQuery([ORG_UNITS_AREA], () => apiGet<OrgUnit[]>('/org-units'), {
    isEnabled,
  });

const useAccessMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>,
  areas: string[] = [ACCESS_AREA]
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, areas),
  });
};

export const useSaveCustomRoleMutation = () =>
  useAccessMutation((input: { id?: string; body: CustomRoleInput }) =>
    input.id
      ? apiSend<CustomRole>('PUT', `/access/roles/${input.id}`, input.body)
      : apiSend<CustomRole>('POST', '/access/roles', input.body)
  );

export const useDeleteCustomRoleMutation = () =>
  useAccessMutation((id: string) =>
    apiSend<null>('DELETE', `/access/roles/${id}`)
  );

/** Null puts the user back on their built-in role. */
export const useAssignRoleMutation = () =>
  useAccessMutation(
    (input: { userId: string; roleId: string | null }) =>
      apiSend<RoleAssignment | null>(
        'PUT',
        `/access/users/${input.userId}/role`,
        { roleId: input.roleId }
      ),
    [ACCESS_AREA, USERS_AREA]
  );

export const useSaveOrgUnitMutation = () =>
  useAccessMutation(
    (input: { id?: string; body: OrgUnitInput }) =>
      input.id
        ? apiSend<OrgUnit>('PUT', `/org-units/${input.id}`, input.body)
        : apiSend<OrgUnit>('POST', '/org-units', input.body),
    [ORG_UNITS_AREA]
  );

export const useDeleteOrgUnitMutation = () =>
  useAccessMutation(
    (id: string) => apiSend<null>('DELETE', `/org-units/${id}`),
    [ORG_UNITS_AREA]
  );

export const useSetUnitMembersMutation = () =>
  useAccessMutation(
    (input: { id: string; userIds: string[] }) =>
      apiSend<OrgUnit>('PUT', `/org-units/${input.id}/members`, {
        userIds: input.userIds,
      }),
    [ORG_UNITS_AREA]
  );
