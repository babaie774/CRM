'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { EXT_TEXT as TEXT } from '../constants/ext-text';
import type { ConfigKind } from '../hooks/types';
import { useVersions } from '../hooks/useTypeSettings';

/** Saved versions of one setting, with restore for the owner (24.05). */
export function VersionsPanel({
  kind,
  refId,
}: {
  kind: ConfigKind;
  refId: string;
}) {
  const page = useVersions(kind, refId);
  const [restoring, setRestoring] = useState<string | null>(null);
  return (
    <Panel title={TEXT.VERSIONS}>
      {page.isLoading ? <LoadingRows /> : null}
      {!page.isLoading && page.versions.length === 0 ? (
        <EmptyState text={TEXT.NO_VERSIONS} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {page.versions.map(version => (
          <li
            key={version.id}
            className="flex flex-wrap items-center justify-between gap-2 py-2"
          >
            <span>
              <span className="font-bold">{TEXT.VERSION(version.version)}</span>
              <span className="text-muted">
                {' '}
                · {formatDateTime(version.createdAt)}
                {version.note ? ` · ${version.note}` : ''}
              </span>
            </span>
            {page.canRestore ? (
              <Button variant="ghost" onClick={() => setRestoring(version.id)}>
                {TEXT.RESTORE}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
      <ConfirmModal
        title={TEXT.RESTORE_TITLE}
        message={TEXT.RESTORE_MESSAGE}
        confirmLabel={TEXT.RESTORE}
        isOpen={restoring !== null}
        isBusy={page.restore.isBusy}
        error={page.restore.error}
        onConfirm={() =>
          restoring && page.restore.run(restoring, () => setRestoring(null))
        }
        onClose={() => setRestoring(null)}
      />
    </Panel>
  );
}
