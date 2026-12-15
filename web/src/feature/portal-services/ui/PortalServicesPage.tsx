'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, ErrorNote } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  PORTAL_ATTENDANCE,
  PORTAL_SERVICES_PATHS,
  PORTAL_SERVICES_TEXT as TEXT,
} from '../constants/portal-services-text';
import { usePortalServices } from '../hooks/usePortalServices';

import { PortalDocumentCard } from './PortalDocumentCard';
import { PortalJobCard } from './PortalJobCard';

/** Services to confirm, documents to send, sessions and credits (25.17, 25.18, 25.29). */
export function PortalServicesPage() {
  const page = usePortalServices();

  if (page.isLoading) {
    return (
      <p role="status" className="text-sm text-muted">
        {TEXT.LOADING}
      </p>
    );
  }
  if (page.hasError || !page.data) return <ErrorNote text={TEXT.LOAD_ERROR} />;
  const { jobs, documents, sessions, credits } = page.data;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{TEXT.TITLE}</h1>
      <Link
        href={PORTAL_SERVICES_PATHS.HOME}
        className="inline-flex min-h-6 items-center text-info hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {TEXT.BACK}
      </Link>
      <h2 className="text-lg font-bold">{TEXT.DOCUMENTS}</h2>
      {documents.length === 0 ? <EmptyState text={TEXT.NO_DOCUMENTS} /> : null}
      {documents.map(request => (
        <PortalDocumentCard
          key={request.id}
          request={request}
          send={page.send}
        />
      ))}
      <h2 className="text-lg font-bold">{TEXT.JOBS}</h2>
      {jobs.length === 0 ? <EmptyState text={TEXT.NO_JOBS} /> : null}
      {jobs.map(job => (
        <PortalJobCard key={job.id} job={job} answer={page.answer} />
      ))}
      <Panel title={TEXT.SESSIONS}>
        {sessions.length === 0 ? <EmptyState text={TEXT.NO_SESSIONS} /> : null}
        <ul className="flex flex-col gap-2 text-sm">
          {sessions.map(session => (
            <li key={session.id} className="flex flex-col">
              <span className="font-bold">{session.title}</span>
              <span className="text-muted">
                {formatDateTime(session.startsAt)}
                {session.place ? ` · ${session.place}` : ''} ·{' '}
                {PORTAL_ATTENDANCE[session.attendance]}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      {credits.length > 0 ? (
        <Panel title={TEXT.CREDITS}>
          <ul className="flex flex-col gap-1 text-sm">
            {credits.map(credit => (
              <li key={credit.id}>
                {credit.title} ·{' '}
                {TEXT.CREDIT_LEFT(credit.total - credit.used, credit.total)}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
