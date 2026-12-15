'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';

import {
  APP_VERSION,
  useInstallationQuery,
  useOpenSupportThreadMutation,
  useSupportReplyMutation,
  useSupportThreadQuery,
  useSupportThreadsQuery,
  useSupportUnreadQuery,
} from '@/api';

type View = 'list' | 'new' | 'thread';

/** The in-app chat with the vendor's support; cloud only (29.07). */
export function useSupportChat() {
  const pathname = usePathname();
  const installation = useInstallationQuery();
  const isAvailable = installation.data?.mode === 'cloud';
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<View>('list');
  const [threadId, setThreadId] = useState<string | null>(null);
  const unread = useSupportUnreadQuery(isAvailable);
  const threads = useSupportThreadsQuery(isAvailable && isOpen);
  const thread = useSupportThreadQuery(view === 'thread' ? threadId : null);
  const open = useOpenSupportThreadMutation();
  const reply = useSupportReplyMutation();
  const context = { pagePath: pathname, appVersion: APP_VERSION };

  const showThread = (id: string) => {
    setThreadId(id);
    setView('thread');
  };

  return {
    isAvailable,
    isOpen,
    unreadCount: unread.data?.count ?? 0,
    open: () => setIsOpen(true),
    close: () => {
      setIsOpen(false);
      setView('list');
    },
    view,
    showList: () => setView('list'),
    showNew: () => setView('new'),
    showThread,
    threads: threads.data ?? [],
    isLoadingThreads: threads.isPending,
    hasThreadsError: threads.isError,
    thread: thread.data ?? null,
    isLoadingThread: thread.isPending,
    isOpening: open.isPending,
    openError: open.error?.message,
    openThread: (subject: string, body: string) =>
      open.mutate(
        { subject, body, ...context },
        { onSuccess: created => showThread(created.id) }
      ),
    isReplying: reply.isPending,
    replyError: reply.error?.message,
    reply: (body: string, onDone: () => void) => {
      if (!threadId) return;
      reply.mutate({ id: threadId, body, ...context }, { onSuccess: onDone });
    },
  };
}
