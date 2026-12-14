'use client';

import { useVisitQuery } from '@/api';

/** The patient of a visit, for panels that only know the visit. */
export function useVisitContact(visitId: string) {
  const visit = useVisitQuery(visitId);
  return { contactId: visit.data?.contactId ?? null };
}
