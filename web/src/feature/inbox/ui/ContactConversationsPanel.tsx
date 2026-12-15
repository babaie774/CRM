'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  INBOX_PATHS,
  INBOX_TEXT as TEXT,
  KIND_LABELS,
  STATUS_LABELS,
} from '../constants/inbox-text';
import { useContactConversations } from '../hooks/useInbox';

import { linkClass } from './inbox-ui';

/** The contact's chats from the website and messengers (25.25). */
export function ContactConversationsPanel({
  contactId,
}: {
  contactId: string;
}) {
  const list = useContactConversations(contactId);
  return (
    <Panel title={TEXT.CONTACT_PANEL}>
      {list.isLoading ? <LoadingRows /> : null}
      {list.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!list.isLoading && !list.hasError && list.items.length === 0 ? (
        <EmptyState text={TEXT.CONTACT_EMPTY} />
      ) : null}
      <ul className="flex flex-col gap-2">
        {list.items.map(item => (
          <li key={item.id} className="flex flex-col text-sm">
            <Link
              href={INBOX_PATHS.conversation(item.id)}
              className={linkClass}
            >
              {KIND_LABELS[item.channelKind]} · {STATUS_LABELS[item.status]}
            </Link>
            <span className="truncate text-muted">{item.lastPreview}</span>
            <span className="text-xs text-muted">
              {formatDateTime(item.lastMessageAt)}
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
