import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';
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

export interface TenantUser {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  role: RoleType;
  teamId: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface CreateUserInput {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
  role: RoleType;
  teamId?: string;
}

export interface UpdateUserInput {
  fullName?: string;
  role?: RoleType;
  teamId?: string | null;
  isActive?: boolean;
}

export interface Team {
  id: string;
  name: string;
  leaderUserId: string | null;
  createdAt: string;
}

const TEAMS_AREA = 'teams';
const USERS_PAGE_LIMIT = 50;

export const useUsersPageQuery = (page: number, search: string) =>
  useTenantQuery([USERS_AREA, 'page', page, search], () =>
    apiPage<TenantUser>('/users', {
      page,
      limit: USERS_PAGE_LIMIT,
      ...(search ? { search } : {}),
    })
  );

export const useTeamsQuery = () =>
  useTenantQuery([TEAMS_AREA], () => apiGet<Team[]>('/teams'));

const useUsersMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [USERS_AREA, TEAMS_AREA]),
  });
};

export const useCreateUserMutation = () =>
  useUsersMutation((body: CreateUserInput) =>
    apiSend<TenantUser>('POST', '/users', body)
  );

export const useUpdateUserMutation = () =>
  useUsersMutation((input: { id: string; body: UpdateUserInput }) =>
    apiSend<TenantUser>('PATCH', `/users/${input.id}`, input.body)
  );

export const useResetUserPasswordMutation = () =>
  useUsersMutation((input: { id: string; password: string }) =>
    apiSend<null>('POST', `/users/${input.id}/password`, {
      password: input.password,
    })
  );

export const useSaveTeamMutation = () =>
  useUsersMutation(
    (input: { id?: string; name: string; leaderUserId?: string | null }) =>
      input.id
        ? apiSend<Team>('PUT', `/teams/${input.id}`, {
            name: input.name,
            leaderUserId: input.leaderUserId ?? null,
          })
        : apiSend<Team>('POST', '/teams', {
            name: input.name,
            leaderUserId: input.leaderUserId ?? null,
          })
  );

export const useDeleteTeamMutation = () =>
  useUsersMutation((id: string) => apiSend<null>('DELETE', `/teams/${id}`));
