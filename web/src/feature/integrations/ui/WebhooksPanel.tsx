'use client';

import { useState } from 'react';

import type { Webhook } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { INTEGRATIONS_TEXT } from '../constants/integrations-text';
import { useWebhooks } from '../hooks/useWebhooks';

import { SecretNote } from './SecretNote';
import { WebhookDeliveries } from './WebhookDeliveries';
import { WebhookForm } from './WebhookForm';

export function WebhooksPanel() {
  const hooks = useWebhooks();
  const [editing, setEditing] = useState<Webhook | 'new' | null>(null);
  const [watching, setWatching] = useState<Webhook | null>(null);
  const [toDelete, setToDelete] = useState<Webhook | null>(null);
  const current = editing === 'new' ? undefined : (editing ?? undefined);

  return (
    <Panel title={INTEGRATIONS_TEXT.WEBHOOKS}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <p className="max-w-xl text-sm text-muted">
          {INTEGRATIONS_TEXT.WEBHOOKS_HINT}
        </p>
        <Button onClick={() => setEditing('new')}>
          {INTEGRATIONS_TEXT.NEW_WEBHOOK}
        </Button>
      </div>
      {hooks.secret ? (
        <SecretNote
          text={INTEGRATIONS_TEXT.SECRET}
          value={hooks.secret}
          onDone={hooks.clearSecret}
        />
      ) : null}
      {hooks.actionError ? <ErrorNote text={hooks.actionError} /> : null}
      {hooks.isLoading ? <LoadingRows /> : null}
      {hooks.hasError ? (
        <ErrorNote text={INTEGRATIONS_TEXT.LOAD_ERROR} />
      ) : null}
      {!hooks.isLoading && hooks.webhooks.length === 0 ? (
        <EmptyState text={INTEGRATIONS_TEXT.NO_WEBHOOKS} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {hooks.webhooks.map(webhook => (
          <li key={webhook.id} className="flex flex-col gap-2 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold" dir="ltr">
                  {webhook.url}
                </p>
                <p className="text-xs text-muted">
                  {webhook.description ? `${webhook.description} · ` : ''}
                  <span dir="ltr">{webhook.events.join(', ')}</span> ·{' '}
                  {INTEGRATIONS_TEXT.SECRET_HINT(webhook.secretHint)}
                </p>
              </div>
              <Chip
                label={
                  webhook.isActive
                    ? INTEGRATIONS_TEXT.IS_ACTIVE
                    : INTEGRATIONS_TEXT.INACTIVE
                }
                tone={webhook.isActive ? 'good' : 'neutral'}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setWatching(webhook)}>
                {INTEGRATIONS_TEXT.DELIVERIES}
              </Button>
              <Button
                variant="secondary"
                isBusy={hooks.isActing}
                onClick={() => hooks.act(webhook.id, 'test')}
              >
                {INTEGRATIONS_TEXT.TEST}
              </Button>
              <Button variant="secondary" onClick={() => setEditing(webhook)}>
                {INTEGRATIONS_TEXT.EDIT}
              </Button>
              <Button
                variant="ghost"
                isBusy={hooks.isActing}
                onClick={() => hooks.act(webhook.id, 'rotate-secret')}
              >
                {INTEGRATIONS_TEXT.ROTATE}
              </Button>
              <Button variant="ghost" onClick={() => setToDelete(webhook)}>
                {INTEGRATIONS_TEXT.DELETE}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Modal
        title={
          current
            ? INTEGRATIONS_TEXT.EDIT_WEBHOOK
            : INTEGRATIONS_TEXT.NEW_WEBHOOK
        }
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <WebhookForm
          webhook={current}
          events={hooks.events}
          onSaved={secret => {
            setEditing(null);
            if (secret) hooks.showSecret(secret);
          }}
        />
      </Modal>
      <ConfirmModal
        title={INTEGRATIONS_TEXT.DELETE}
        message={INTEGRATIONS_TEXT.DELETE_MESSAGE(toDelete?.url ?? '')}
        confirmLabel={INTEGRATIONS_TEXT.DELETE}
        isOpen={toDelete !== null}
        isBusy={hooks.isActing}
        error={hooks.actionError}
        onConfirm={() => {
          if (toDelete) hooks.act(toDelete.id, 'delete');
          setToDelete(null);
        }}
        onClose={() => setToDelete(null)}
      />
      <Modal
        title={INTEGRATIONS_TEXT.DELIVERIES_OF(watching?.url ?? '')}
        isOpen={watching !== null}
        onClose={() => setWatching(null)}
      >
        {watching ? (
          <WebhookDeliveries
            webhookId={watching.id}
            isBusy={hooks.isActing}
            onRedeliver={id => hooks.act(id, 'redeliver')}
          />
        ) : null}
      </Modal>
    </Panel>
  );
}
