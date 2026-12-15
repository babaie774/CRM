'use client';

import { useContactListQuery } from '@/api';

export function useOrganizationPeople(organizationId: string) {
  const query = useContactListQuery({ organizationId, page: 1 });
  return { items: query.data?.items ?? [], isLoading: query.isPending };
}
