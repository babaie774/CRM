'use client';

import { useDocumentRequestsQuery, useServiceJobsQuery } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

/** What the contact has in service delivery, for the contact page. */
export function useContactServices(contactId: string) {
  const session = useSession();
  const jobs = useServiceJobsQuery({
    contactId,
    scope: session.isManager ? 'all' : 'mine',
    page: 1,
  });
  const documents = useDocumentRequestsQuery({ contactId, page: 1 });
  return {
    jobs: jobs.data?.items ?? [],
    documents: documents.data?.items ?? [],
    isLoading: jobs.isPending || documents.isPending,
  };
}
