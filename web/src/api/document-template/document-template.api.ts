import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type DocTemplateKind = 'invoice' | 'contract' | 'contact';

export interface DocTemplate {
  id: string;
  name: string;
  kind: DocTemplateKind;
  body: string;
  logoData: string | null;
  isDefault: boolean;
  updatedAt: string;
}

export interface SaveDocTemplateInput {
  name: string;
  kind: DocTemplateKind;
  body: string;
  logoData: string | null;
  isDefault: boolean;
}

export interface DocField {
  key: string;
  label: string;
}

export interface DocItemRow {
  description: string;
  quantity: string;
  unitPrice: string;
  discount: string;
  tax: string;
  total: string;
}

export type DocSection =
  { type: 'text'; text: string } | { type: 'items'; rows: DocItemRow[] };

export interface RenderedDoc {
  name: string;
  logoData: string | null;
  sections: DocSection[];
  columns: DocItemRow;
}

const AREA = 'document-templates';

export const useDocTemplatesQuery = (kind?: DocTemplateKind) =>
  useTenantQuery([AREA, 'list', kind ?? 'all'], () =>
    apiGet<DocTemplate[]>(
      kind ? `/document-templates?kind=${kind}` : '/document-templates'
    )
  );

export const useDocFieldsQuery = (kind: DocTemplateKind) =>
  useTenantQuery([AREA, 'fields', kind], () =>
    apiGet<DocField[]>(`/document-templates/fields?kind=${kind}`)
  );

export const useSaveDocTemplateMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id?: string; body: SaveDocTemplateInput }) =>
      input.id
        ? apiSend<DocTemplate>(
            'PUT',
            `/document-templates/${input.id}`,
            input.body
          )
        : apiSend<DocTemplate>('POST', '/document-templates', input.body),
    onSuccess: () => invalidateAreas(client, [AREA]),
  });
};

export const useRemoveDocTemplateMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<null>('DELETE', `/document-templates/${id}`),
    onSuccess: () => invalidateAreas(client, [AREA]),
  });
};

/** Filling is a POST, but it only reads, so it is cached like a query. */
export const useRenderedDocQuery = (templateId: string, recordId: string) =>
  useTenantQuery(
    [AREA, 'render', templateId, recordId],
    () =>
      apiSend<RenderedDoc>('POST', `/document-templates/${templateId}/render`, {
        recordId,
      }),
    { isEnabled: Boolean(templateId && recordId) }
  );
