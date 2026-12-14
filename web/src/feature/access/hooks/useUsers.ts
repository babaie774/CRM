'use client';

import { useState } from 'react';

import {
  useAssignRoleMutation,
  useCreateUserMutation,
  useCustomRolesQuery,
  useDeleteTeamMutation,
  useResetUserPasswordMutation,
  useRoleAssignmentsQuery,
  useSaveTeamMutation,
  useTeamsQuery,
  useUpdateUserMutation,
  useUsersPageQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useUsers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const users = useUsersPageQuery(page, search.trim());
  const teams = useTeamsQuery();
  const roles = useCustomRolesQuery();
  const assignments = useRoleAssignmentsQuery();
  const roleOf = new Map(
    (assignments.data ?? []).map(item => [item.userId, item.roleId])
  );

  return {
    page,
    setPage,
    search,
    setSearch: (value: string) => {
      setSearch(value);
      setPage(1);
    },
    result: users.data,
    teams: teams.data ?? [],
    customRoles: roles.data ?? [],
    customRoleOf: (userId: string) => roleOf.get(userId) ?? '',
    isLoading: users.isPending,
    hasError: users.isError,
    create: mutationState(useCreateUserMutation()),
    update: mutationState(useUpdateUserMutation()),
    assign: mutationState(useAssignRoleMutation()),
    resetPassword: mutationState(useResetUserPasswordMutation()),
    saveTeam: mutationState(useSaveTeamMutation()),
    deleteTeam: mutationState(useDeleteTeamMutation()),
  };
}

export type UsersState = ReturnType<typeof useUsers>;
