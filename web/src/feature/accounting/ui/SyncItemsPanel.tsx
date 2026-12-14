'use client';

import { useState, type FormEvent } from 'react';

import type { AccountingSyncItem, AccountingSyncStatus } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { Pagination } from '@/shared/components/base/Pagination';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  ACCOUNTING_TEXT,
  DOCUMENT_LABELS,
  SYNC_STATUS_LABELS,
  SYNC_STATUS_ORDER,
  SYNC_STATUS_TONES,
} from '../constants/accounting-text';
import { useAccountingItems } from '../hooks/useAccounting';

const HEAD_CLASS = 'px-2 py-1 text-start whitespace-nowrap';

const itemName = (item: AccountingSyncItem): string =>
  `${DOCUMENT_LABELS[item.documentType]} ${item.externalRef ?? ''}`.trim();

interface MatchFormProps {
  isBusy: boolean;
  error?: string;
  onMatch: (invoiceNumber: number) => void;
}

function MatchForm({ isBusy, error, onMatch }: MatchFormProps) {
  const [number, setNumber] = useState('');
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onMatch(Number(number));
  };
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="text-sm text-muted">{ACCOUNTING_TEXT.MATCH_HINT}</p>
      <TextField
        label={ACCOUNTING_TEXT.INVOICE_NUMBER}
        type="number"
        inputMode="numeric"
        min={1}
        dir="ltr"
        value={number}
        error={error}
        onChange={event => setNumber(event.target.value)}
        required
      />
      <div className="flex justify-end">
        <Button type="submit" isBusy={isBusy}>
          {ACCOUNTING_TEXT.CONFIRM_MATCH}
        </Button>
      </div>
    </form>
  );
}

export function SyncItemsPanel() {
  const list = useAccountingItems();
  const [matching, setMatching] = useState<AccountingSyncItem | null>(null);
  const items = list.result?.items ?? [];

  const statusButton = (
    status: AccountingSyncStatus | undefined,
    label: string
  ) => (
    <Button
      key={status ?? 'all'}
      variant={list.status === status ? 'primary' : 'secondary'}
      aria-pressed={list.status === status}
      onClick={() => list.setStatus(status)}
    >
      {label}
    </Button>
  );

  const closeMatch = () => {
    setMatching(null);
    list.resetMatch();
  };

  return (
    <Panel title={ACCOUNTING_TEXT.ITEMS}>
      <div className="mb-3 flex flex-col gap-2">
        <div
          role="group"
          aria-label={ACCOUNTING_TEXT.STATUS}
          className="flex flex-wrap gap-2"
        >
          {statusButton(undefined, ACCOUNTING_TEXT.ALL)}
          {SYNC_STATUS_ORDER.filter(status => list.counts[status]).map(status =>
            statusButton(
              status,
              `${SYNC_STATUS_LABELS[status]} (${formatNumber(list.counts[status] ?? 0)})`
            )
          )}
        </div>
        <div
          role="group"
          aria-label={ACCOUNTING_TEXT.DIRECTION}
          className="flex flex-wrap gap-2"
        >
          {(
            [
              [undefined, ACCOUNTING_TEXT.ALL],
              ['outbound', ACCOUNTING_TEXT.OUTBOUND],
              ['inbound', ACCOUNTING_TEXT.INBOUND],
            ] as const
          ).map(([direction, label]) => (
            <Button
              key={direction ?? 'all'}
              variant={list.direction === direction ? 'primary' : 'ghost'}
              aria-pressed={list.direction === direction}
              onClick={() => list.setDirection(direction)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {list.retryError ? <ErrorNote text={list.retryError} /> : null}
      {list.isLoading ? <LoadingRows /> : null}
      {list.hasError ? <ErrorNote text={ACCOUNTING_TEXT.LOAD_ERROR} /> : null}
      {!list.isLoading && !list.hasError && items.length === 0 ? (
        <EmptyState text={ACCOUNTING_TEXT.EMPTY_ITEMS} />
      ) : null}
      {items.length > 0 ? (
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-muted">
              <tr>
                <th scope="col" className={HEAD_CLASS}>
                  {ACCOUNTING_TEXT.DOCUMENT}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ACCOUNTING_TEXT.STATUS}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ACCOUNTING_TEXT.REFERENCE}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {ACCOUNTING_TEXT.WHEN}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  <span className="sr-only">{ACCOUNTING_TEXT.RETRY}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map(item => (
                <tr key={item.id}>
                  <td className="px-2 py-1">
                    <p className="whitespace-nowrap">
                      {DOCUMENT_LABELS[item.documentType]}
                    </p>
                    {item.error ? (
                      <p
                        dir="ltr"
                        className="max-w-64 truncate text-xs text-danger"
                      >
                        {item.error}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-2 py-1">
                    <Chip
                      label={SYNC_STATUS_LABELS[item.status]}
                      tone={SYNC_STATUS_TONES[item.status]}
                    />
                  </td>
                  <td className="px-2 py-1" dir="ltr">
                    {item.externalRef ?? ACCOUNTING_TEXT.NONE}
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap">
                    {formatDateTime(item.processedAt ?? item.createdAt)}
                  </td>
                  <td className="px-2 py-1 text-end">
                    {item.status === 'failed' ? (
                      <Button
                        variant="secondary"
                        aria-label={ACCOUNTING_TEXT.RETRY_LABEL(itemName(item))}
                        isBusy={list.retryingId === item.id}
                        onClick={() => list.retry(item.id)}
                      >
                        {ACCOUNTING_TEXT.RETRY}
                      </Button>
                    ) : null}
                    {item.status === 'unmatched' ? (
                      <Button
                        variant="secondary"
                        aria-label={ACCOUNTING_TEXT.MATCH_LABEL(itemName(item))}
                        onClick={() => setMatching(item)}
                      >
                        {ACCOUNTING_TEXT.MATCH}
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
      <Modal
        title={ACCOUNTING_TEXT.MATCH_TITLE}
        isOpen={matching !== null}
        onClose={closeMatch}
      >
        {matching ? (
          <MatchForm
            isBusy={list.isMatching}
            error={list.matchError}
            onMatch={number => list.match(matching.id, number, closeMatch)}
          />
        ) : null}
      </Modal>
    </Panel>
  );
}
