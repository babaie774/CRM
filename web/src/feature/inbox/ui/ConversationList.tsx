'use client';

import { Chip } from '@/shared/components/base/Chip';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  INBOX_TEXT as TEXT,
  KIND_LABELS,
  STATUS_LABELS,
} from '../constants/inbox-text';
import type { ConversationItem } from '../hooks/types';

const STATUS_TONES = { bot: 'info', open: 'good', closed: 'neutral' } as const;

export const visitorLabel = (item: ConversationItem): string =>
  item.contactName ??
  item.visitorName ??
  item.visitorPhone ??
  TEXT.UNKNOWN_VISITOR;

/** One row per conversation; the newest message first. */
export function ConversationList({
  items,
  openId,
  onOpen,
}: {
  items: ConversationItem[];
  openId: string;
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
      {items.map(item => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onOpen(item.id)}
            aria-current={item.id === openId ? 'true' : undefined}
            className={`flex w-full flex-col gap-1 px-3 py-2 text-start focus-visible:outline-2 focus-visible:outline-accent ${
              item.id === openId ? 'bg-page' : 'hover:bg-page'
            }`}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="truncate font-bold">{visitorLabel(item)}</span>
              <span className="shrink-0 text-xs text-muted">
                {formatDateTime(item.lastMessageAt)}
              </span>
            </span>
            <span className="truncate text-sm text-muted">
              {item.lastPreview}
            </span>
            <span className="flex flex-wrap items-center gap-1">
              <Chip label={KIND_LABELS[item.channelKind]} />
              <Chip
                label={STATUS_LABELS[item.status]}
                tone={STATUS_TONES[item.status]}
              />
              <span className="text-xs text-muted">
                {item.ownerName ?? TEXT.NO_OWNER}
              </span>
              {item.unreadCount > 0 ? (
                <span className="ms-auto rounded-full bg-accent px-2 text-xs font-bold text-ink">
                  {formatNumber(item.unreadCount)}
                  <span className="sr-only"> {TEXT.UNREAD}</span>
                </span>
              ) : null}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
