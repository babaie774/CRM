import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { RoleType } from '../auth/auth.api';
import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type CustomFieldEntity =
  'contact' | 'deal' | 'ticket' | 'invoice' | 'order';

export type CustomFieldType =
  | 'text'
  | 'long_text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'boolean'
  | 'select'
  | 'multi_select'
  | 'contact_ref'
  | 'product_ref'
  | 'computed';

export type CustomFieldScalar = string | number | boolean | string[] | null;

export interface CustomFieldCondition {
  fieldKey: string;
  equals: string;
}

export interface CustomField {
  id: string;
  entityType: CustomFieldEntity;
  key: string;
  label: string;
  type: CustomFieldType;
  options: string[];
  isRequired: boolean;
  /** Deal fields: must be filled before a deal enters these stages (11.08). */
  requiredStageIds: string[];
  isPortalVisible: boolean;
  section: string | null;
  sortOrder: number;
  helpText: string | null;
  visibleRoles: RoleType[];
  condition: CustomFieldCondition | null;
  formula: string | null;
  isArchived: boolean;
}

export interface CustomFieldValues {
  fields: CustomField[];
  values: Record<string, CustomFieldScalar>;
}

export interface SaveCustomFieldInput {
  label: string;
  options?: string[];
  isRequired?: boolean;
  requiredStageIds?: string[];
  isPortalVisible?: boolean;
  section?: string;
  helpText?: string;
  visibleRoles?: RoleType[];
  condition?: CustomFieldCondition | null;
  formula?: string;
}

export interface CreateCustomFieldInput extends SaveCustomFieldInput {
  entityType: CustomFieldEntity;
  key: string;
  type: CustomFieldType;
}

export const CUSTOM_FIELDS_AREA = 'custom-fields';

export const useCustomFieldsQuery = (entityType: CustomFieldEntity) =>
  useTenantQuery([CUSTOM_FIELDS_AREA, 'defs', entityType], () =>
    apiGet<CustomField[]>('/custom-fields', {
      entityType,
      shouldIncludeArchived: true,
    })
  );

export const useCustomFieldValuesQuery = (
  entityType: CustomFieldEntity,
  entityId: string
) =>
  useTenantQuery([CUSTOM_FIELDS_AREA, 'values', entityType, entityId], () =>
    apiGet<CustomFieldValues>(`/custom-field-values/${entityType}/${entityId}`)
  );

export const useSaveCustomFieldMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (
      input:
        | { id: string; changes: SaveCustomFieldInput }
        | { id?: undefined; changes: CreateCustomFieldInput }
    ) =>
      input.id
        ? apiSend<CustomField>(
            'PUT',
            `/custom-fields/${input.id}`,
            input.changes
          )
        : apiSend<CustomField>('POST', '/custom-fields', input.changes),
    onSuccess: () => invalidateAreas(client, [CUSTOM_FIELDS_AREA]),
  });
};

export const useArchiveCustomFieldMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; isArchived: boolean }) =>
      apiSend<CustomField>(
        'POST',
        `/custom-fields/${input.id}/${input.isArchived ? 'archive' : 'restore'}`
      ),
    onSuccess: () => invalidateAreas(client, [CUSTOM_FIELDS_AREA]),
  });
};

export const useMoveCustomFieldsMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      entityType: CustomFieldEntity;
      items: { id: string; sortOrder: number; section: string | null }[];
    }) => apiSend<CustomField[]>('PUT', '/custom-fields/layout', input),
    onSuccess: () => invalidateAreas(client, [CUSTOM_FIELDS_AREA]),
  });
};

export const useSaveCustomFieldValuesMutation = (
  entityType: CustomFieldEntity,
  entityId: string
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: Record<string, CustomFieldScalar>) =>
      apiSend<CustomFieldValues>(
        'PUT',
        `/custom-field-values/${entityType}/${entityId}`,
        { values }
      ),
    onSuccess: () => invalidateAreas(client, [CUSTOM_FIELDS_AREA]),
  });
};
