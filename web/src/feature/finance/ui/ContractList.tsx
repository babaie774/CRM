'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatTomans } from '@/shared/utils/format';

import {
  CONTRACT_STATUS_LABELS,
  CONTRACT_STATUS_TONES,
  FINANCE_PATHS,
  FINANCE_TEXT as TEXT,
  PERIOD_LABELS,
} from '../constants/finance-text';
import { useContractList } from '../hooks/useContractList';

import { Hint, linkClass } from './finance-ui';

const STATUS_OPTIONS = Object.entries(CONTRACT_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

const buttonLinkClass =
  'inline-flex min-h-9 items-center rounded-md bg-sidebar px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-accent';

/** Recurring contracts that invoice themselves each period (18.13). */
export function ContractList() {
  const list = useContractList();
  const items = list.result?.items ?? [];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.CONTRACTS_TITLE}
        actions={
          <Link href={FINANCE_PATHS.newContract} className={buttonLinkClass}>
            {TEXT.NEW_CONTRACT}
          </Link>
        }
      />
      <Hint>{TEXT.CONTRACTS_HINT}</Hint>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          defaultValue={list.search}
          onChange={event => list.setSearch(event.target.value)}
        />
        <SelectField
          label={TEXT.STATUS}
          options={STATUS_OPTIONS}
          placeholder={TEXT.ALL}
          value={list.status}
          onChange={event => list.setStatus(event.target.value)}
        />
      </div>
      <section className="rounded-lg border border-line bg-surface">
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={TEXT.EMPTY_CONTRACTS} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.CONTRACTS_TITLE}
            heads={[
              TEXT.CONTRACT,
              TEXT.PAYER,
              TEXT.PERIOD,
              TEXT.PERIOD_AMOUNT,
              TEXT.NEXT_INVOICE,
              TEXT.STATUS,
            ]}
            rows={items.map(contract => ({
              key: contract.id,
              cells: [
                <Link
                  key="title"
                  href={FINANCE_PATHS.contract(contract.id)}
                  className={`${linkClass} font-bold`}
                >
                  {contract.title}
                </Link>,
                contract.contactName ?? '—',
                PERIOD_LABELS[contract.period],
                formatTomans(contract.periodAmount),
                contract.status === 'active'
                  ? formatDate(contract.nextInvoiceDate)
                  : '—',
                <Chip
                  key="status"
                  label={CONTRACT_STATUS_LABELS[contract.status]}
                  tone={CONTRACT_STATUS_TONES[contract.status]}
                />,
              ],
            }))}
          />
        ) : null}
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
    </div>
  );
}
