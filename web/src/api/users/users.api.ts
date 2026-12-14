import { apiGet } from '../http/request';
import { useTenantQuery } from '../shared/tenant-query';
import type { RoleType } from '../auth/auth.api';

export interface UserOption {
  id: string;
  fullName: string;
  role: RoleType;
  teamId: string | null;
}

export const USERS_AREA = 'users';

/** Active members of the tenant, for assignee and provider pickers. */
export const useUserOptionsQuery = () =>
  useTenantQuery([USERS_AREA, 'options'], () =>
    apiGet<UserOption[]>('/users/options')
  );
