'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import Link from 'next/link';

import type { PortalField } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/shared/utils/format';

import {
  BYTES_PER_KILOBYTE,
  PORTAL_PATHS,
  PORTAL_TEXT,
} from '../constants/portal-text';
import { usePortalHome } from '../hooks/usePortalHome';

import { PortalNotices } from './PortalNotices';

import { PortalPasswordForm } from './PortalPasswordForm';
import { PortalSessions } from './PortalSessions';

const showValue = (field: PortalField): string => {
  const { value } = field;
  if (value === null || value === '') return PORTAL_TEXT.EMPTY_VALUE;
  if (typeof value === 'boolean')
    return value ? PORTAL_TEXT.YES : PORTAL_TEXT.NO;
  if (typeof value === 'number') return formatNumber(value);
  if (Array.isArray(value)) return value.join(COMMON_TEXT.LIST_SEPARATOR);
  if (field.type === 'date') return formatDate(value);
  if (field.type === 'datetime') return formatDateTime(value);
  return value;
};

export function PortalHome() {
  const home = usePortalHome();

  if (home.isLoading) {
    return (
      <p role="status" className="text-sm text-muted">
        {PORTAL_TEXT.LOADING}
      </p>
    );
  }
  if (home.hasError || !home.profile)
    return <ErrorNote text={PORTAL_TEXT.LOAD_ERROR} />;

  const { profile } = home;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{profile.name}</h1>
        <Button
          variant="secondary"
          isBusy={home.isLoggingOut}
          onClick={home.logout}
        >
          {PORTAL_TEXT.LOGOUT}
        </Button>
      </div>
      <PortalNotices home={home} />
      {home.hasEducation ? (
        <Link
          href={PORTAL_PATHS.EDUCATION}
          className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="font-bold text-info">{PORTAL_TEXT.EDUCATION}</span>
          <span className="text-sm text-muted">
            {PORTAL_TEXT.EDUCATION_HINT}
          </span>
        </Link>
      ) : null}
      {home.isReseller ? (
        <Link
          href={PORTAL_PATHS.RESELLER}
          className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="font-bold text-info">{PORTAL_TEXT.RESELLER}</span>
          <span className="text-sm text-muted">
            {PORTAL_TEXT.RESELLER_HINT}
          </span>
        </Link>
      ) : null}
      <Link
        href={PORTAL_PATHS.SERVICES}
        className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="font-bold text-info">{PORTAL_TEXT.SERVICES}</span>
        <span className="text-sm text-muted">{PORTAL_TEXT.SERVICES_HINT}</span>
      </Link>
      <Link
        href={PORTAL_PATHS.HELP}
        className="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4 hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="font-bold text-info">{PORTAL_TEXT.HELP}</span>
        <span className="text-sm text-muted">{PORTAL_TEXT.HELP_HINT}</span>
      </Link>
      {home.pages.map(page => (
        <Link
          key={page.key}
          href={PORTAL_PATHS.PAGE(page.key)}
          className="flex min-h-9 items-center rounded-lg border border-line bg-surface p-4 font-bold text-info hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
        >
          {page.title}
        </Link>
      ))}
      <Panel title={PORTAL_TEXT.PROFILE}>
        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">{PORTAL_TEXT.PHONE}</dt>
          <dd dir="ltr" className="text-end sm:text-start">
            {profile.phone}
          </dd>
          {profile.fields.map(field => (
            <div key={field.key} className="contents">
              <dt className="text-muted">{field.label}</dt>
              <dd>{showValue(field)}</dd>
            </div>
          ))}
        </dl>
        {profile.fields.length === 0 ? (
          <p className="mt-2 text-xs text-muted">{PORTAL_TEXT.NO_FIELDS}</p>
        ) : null}
      </Panel>
      <Panel title={PORTAL_TEXT.FILES}>
        {home.filesLoading ? <LoadingRows /> : null}
        {!home.filesLoading && home.files.length === 0 ? (
          <EmptyState text={PORTAL_TEXT.NO_FILES} />
        ) : null}
        <ul className="divide-y divide-line text-sm">
          {home.files.map(file => (
            <li key={file.id} className="py-2">
              <a
                href={home.fileUrl(file.id)}
                aria-label={PORTAL_TEXT.DOWNLOAD(file.fileName)}
                className="inline-flex min-h-6 max-w-full items-center truncate font-bold hover:underline focus-visible:outline-2 focus-visible:outline-accent"
              >
                {file.fileName}
              </a>
              <p className="text-xs text-muted">
                {formatNumber(Math.ceil(file.sizeBytes / BYTES_PER_KILOBYTE))}{' '}
                {PORTAL_TEXT.KILOBYTES} · {formatDateTime(file.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={PORTAL_TEXT.CHANGE_PASSWORD}>
        <PortalPasswordForm />
      </Panel>
      <Panel title={PORTAL_TEXT.SESSIONS}>
        <PortalSessions />
      </Panel>
    </div>
  );
}
