'use client';

import { useState } from 'react';

import {
  useAccessOptionsQuery,
  useCustomRolesQuery,
  useDeleteCustomRoleMutation,
  useSaveCustomRoleMutation,
  type CustomRoleInput,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

/** The role being edited: an existing id, or null for a new one. */
export interface RoleDraft {
  id: string | null;
  input: CustomRoleInput;
}

const EMPTY_ROLE: CustomRoleInput = {
  name: '',
  description: '',
  baseRole: 'AGENT',
  sections: {},
  hiddenFields: {},
};

export function useRoles() {
  const options = useAccessOptionsQuery();
  const roles = useCustomRolesQuery();
  const save = useSaveCustomRoleMutation();
  const remove = useDeleteCustomRoleMutation();
  const [draft, setDraft] = useState<RoleDraft | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const open = (next: RoleDraft) => {
    save.reset();
    setIsSaved(false);
    setDraft(next);
  };

  return {
    options: options.data,
    roles: roles.data ?? [],
    isLoading: options.isPending || roles.isPending,
    hasError: options.isError || roles.isError,
    draft,
    isSaved,
    startNew: () => open({ id: null, input: { ...EMPTY_ROLE } }),
    startFromPreset: (key: string) => {
      const preset = options.data?.presets.find(item => item.key === key);
      if (!preset) return;
      open({
        id: null,
        input: {
          ...EMPTY_ROLE,
          name: preset.name,
          baseRole: preset.baseRole,
          sections: preset.sections,
        },
      });
    },
    startEdit: (id: string) => {
      const role = roles.data?.find(item => item.id === id);
      if (!role) return;
      open({
        id,
        input: {
          name: role.name,
          description: role.description ?? '',
          baseRole: role.baseRole,
          sections: role.sections,
          hiddenFields: role.hiddenFields,
        },
      });
    },
    change: (input: CustomRoleInput) =>
      setDraft(current => (current ? { ...current, input } : current)),
    close: () => setDraft(null),
    save: {
      ...mutationState(save),
      run: () => {
        if (!draft) return;
        save.mutate(
          {
            id: draft.id ?? undefined,
            body: {
              ...draft.input,
              description: draft.input.description || null,
            },
          },
          {
            onSuccess: () => {
              setDraft(null);
              setIsSaved(true);
            },
          }
        );
      },
    },
    remove: mutationState(remove),
  };
}

export type RolesState = ReturnType<typeof useRoles>;
