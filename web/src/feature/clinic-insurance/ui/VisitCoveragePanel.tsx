'use client';

import { useVisitContact } from '../hooks/useVisitContact';

import { CoveragePanel } from './CoveragePanel';

/** Coverage of the visit's patient, tied to the visit. */
export function VisitCoveragePanel({ visitId }: { visitId: string }) {
  const { contactId } = useVisitContact(visitId);
  return contactId ? (
    <CoveragePanel contactId={contactId} visitId={visitId} />
  ) : null;
}
