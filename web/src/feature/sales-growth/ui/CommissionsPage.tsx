'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import {
  COMMISSION_ACTION_LABELS,
  COMMISSION_NEXT,
  COMMISSION_ROLE_LABELS,
  COMMISSION_STATUS_LABELS,
  COMMISSION_STATUS_TONES,
  COMMISSION_TEXT as TEXT,
  COMMON_TEXT,
} from '../constants/sales-growth-text';
import { useCommissions } from '../hooks/useCommissions';
import type { Commission } from '../hooks/types';

import { CommissionForm } from './CommissionForm';

const STATUS_OPTIONS = Object.entries(COMMISSION_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

export function CommissionsPage() {
  const page = useCommissions();
  const [isCreating, setIsCreating] = useState(false);
  const items = page.result?.items ?? [];

  const heads = [
    TEXT.DEAL,
    TEXT.ROLE,
    TEXT.PAYEE,
    TEXT.BASE,
    TEXT.AMOUNT,
    COMMON_TEXT.STATUS,
    ...(page.isManager ? [TEXT.NEXT] : []),
  ];
  const nextButtons = (row: Commission) => (
    <span key="next" className="flex gap-2">
      {COMMISSION_NEXT[row.status].map(next => (
        <Button
          key={next}
          variant="secondary"
          isBusy={page.isMoving}
          aria-label={`${COMMISSION_ACTION_LABELS[next]} ${row.dealTitle}`}
          onClick={() => page.move(row.id, next)}
        >
          {COMMISSION_ACTION_LABELS[next]}
        </Button>
      ))}
    </span>
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          page.isManager ? (
            <Button onClick={() => setIsCreating(true)}>{TEXT.NEW}</Button>
          ) : null
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <div className="max-w-xs">
        <SelectField
          label={COMMON_TEXT.STATUS}
          placeholder={COMMON_TEXT.ALL}
          options={STATUS_OPTIONS}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
      </div>
      {page.moveError ? (
        <p role="alert" className="text-sm text-danger">
          {page.moveError}
        </p>
      ) : null}
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {page.result && items.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.TITLE}
            heads={heads}
            rows={items.map(row => ({
              key: row.id,
              cells: [
                <span key="deal" className="font-bold">
                  {row.dealTitle}
                </span>,
                `${COMMISSION_ROLE_LABELS[row.role]} · ${TEXT.PERCENT_OF(formatNumber(row.percent))}`,
                row.userName ?? row.referrerName ?? COMMON_TEXT.NO_VALUE,
                formatTomans(row.baseAmount),
                formatTomans(row.amount),
                <Chip
                  key="status"
                  label={COMMISSION_STATUS_LABELS[row.status]}
                  tone={COMMISSION_STATUS_TONES[row.status]}
                />,
                ...(page.isManager ? [nextButtons(row)] : []),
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
      <Modal
        title={TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        {isCreating ? (
          <CommissionForm
            isSaving={page.isSaving}
            error={page.saveError}
            onSubmit={input => page.add(input, () => setIsCreating(false))}
          />
        ) : null}
      </Modal>
    </div>
  );
}
