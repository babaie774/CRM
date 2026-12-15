'use client';

import { Button } from '@/shared/components/base/Button';
import { PageHeader } from '@/shared/components/base/PageHeader';

import { TRANSFER_TEXT as TEXT } from '../constants/org-transfer-text';
import { useOrgTransfer } from '../hooks/useOrgTransfer';

import { ExportPanel } from './ExportPanel';
import { ImportPanel } from './ImportPanel';
import { PreviewPanel } from './PreviewPanel';

/** Full export and re-import of the business's data (16.08, 16.14). */
export function TransferPage() {
  const page = useOrgTransfer();
  if (!page.isOwner) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={TEXT.TITLE} />
        <p className="text-sm text-muted">{TEXT.OWNER_ONLY}</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      {page.isDone ? (
        <div role="status" className="flex flex-col items-start gap-3">
          <p className="text-sm font-bold">{TEXT.DONE}</p>
          <Button onClick={page.signInAgain}>{TEXT.SIGN_IN_AGAIN}</Button>
        </div>
      ) : (
        <>
          <ExportPanel state={page.export} />
          <ImportPanel state={page.preview} />
          {page.pending ? (
            <PreviewPanel
              preview={page.pending.preview}
              apply={page.apply}
              onCancel={page.cancel}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
