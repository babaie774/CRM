'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { CopyField } from '@/shared/components/base/CopyField';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { INBOX_TEXT as TEXT, KIND_LABELS } from '../constants/inbox-text';
import type { InboxChannelInfo } from '../hooks/types';
import { useInboxSettings } from '../hooks/useInboxSettings';

import { ChannelEditor } from './ChannelEditor';
import { Hint } from './inbox-ui';

/** Channels of the inbox: website chat and messenger bots (06, 06.17). */
export function InboxSettingsPage() {
  const page = useInboxSettings();
  const [editing, setEditing] = useState<InboxChannelInfo | 'new' | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.SETTINGS_TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>
              {TEXT.NEW_CHANNEL}
            </Button>
          ) : null
        }
      />
      <Hint>{TEXT.SETTINGS_HINT}</Hint>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && !page.hasError && page.channels.length === 0 ? (
        <EmptyState text={TEXT.NO_CHANNELS} />
      ) : null}
      {editing ? (
        <ChannelEditor
          key={editing === 'new' ? 'new' : editing.id}
          channel={editing === 'new' ? null : editing}
          users={page.users}
          save={page.save}
          onDone={() => setEditing(null)}
        />
      ) : null}
      <div className="flex flex-col gap-3">
        {page.channels.map(channel => (
          <section
            key={channel.id}
            aria-label={channel.name}
            className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold">{channel.name}</h2>
              <Chip label={KIND_LABELS[channel.kind]} />
              <Chip
                label={channel.isActive ? TEXT.ACTIVE : TEXT.PAUSED}
                tone={channel.isActive ? 'good' : 'neutral'}
              />
              {page.canEdit ? (
                <Button
                  variant="secondary"
                  className="ms-auto"
                  onClick={() => setEditing(channel)}
                >
                  {TEXT.EDIT_CHANNEL}
                </Button>
              ) : null}
            </div>
            {channel.missingSecrets.length > 0 ? (
              <p className="text-sm text-warn">{TEXT.MISSING_WARNING}</p>
            ) : null}
            <ChannelAddresses channel={channel} origin={page.origin} />
          </section>
        ))}
      </div>
    </div>
  );
}

function ChannelAddresses({
  channel,
  origin,
}: {
  channel: InboxChannelInfo;
  origin: string;
}) {
  if (channel.kind === 'website') {
    const chatUrl = `${origin}/chat/${channel.token}`;
    const embed = `<iframe src="${chatUrl}" title="${channel.name}" style="width:360px;height:520px;border:0"></iframe>`;
    return (
      <>
        <CopyField label={TEXT.CHAT_LINK} value={chatUrl} />
        <CopyField label={TEXT.EMBED} value={embed} />
      </>
    );
  }
  return (
    <CopyField
      label={TEXT.WEBHOOK}
      value={`${origin}/api/public/inbox/${channel.token}/webhook`}
    />
  );
}
