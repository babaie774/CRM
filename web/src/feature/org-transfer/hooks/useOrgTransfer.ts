'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import {
  orgExportDownloadUrl,
  useApplyOrgImportMutation,
  useCreateOrgExportMutation,
  usePreviewOrgImportMutation,
  useUploadOrgImportMutation,
  type ImportPreview,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

const LOGIN_PATH = '/login';

interface PendingImport {
  id: string;
  passphrase: string;
  preview: ImportPreview;
}

/** Full export and re-import of one business by its owner (16.08, 16.14). */
export function useOrgTransfer() {
  const session = useSession();
  const router = useRouter();
  const exporter = useCreateOrgExportMutation();
  const uploader = useUploadOrgImportMutation();
  const previewer = usePreviewOrgImportMutation();
  const applier = useApplyOrgImportMutation();
  const [pending, setPending] = useState<PendingImport | null>(null);
  const [isDone, setIsDone] = useState(false);

  const loadPreview = async (file: File, passphrase: string) => {
    setPending(null);
    const uploaded = await uploader.mutateAsync(file);
    const preview = await previewer.mutateAsync({
      id: uploaded.id,
      passphrase,
    });
    setPending({ id: uploaded.id, passphrase, preview });
  };

  return {
    isOwner: session.isOwner,
    export: {
      ...mutationState(exporter),
      result: exporter.data ?? null,
      downloadUrl: exporter.data
        ? orgExportDownloadUrl(exporter.data.id)
        : null,
    },
    preview: {
      isBusy: uploader.isPending || previewer.isPending,
      error: uploader.error?.message ?? previewer.error?.message,
      run: (file: File, passphrase: string) => {
        loadPreview(file, passphrase).catch(() => undefined);
      },
    },
    pending,
    cancel: () => setPending(null),
    apply: {
      isBusy: applier.isPending,
      error: applier.error?.message,
      run: (password: string, confirmSlug: string) => {
        if (!pending) return;
        applier.mutate(
          {
            id: pending.id,
            passphrase: pending.passphrase,
            password,
            confirmSlug,
          },
          {
            onSuccess: () => {
              setPending(null);
              setIsDone(true);
            },
          }
        );
      },
    },
    isDone,
    signInAgain: () => router.replace(LOGIN_PATH),
  };
}

export type OrgTransferState = ReturnType<typeof useOrgTransfer>;
