'use client';

import { useState } from 'react';

import { useCallListsQuery, useSaveCallListMutation } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useCallLists() {
  const [isArchivedToo, setIsArchivedToo] = useState(false);
  const lists = useCallListsQuery(isArchivedToo);
  return {
    lists: lists.data ?? [],
    isLoading: lists.isPending,
    hasError: lists.isError,
    isArchivedToo,
    setIsArchivedToo,
    save: mutationState(useSaveCallListMutation()),
  };
}
