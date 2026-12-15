'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, ErrorNote } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  PORTAL_PAGES_PATHS,
  PORTAL_PAGES_TEXT as TEXT,
} from '../constants/portal-pages-text';
import type { ObjectField, RecordValue } from '../hooks/types';
import { usePortalPage } from '../hooks/usePortalPage';

import { PortalRequestForm } from './PortalRequestForm';

const show = (field: ObjectField, value: RecordValue | undefined): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (field.type === 'boolean') return value ? TEXT.YES : TEXT.NO;
  if (field.type === 'number' && typeof value === 'number')
    return formatNumber(value);
  if (field.type === 'date' && typeof value === 'string')
    return formatDate(value);
  return String(value);
};

/** A page the business built for its customers (24.11). */
export function PortalCustomPage({ pageKey }: { pageKey: string }) {
  const view = usePortalPage(pageKey);

  if (view.isLoading)
    return (
      <p role="status" className="text-sm text-muted">
        {TEXT.LOADING}
      </p>
    );
  if (view.hasError || !view.page) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-xl font-bold">{view.page.title}</h1>
      <Link
        href={PORTAL_PAGES_PATHS.HOME}
        className="inline-flex min-h-6 items-center text-info hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {TEXT.BACK}
      </Link>
      {view.page.blocks.map((block, index) => (
        <Panel key={index} title={block.title}>
          {block.type === 'text' ? (
            <p className="text-sm whitespace-pre-line">{block.text}</p>
          ) : null}
          {block.type === 'records' ? (
            block.records.length === 0 ? (
              <EmptyState text={TEXT.NO_RECORDS} />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {block.records.map(record => (
                  <li key={record.id} className="flex flex-col gap-1 py-2">
                    <span className="font-bold">{record.title}</span>
                    <span className="text-muted">
                      {TEXT.STATE}:{' '}
                      {block.states.find(state => state.key === record.state)
                        ?.label ?? record.state}
                      {' · '}
                      {formatDate(record.createdAt)}
                    </span>
                    {block.fields.map(field => (
                      <span key={field.key}>
                        <span className="text-muted">{field.label}: </span>
                        {show(field, record.data[field.key])}
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            )
          ) : null}
          {block.type === 'request_form' ? (
            <PortalRequestForm
              blockIndex={index}
              fields={block.fields}
              request={view.request}
              isSent={view.isSent}
            />
          ) : null}
          {block.type === 'files' ? (
            view.files.length === 0 ? (
              <EmptyState text={TEXT.NO_FILES} />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {view.files.map(file => (
                  <li key={file.id} className="py-2">
                    <a
                      href={view.fileUrl(file.id)}
                      aria-label={TEXT.DOWNLOAD(file.fileName)}
                      className="inline-flex min-h-6 items-center font-bold hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {file.fileName}
                    </a>
                  </li>
                ))}
              </ul>
            )
          ) : null}
        </Panel>
      ))}
    </div>
  );
}
