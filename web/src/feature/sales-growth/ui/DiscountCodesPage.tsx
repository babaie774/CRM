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
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  COMMON_TEXT,
  DISCOUNT_STATUS_LABELS,
  DISCOUNT_STATUS_TONES,
  DISCOUNT_TEXT as TEXT,
} from '../constants/sales-growth-text';
import { useDiscountCodes } from '../hooks/useDiscountCodes';
import type { DiscountCode } from '../hooks/types';

import { DiscountCheckPanel } from './DiscountCheckPanel';
import { DiscountCodeForm } from './DiscountCodeForm';

const STATUS_OPTIONS = Object.entries(DISCOUNT_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

const valueOf = (code: DiscountCode) =>
  code.kind === 'percent'
    ? TEXT.PERCENT(formatNumber(code.value))
    : formatTomans(code.value);

const validity = (code: DiscountCode) =>
  code.startsOn || code.endsOn
    ? `${formatDate(code.startsOn)} – ${formatDate(code.endsOn)}`
    : COMMON_TEXT.NO_VALUE;

export function DiscountCodesPage() {
  const page = useDiscountCodes();
  const [isCreating, setIsCreating] = useState(false);
  const items = page.result?.items ?? [];

  const decisions = (code: DiscountCode) => {
    if (!page.isManager) return COMMON_TEXT.NO_VALUE;
    const buttons =
      code.status === 'pending'
        ? (['approve', 'reject'] as const)
        : code.status === 'active'
          ? (['archive'] as const)
          : [];
    const labels = {
      approve: TEXT.APPROVE,
      reject: TEXT.REJECT,
      archive: TEXT.ARCHIVE,
    };
    return (
      <span key="actions" className="flex gap-2">
        {buttons.map(decision => (
          <Button
            key={decision}
            variant="secondary"
            isBusy={page.isDeciding}
            aria-label={`${labels[decision]} ${code.code}`}
            onClick={() => page.decide(code.id, decision)}
          >
            {labels[decision]}
          </Button>
        ))}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>{TEXT.NEW}</Button>
        }
      />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <DiscountCheckPanel />
      <div className="max-w-xs">
        <SelectField
          label={COMMON_TEXT.STATUS}
          placeholder={COMMON_TEXT.ALL}
          options={STATUS_OPTIONS}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
      </div>
      {page.decideError ? (
        <p role="alert" className="text-sm text-danger">
          {page.decideError}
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
            heads={[
              TEXT.CODE,
              TEXT.NAME,
              TEXT.VALUE,
              TEXT.USES,
              TEXT.VALID,
              COMMON_TEXT.STATUS,
              TEXT.CREATED_BY,
              TEXT.ACTIONS,
            ]}
            rows={items.map(code => ({
              key: code.id,
              cells: [
                <span key="code" dir="ltr" className="font-bold">
                  {code.code}
                </span>,
                code.name,
                valueOf(code),
                TEXT.USES_OF(
                  formatNumber(code.usedCount),
                  code.maxUses === null ? null : formatNumber(code.maxUses)
                ),
                validity(code),
                <Chip
                  key="status"
                  label={DISCOUNT_STATUS_LABELS[code.status]}
                  tone={DISCOUNT_STATUS_TONES[code.status]}
                />,
                code.createdByName ?? COMMON_TEXT.NO_VALUE,
                decisions(code),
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
        <DiscountCodeForm
          isSaving={page.isSaving}
          error={page.saveError}
          onSubmit={input => page.create(input, () => setIsCreating(false))}
        />
      </Modal>
    </div>
  );
}
