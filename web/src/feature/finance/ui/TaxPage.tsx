'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  FINANCE_PATHS,
  FINANCE_TEXT as TEXT,
  TAX_STATUS_LABELS,
  TAX_STATUS_TONES,
  TAX_SUBJECT_LABELS,
} from '../constants/finance-text';
import { useTaxPage } from '../hooks/useTaxPage';

import { ErrorLine, linkClass } from './finance-ui';

const STATUS_OPTIONS = Object.entries(TAX_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

/** Every invoice sent to the tax system and its answer (18.18). */
export function TaxPage() {
  const page = useTaxPage();
  const items = page.result?.items ?? [];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TAX_TITLE} />
      <div className="max-w-xs">
        <SelectField
          label={TEXT.STATUS}
          options={STATUS_OPTIONS}
          placeholder={TEXT.ALL}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
      </div>
      <ErrorLine text={page.check.error} />
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {page.result && items.length === 0 ? (
          <EmptyState text={TEXT.TAX_EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.TAX_TITLE}
            heads={[
              TEXT.INVOICE,
              TEXT.SUBJECT,
              TEXT.TAX_ID,
              TEXT.SENT_AT,
              TEXT.STATUS,
              TEXT.REFERENCE,
              TEXT.CHECK,
            ]}
            rows={items.map(row => ({
              key: row.id,
              cells: [
                <Link
                  key="invoice"
                  href={FINANCE_PATHS.invoice(row.invoiceId)}
                  className={linkClass}
                >
                  {`${TEXT.INVOICE} ${formatNumber(row.invoiceNumber)}`}
                </Link>,
                TAX_SUBJECT_LABELS[row.subject],
                <span key="tax" dir="ltr">
                  {row.taxId}
                </span>,
                formatDateTime(row.sentAt),
                <span key="status" title={row.errors ?? undefined}>
                  <Chip
                    label={TAX_STATUS_LABELS[row.status]}
                    tone={TAX_STATUS_TONES[row.status]}
                  />
                </span>,
                row.referenceNumber ?? '—',
                row.status === 'pending' ? (
                  <Button
                    key="check"
                    variant="ghost"
                    isBusy={page.checkingId === row.id}
                    onClick={() => page.check.run(row.id)}
                  >
                    {TEXT.CHECK}
                  </Button>
                ) : (
                  '—'
                ),
              ],
            }))}
          />
        ) : null}
      </section>
      {page.result ? (
        <Pagination
          page={page.page}
          limit={page.result.limit}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
    </div>
  );
}
