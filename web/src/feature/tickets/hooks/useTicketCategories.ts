'use client';

import {
  useDeleteTicketCategoryMutation,
  useSaveTicketCategoryMutation,
  useTicketCategoriesQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUserOptions } from '@/shared/hooks/useUserOptions';

/** Ticket categories with their response and resolve times (06.07). */
export function useTicketCategories() {
  const categories = useTicketCategoriesQuery(true);
  return {
    items: categories.data ?? [],
    isLoading: categories.isPending,
    hasError: categories.isError,
    users: useUserOptions(),
    save: mutationState(useSaveTicketCategoryMutation()),
    remove: mutationState(useDeleteTicketCategoryMutation()),
  };
}
