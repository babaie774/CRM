'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  RESELLER_PATHS,
  RESELLER_TEXT as TEXT,
} from '../constants/resellers-text';
import { useResellersPage } from '../hooks/useResellers';

import { ResellerForm } from './ResellerForm';

const NEW = 'new';
const linkClass =
  'inline-flex min-h-6 items-center font-bold text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Sales agents and country representatives (25.10). */
export function ResellersPage() {
  const page = useResellersPage();
  const [editing, setEditing] = useState<string | null>(null);
  const reseller = page.resellers.find(row => row.id === editing);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={<Button onClick={() => setEditing(NEW)}>{TEXT.NEW}</Button>}
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && page.resellers.length === 0 ? (
        <EmptyState text={TEXT.EMPTY} />
      ) : null}
      <ul className="flex flex-col gap-3">
        {page.resellers.map(row => (
          <li
            key={row.id}
            className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-4 text-sm"
          >
            <Link href={RESELLER_PATHS.detail(row.id)} className={linkClass}>
              {row.contactName ?? '—'}
            </Link>
            {row.region ? <span>{row.region}</span> : null}
            <Chip
              label={row.isActive ? TEXT.ACTIVE : TEXT.INACTIVE}
              tone={row.isActive ? 'good' : 'neutral'}
            />
            <span className="text-muted">
              {TEXT.RATE_LINE(formatNumber(row.commissionRate))} ·{' '}
              {TEXT.CUSTOMERS_COUNT(formatNumber(row.customers))}
            </span>
            <Button
              variant="secondary"
              aria-label={`${TEXT.EDIT} ${row.contactName ?? ''}`}
              onClick={() => setEditing(row.id)}
            >
              {TEXT.EDIT}
            </Button>
          </li>
        ))}
      </ul>
      <Modal
        title={reseller ? TEXT.EDIT : TEXT.NEW}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null ? (
          <ResellerForm
            key={editing}
            reseller={reseller}
            isSaving={page.save.isBusy}
            error={page.save.error}
            onSubmit={input =>
              page.save.run({ ...input, id: reseller?.id }, () =>
                setEditing(null)
              )
            }
          />
        ) : null}
      </Modal>
    </div>
  );
}
