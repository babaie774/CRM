'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { SETTINGS_TEXT as TEXT } from '../constants/calls-text';
import { useCallSettings } from '../hooks/useCallSettings';

import { CallSettingsForm } from './CallSettingsForm';

const eventsUrl = (token: string) =>
  `${window.location.origin}/api/public/telephony/${token}/events`;

export function CallSettingsPage() {
  const page = useCallSettings();
  const [isConfirming, setIsConfirming] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.settings ? (
        <>
          <Panel title={TEXT.EVENTS}>
            <p className="mb-2 text-sm text-muted">{TEXT.EVENTS_HINT}</p>
            <div className="flex flex-wrap items-center gap-3">
              <code
                dir="ltr"
                className="rounded-md border border-line bg-page px-3 py-2 text-xs break-all"
              >
                {eventsUrl(page.settings.webhookToken)}
              </code>
              <Button variant="secondary" onClick={() => setIsConfirming(true)}>
                {TEXT.ROTATE}
              </Button>
            </div>
          </Panel>
          <CallSettingsForm
            key={page.settings.webhookToken}
            initial={page.settings}
            users={page.users}
            isSaving={page.isSaving}
            isSaved={page.isSaved}
            error={page.saveError}
            onSubmit={page.save}
          />
        </>
      ) : null}
      <ConfirmModal
        title={TEXT.CONFIRM_TITLE}
        message={TEXT.ROTATE_CONFIRM}
        confirmLabel={TEXT.ROTATE}
        isOpen={isConfirming}
        isBusy={page.isRotating}
        onConfirm={() => page.rotate(() => setIsConfirming(false))}
        onClose={() => setIsConfirming(false)}
      />
    </div>
  );
}
