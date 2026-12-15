'use client';

import Link from 'next/link';

import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { EXT_PATHS, EXT_TEXT as TEXT } from '../constants/ext-text';
import { useRecordTypes } from '../hooks/useRecords';

import { Hint, buttonLinkClass } from './ext-ui';

/** Entry to the custom record types this business made (24.01). */
export function RecordTypesPage() {
  const page = useRecordTypes();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.RECORDS_TITLE}
        actions={
          page.isManager ? (
            <Link href={EXT_PATHS.types} className={buttonLinkClass}>
              {TEXT.MANAGE_TYPES}
            </Link>
          ) : null
        }
      />
      <Hint>{TEXT.RECORDS_HINT}</Hint>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.types.length === 0 ? (
        <EmptyState text={TEXT.NO_TYPES} />
      ) : null}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {page.types.map(type => (
          <li key={type.id}>
            <Link
              href={EXT_PATHS.recordList(type.key)}
              className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="font-bold text-info">{type.name}</span>
              <span className="text-sm text-muted">
                {TEXT.FIELDS}: {formatNumber(type.fields.length)} ·{' '}
                {TEXT.STATES}: {formatNumber(type.states.length)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
