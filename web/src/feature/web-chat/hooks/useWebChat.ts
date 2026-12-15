'use client';

import { useSyncExternalStore } from 'react';

import { useVisitorChatQuery, useVisitorSendMutation } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { VISITOR_KEY_PREFIX } from '../constants/web-chat-text';

const readVisitorId = (token: string): string => {
  const key = `${VISITOR_KEY_PREFIX}${token}`;
  const saved = window.localStorage.getItem(key);
  if (saved) return saved;
  const created = window.crypto.randomUUID();
  window.localStorage.setItem(key, created);
  return created;
};

/** The id never changes after it is made, so there is nothing to listen to. */
const noChanges = () => () => undefined;

export function useWebChat(token: string) {
  const visitorId = useSyncExternalStore(
    noChanges,
    () => readVisitorId(token),
    () => ''
  );
  const chat = useVisitorChatQuery(token, visitorId);
  const send = useVisitorSendMutation(token);
  return {
    visitorId,
    chat: chat.data,
    isLoading: !visitorId || chat.isPending,
    hasError: chat.isError,
    send: mutationState(send),
  };
}
