'use client';

import { useState } from 'react';

import {
  useDeleteOrgUnitMutation,
  useOrgUnitsQuery,
  useSaveOrgUnitMutation,
  useSetUnitMembersMutation,
  type OrgUnitInput,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

const EMPTY_UNIT: OrgUnitInput = { name: '', kind: 'branch', parentId: null };

export function useBranches() {
  const units = useOrgUnitsQuery();
  const save = useSaveOrgUnitMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<OrgUnitInput>(EMPTY_UNIT);

  const reset = () => {
    setEditingId(null);
    setForm(EMPTY_UNIT);
  };

  return {
    units: units.data ?? [],
    users: useUserOptions(),
    isLoading: units.isPending,
    hasError: units.isError,
    editingId,
    form,
    setForm: (patch: Partial<OrgUnitInput>) =>
      setForm(current => ({ ...current, ...patch })),
    startEdit: (id: string) => {
      const unit = units.data?.find(item => item.id === id);
      if (!unit) return;
      save.reset();
      setEditingId(id);
      setForm({ name: unit.name, kind: unit.kind, parentId: unit.parentId });
    },
    cancel: reset,
    save: {
      ...mutationState(save),
      run: () =>
        save.mutate(
          {
            id: editingId ?? undefined,
            body: { ...form, parentId: form.parentId || null },
          },
          { onSuccess: reset }
        ),
    },
    remove: mutationState(useDeleteOrgUnitMutation()),
    setMembers: mutationState(useSetUnitMembersMutation()),
  };
}

export type BranchesState = ReturnType<typeof useBranches>;
