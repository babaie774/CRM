'use client';

import {
  usePortalThreadMutation,
  usePortalThreadQuery,
  useStaffThreadMutation,
  useStaffThreadQuery,
  type ThreadMessage,
  type ThreadRef,
} from '@/api';

import { mutationState, type MutationState } from './mutation-state';

export interface RecordThreadState {
  messages: ThreadMessage[];
  isLoading: boolean;
  hasError: boolean;
  /** Messages written by this side sit on the other edge. */
  mySide: ThreadMessage['author'];
  send: MutationState<ThreadRef & { body: string }, ThreadMessage[]>;
  ref: ThreadRef;
}

/** Talk under a record, from the panel (25.25). */
export function useStaffRecordThread(ref: ThreadRef): RecordThreadState {
  const query = useStaffThreadQuery(ref);
  const send = useStaffThreadMutation();
  return {
    messages: query.data ?? [],
    isLoading: query.isPending,
    hasError: query.isError,
    mySide: 'staff',
    send: mutationState(send),
    ref,
  };
}

/** Talk under a record, from the customer portal (25.25). */
export function usePortalRecordThread(ref: ThreadRef): RecordThreadState {
  const query = usePortalThreadQuery(ref);
  const send = usePortalThreadMutation();
  return {
    messages: query.data ?? [],
    isLoading: query.isPending,
    hasError: query.isError,
    mySide: 'customer',
    send: mutationState(send),
    ref,
  };
}
