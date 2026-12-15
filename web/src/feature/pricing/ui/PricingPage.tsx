'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import { PRICING_TEXT as TEXT } from '../constants/pricing-text';
import {
  usePricingPage,
  type PriceList,
  type PricingPageState,
} from '../hooks/usePricing';

import { PriceListForm } from './PriceListForm';

const MAX_PERCENT = 100;

function DiscountForm({
  current,
  save,
}: {
  current: number | null;
  save: PricingPageState['saveSettings'];
}) {
  const [percent, setPercent] = useState(current?.toString() ?? '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run({ maxDiscountPercent: percent.trim() ? Number(percent) : null });
  };
  return (
    <Panel title={TEXT.DISCOUNT}>
      <form onSubmit={submit} className="flex max-w-md flex-col gap-3">
        <p className="text-sm text-muted">{TEXT.DISCOUNT_HINT}</p>
        <TextField
          label={TEXT.MAX_DISCOUNT}
          type="number"
          min={0}
          max={MAX_PERCENT}
          step="0.5"
          value={percent}
          onChange={event => setPercent(event.target.value)}
        />
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
      </form>
    </Panel>
  );
}

const audience = (list: PriceList): string =>
  [list.contactTag, list.contactIds.length ? TEXT.CONTACTS : null]
    .filter(Boolean)
    .join(' + ') || TEXT.FOR_ALL;

/** Special prices (09.03) and the expert discount limit (09.04). */
export function PricingPage() {
  const page = usePricingPage();
  const [editing, setEditing] = useState<PriceList | 'new' | null>(null);
  const [deleting, setDeleting] = useState<PriceList | null>(null);
  const current = editing === 'new' ? null : editing;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.TITLE}
        actions={
          <Button onClick={() => setEditing('new')}>{TEXT.NEW_LIST}</Button>
        }
      />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.settings ? (
        <DiscountForm
          key={String(page.settings.maxDiscountPercent)}
          current={page.settings.maxDiscountPercent}
          save={page.saveSettings}
        />
      ) : null}
      <Panel title={TEXT.LISTS}>
        <p className="mb-3 text-sm text-muted">{TEXT.LISTS_HINT}</p>
        {!page.isLoading && page.lists.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : (
          <DataTable
            caption={TEXT.LISTS}
            heads={[
              TEXT.NAME,
              TEXT.CONTACTS,
              TEXT.VALID_FROM,
              TEXT.PRIORITY,
              TEXT.ITEMS,
              TEXT.IS_ACTIVE,
              TEXT.ACTIONS,
            ]}
            rows={page.lists.map(list => ({
              key: list.id,
              cells: [
                list.name,
                audience(list),
                list.validFrom || list.validTo
                  ? TEXT.RANGE(
                      list.validFrom
                        ? formatDate(list.validFrom)
                        : TEXT.NO_DATE,
                      list.validTo ? formatDate(list.validTo) : TEXT.NO_DATE
                    )
                  : TEXT.NO_DATE,
                formatNumber(list.priority),
                TEXT.COUNT(formatNumber(list.items.length)),
                <Chip
                  key="active"
                  label={list.isActive ? TEXT.ACTIVE : TEXT.INACTIVE}
                  tone={list.isActive ? 'good' : 'neutral'}
                />,
                <div key="actions" className="flex gap-2">
                  <Button variant="ghost" onClick={() => setEditing(list)}>
                    {TEXT.EDIT}
                  </Button>
                  <Button variant="ghost" onClick={() => setDeleting(list)}>
                    {TEXT.DELETE}
                  </Button>
                </div>,
              ],
            }))}
          />
        )}
      </Panel>
      <Modal
        title={current ? TEXT.EDIT : TEXT.NEW_LIST}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing !== null ? (
          <PriceListForm
            key={current?.id ?? 'new'}
            list={current}
            save={page.saveList}
            onDone={() => setEditing(null)}
          />
        ) : null}
      </Modal>
      <ConfirmModal
        title={TEXT.DELETE_TITLE}
        message={deleting ? TEXT.DELETE_MESSAGE(deleting.name) : ''}
        confirmLabel={TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={page.deleteList.isBusy}
        error={page.deleteList.error}
        onConfirm={() =>
          deleting && page.deleteList.run(deleting.id, () => setDeleting(null))
        }
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
