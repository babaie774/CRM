import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend, apiUpload, apiUrl } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type AttachmentVisibility = 'team' | 'managers' | 'private';

export interface Attachment {
  id: string;
  relatedType: string;
  relatedId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  visibility: AttachmentVisibility;
  isPortalVisible: boolean;
  uploadedByUserId: string;
  uploadedByName: string | null;
  createdAt: string;
}

export interface AttachmentRecord {
  relatedType: string;
  relatedId: string;
}

export const ATTACHMENTS_AREA = 'attachments';
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;

export const useAttachmentsQuery = (record: AttachmentRecord) =>
  useTenantQuery([ATTACHMENTS_AREA, record], () =>
    apiGet<Attachment[]>('/attachments', { ...record })
  );

export const useUploadAttachmentMutation = (record: AttachmentRecord) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { file: File; visibility: AttachmentVisibility }) =>
      apiUpload<Attachment>('/attachments', input.file, {
        ...record,
        visibility: input.visibility,
      }),
    onSuccess: () => invalidateAreas(client, [ATTACHMENTS_AREA]),
  });
};

export const useDeleteAttachmentMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/attachments/${id}`),
    onSuccess: () => invalidateAreas(client, [ATTACHMENTS_AREA]),
  });
};

/** Contact files only: the customer sees a published file in the portal. */
export const usePublishAttachmentMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; isPortalVisible: boolean }) =>
      apiSend<Attachment>('PATCH', `/attachments/${input.id}/portal`, {
        isPortalVisible: input.isPortalVisible,
      }),
    onSuccess: () => invalidateAreas(client, [ATTACHMENTS_AREA]),
  });
};

export const attachmentDownloadUrl = (id: string): string =>
  apiUrl(`/attachments/${id}/download`);
