'use client';

import { useState, type ChangeEvent } from 'react';

import type { AccountingConnection } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote } from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import { ACCOUNTING_TEXT } from '../constants/accounting-text';
import { useAccountingExchange } from '../hooks/useAccounting';

import { ReconcileTable } from './ReconcileTable';

const CSV_ACCEPT = '.csv,text/csv';

const readFile = (
  event: ChangeEvent<HTMLInputElement>,
  onText: (text: string) => void
) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (file) void file.text().then(onText);
};

function CsvInput({
  id,
  label,
  hint,
  onText,
}: {
  id: string;
  label: string;
  hint: string;
  onText: (text: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-bold whitespace-nowrap">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept={CSV_ACCEPT}
        aria-describedby={`${id}-hint`}
        onChange={event => readFile(event, onText)}
        className="min-h-9 text-sm file:me-3 file:min-h-9 file:rounded-md file:border file:border-line file:bg-page file:px-3 focus-visible:outline-2 focus-visible:outline-accent"
      />
      <p id={`${id}-hint`} className="text-xs text-muted">
        {hint}
      </p>
    </div>
  );
}

export function ExchangePanel({
  connection,
}: {
  connection: AccountingConnection;
}) {
  const exchange = useAccountingExchange(connection.preset);
  const [balances, setBalances] = useState<string | undefined>();
  const isFile = connection.provider === 'file';
  const imported = exchange.importResult;
  const reconciled = exchange.reconcileResult;

  return (
    <Panel title={ACCOUNTING_TEXT.EXCHANGE}>
      <div className="flex flex-col gap-4">
        {isFile ? (
          <section className="flex flex-col gap-2 border-b border-line pb-4">
            <p className="text-sm text-muted">{ACCOUNTING_TEXT.EXPORT_HINT}</p>
            <div>
              <Button
                variant="secondary"
                isBusy={exchange.isExporting}
                onClick={exchange.exportFile}
              >
                {ACCOUNTING_TEXT.EXPORT}
              </Button>
            </div>
            {exchange.exportError ? (
              <ErrorNote text={exchange.exportError} />
            ) : null}
            <CsvInput
              id="settlements-file"
              label={ACCOUNTING_TEXT.IMPORT}
              hint={ACCOUNTING_TEXT.IMPORT_HINT}
              onText={exchange.importCsv}
            />
            {exchange.importError ? (
              <ErrorNote text={exchange.importError} />
            ) : null}
            {imported ? (
              <p role="status" className="text-sm text-good">
                {ACCOUNTING_TEXT.IMPORT_RESULT(
                  formatNumber(imported.applied),
                  formatNumber(imported.unmatched),
                  formatNumber(imported.duplicates),
                  formatNumber(imported.invalid)
                )}
              </p>
            ) : null}
          </section>
        ) : (
          <section className="flex flex-col gap-2 border-b border-line pb-4">
            <p className="text-sm text-muted">
              {ACCOUNTING_TEXT.LAST_PULL}:{' '}
              {connection.settlementsPulledAt
                ? formatDateTime(connection.settlementsPulledAt)
                : ACCOUNTING_TEXT.NEVER}
            </p>
            <div>
              <Button
                variant="secondary"
                isBusy={exchange.isPulling}
                onClick={exchange.pull}
              >
                {ACCOUNTING_TEXT.PULL}
              </Button>
            </div>
            {exchange.pullError ? (
              <ErrorNote text={exchange.pullError} />
            ) : null}
            {exchange.isPullQueued ? (
              <p role="status" className="text-sm text-good">
                {ACCOUNTING_TEXT.PULL_QUEUED}
              </p>
            ) : null}
          </section>
        )}
        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-bold">{ACCOUNTING_TEXT.RECONCILE}</h3>
          <p className="text-sm text-muted">
            {ACCOUNTING_TEXT.LAST_RECONCILE}:{' '}
            {connection.lastReconciledAt
              ? formatDateTime(connection.lastReconciledAt)
              : ACCOUNTING_TEXT.NEVER}
          </p>
          {isFile ? (
            <CsvInput
              id="balances-file"
              label={ACCOUNTING_TEXT.RECONCILE_FILE}
              hint={ACCOUNTING_TEXT.RECONCILE_HINT}
              onText={setBalances}
            />
          ) : null}
          <div>
            <Button
              variant="secondary"
              disabled={isFile && !balances}
              isBusy={exchange.isReconciling}
              onClick={() => exchange.reconcile(balances)}
            >
              {ACCOUNTING_TEXT.RECONCILE_RUN}
            </Button>
          </div>
          {exchange.reconcileError ? (
            <ErrorNote text={exchange.reconcileError} />
          ) : null}
          {reconciled ? (
            <>
              <p role="status" className="text-sm">
                {ACCOUNTING_TEXT.RECONCILE_RESULT(
                  formatNumber(reconciled.checked),
                  formatNumber(reconciled.matched)
                )}
              </p>
              <ReconcileTable
                rows={reconciled.mismatches}
                currency={connection.currency}
              />
            </>
          ) : null}
        </section>
      </div>
    </Panel>
  );
}
