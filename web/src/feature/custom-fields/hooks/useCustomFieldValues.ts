'use client';

import {
  useCustomFieldValuesQuery,
  useSaveCustomFieldValuesMutation,
  type CustomFieldEntity,
  type CustomFieldScalar,
} from '@/api';

export function useCustomFieldValues(
  entityType: CustomFieldEntity,
  entityId: string
) {
  const query = useCustomFieldValuesQuery(entityType, entityId);
  const save = useSaveCustomFieldValuesMutation(entityType, entityId);
  return {
    fields: (query.data?.fields ?? []).filter(
      field => !field.isArchived || query.data?.values[field.key] != null
    ),
    values: query.data?.values ?? {},
    isLoading: query.isPending,
    hasError: query.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    save: (values: Record<string, CustomFieldScalar>, onDone: () => void) =>
      save.mutate(values, { onSuccess: onDone }),
  };
}
