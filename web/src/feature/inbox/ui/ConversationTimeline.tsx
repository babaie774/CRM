'use client';

import { useEffect, useRef } from 'react';

import { formatDateTime } from '@/shared/utils/format';

import { EVENT_LABELS, INBOX_TEXT as TEXT } from '../constants/inbox-text';
import type {
  ConversationDetail,
  ConversationEventItem,
  ConversationMessageItem,
} from '../hooks/types';

type Entry =
  | { type: 'message'; at: string; item: ConversationMessageItem }
  | { type: 'event'; at: string; item: ConversationEventItem };

const BUBBLE_CLASSES = {
  in: 'self-start bg-page',
  bot: 'self-start bg-info-soft',
  out: 'self-end bg-good-soft',
  note: 'self-end border border-dashed border-warn bg-warn-soft',
} as const;

const authorOf = (item: ConversationMessageItem, visitor: string): string => {
  if (item.direction === 'in') return visitor;
  if (item.direction === 'bot') return TEXT.BOT;
  const name = item.authorName ?? '';
  return item.direction === 'note' ? `${TEXT.NOTE} · ${name}` : name;
};

const eventText = (item: ConversationEventItem): string =>
  [
    EVENT_LABELS[item.kind],
    item.actorName,
    item.toName ? `→ ${item.toName}` : null,
    item.note,
  ]
    .filter(Boolean)
    .join(' · ');

/** Messages and what happened to the conversation, in time order. */
export function ConversationTimeline({
  detail,
}: {
  detail: ConversationDetail;
}) {
  const visitor =
    detail.contactName ?? detail.visitorName ?? TEXT.UNKNOWN_VISITOR;
  const entries: Entry[] = [
    ...detail.messages.map(item => ({
      type: 'message' as const,
      at: item.createdAt,
      item,
    })),
    ...detail.events.map(item => ({
      type: 'event' as const,
      at: item.createdAt,
      item,
    })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const listRef = useRef<HTMLOListElement>(null);
  const lastId = entries.at(-1)?.item.id;

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }, [lastId]);

  return (
    <ol ref={listRef} aria-label={TEXT.HISTORY} className="flex flex-col gap-2">
      {entries.map(entry =>
        entry.type === 'event' ? (
          <li key={entry.item.id} className="text-center text-xs text-muted">
            {eventText(entry.item)} · {formatDateTime(entry.at)}
          </li>
        ) : (
          <li
            key={entry.item.id}
            className={`flex max-w-[85%] flex-col gap-1 rounded-lg px-3 py-2 text-sm ${
              BUBBLE_CLASSES[entry.item.direction]
            }`}
          >
            <span className="text-xs font-bold text-muted">
              {authorOf(entry.item, visitor)}
            </span>
            <span className="whitespace-pre-wrap">{entry.item.body}</span>
            <span className="text-xs text-muted">
              {formatDateTime(entry.at)}
              {entry.item.status === 'failed' ? (
                <span className="text-danger">
                  {' '}
                  · {TEXT.FAILED}
                  {entry.item.error ? `: ${entry.item.error}` : ''}
                </span>
              ) : null}
            </span>
          </li>
        )
      )}
    </ol>
  );
}
