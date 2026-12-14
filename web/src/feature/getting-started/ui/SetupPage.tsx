'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { REMOVED_TEXT, START_TEXT as TEXT } from '../constants/start-text';
import { useSetupPage } from '../hooks/useSetupPage';

import { IndustryCard } from './IndustryCard';

/** Ready-made setups per business with sample data (11.10, 11.13). */
export function SetupPage() {
  const page = useSetupPage();
  const [isConfirming, setIsConfirming] = useState(false);
  if (!page.isManager) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={TEXT.SETUP_TITLE} />
        <p className="text-sm text-muted">{TEXT.MANAGERS_ONLY}</p>
      </div>
    );
  }
  const body = () => {
    if (page.isLoading) return <LoadingRows />;
    if (page.error) return <ErrorNote text={page.error} />;
    return (
      <div className="grid gap-4 lg:grid-cols-3">
        {page.items.map(item => (
          <IndustryCard key={item.industry} item={item} install={page.install} />
        ))}
      </div>
    );
  };
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.SETUP_TITLE}
        actions={
          <Link
            href="/settings/import"
            className="inline-flex min-h-9 items-center rounded-md border border-line bg-surface px-4 text-sm font-bold hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
          >
            {TEXT.IMPORT_LINK}
          </Link>
        }
      />
      <p className="text-sm text-muted">{TEXT.SETUP_HINT}</p>
      {page.install.error ? <ErrorNote text={page.install.error} /> : null}
      {body()}
      <Panel title={TEXT.SAMPLES}>
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted">{TEXT.SAMPLES_HINT}</p>
          {page.remove.removed !== undefined ? (
            <p role="status" className="text-sm">
              {REMOVED_TEXT(formatNumber(page.remove.removed))}
            </p>
          ) : null}
          {page.hasSamples ? (
            <Button variant="danger" onClick={() => setIsConfirming(true)}>
              {TEXT.REMOVE_SAMPLES}
            </Button>
          ) : (
            <p className="text-sm">{TEXT.NO_SAMPLES}</p>
          )}
        </div>
      </Panel>
      <ConfirmModal
        title={TEXT.REMOVE_CONFIRM_TITLE}
        message={TEXT.REMOVE_CONFIRM}
        confirmLabel={TEXT.REMOVE}
        isOpen={isConfirming}
        isBusy={page.remove.isBusy}
        error={page.remove.error}
        onConfirm={() =>
          page.remove.run(undefined, () => setIsConfirming(false))
        }
        onClose={() => setIsConfirming(false)}
      />
    </div>
  );
}
