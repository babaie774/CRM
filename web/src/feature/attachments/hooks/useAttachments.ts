'use client';

import {
  ATTACHMENT_MAX_BYTES,
  attachmentDownloadUrl,
  useAttachmentsQuery,
  useDeleteAttachmentMutation,
  usePublishAttachmentMutation,
  useUploadAttachmentMutation,
  type AttachmentVisibility,
} from '@/api';

export function useAttachments(relatedType: string, relatedId: string) {
  const record = { relatedType, relatedId };
  const list = useAttachmentsQuery(record);
  const upload = useUploadAttachmentMutation(record);
  const remove = useDeleteAttachmentMutation();
  const publish = usePublishAttachmentMutation();

  return {
    items: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    isTooBig: (file: File) => file.size > ATTACHMENT_MAX_BYTES,
    downloadUrl: attachmentDownloadUrl,
    isUploading: upload.isPending,
    uploadError: upload.error?.message,
    upload: (
      input: { file: File; visibility: AttachmentVisibility },
      onDone: () => void
    ) => upload.mutate(input, { onSuccess: onDone }),
    canPublish: relatedType === 'contact',
    publishingId: publish.isPending ? (publish.variables?.id ?? null) : null,
    publishError: publish.error?.message,
    setPublished: (id: string, isPortalVisible: boolean) =>
      publish.mutate({ id, isPortalVisible }),
    isDeleting: remove.isPending,
    deleteError: remove.error?.message,
    remove: (id: string, onDone: () => void) =>
      remove.mutate(id, { onSuccess: onDone }),
  };
}
