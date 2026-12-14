'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { formatDateTime } from '@/shared/utils/format';

import {
  FINANCE_PATHS,
  FINANCE_TEXT as TEXT,
  TAX_STATUS_LABELS,
  TAX_STATUS_TONES,
  TAX_SUBJECT_LABELS,
} from '../constants/finance-text';
import type { useInvoiceFinance } from '../hooks/useInvoiceFinance';

import { ErrorLine, Hint, linkClass } from './finance-ui';

/** Send an issued invoice, or its cancellation, to the tax system (18.18). */
export function TaxPanel({
  invoiceId,
  finance,
}: {
  invoiceId: string;
  finance: ReturnType<typeof useInvoiceFinance>;
}) {
  const latest = finance.submissions[0];
  const canSend =
    finance.isIssued &&
    (!latest || latest.status !== 'pending') &&
    latest?.status !== 'accepted';
  return (
    <Panel title={TEXT.TAX_PANEL}>
      <div className="flex flex-col gap-3">
        {!finance.isTaxEnabled ? (
          <Hint>
            {TEXT.TAX_OFF}{' '}
            <a href={FINANCE_PATHS.settings} className={linkClass}>
              {TEXT.TO_SETTINGS}
            </a>
          </Hint>
        ) : null}
        {finance.submissions.length === 0 ? (
          <Hint>{TEXT.TAX_INVOICE_EMPTY}</Hint>
        ) : (
          <ul className="divide-y divide-line">
            {finance.submissions.map(row => (
              <li key={row.id} className="flex flex-col gap-1 py-2 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{TAX_SUBJECT_LABELS[row.subject]}</span>
                  <Chip
                    label={TAX_STATUS_LABELS[row.status]}
                    tone={TAX_STATUS_TONES[row.status]}
                  />
                </div>
                <p className="text-muted">
                  <span dir="ltr">{row.taxId}</span> ·{' '}
                  {formatDateTime(row.sentAt)}
                  {row.referenceNumber
                    ? ` · ${TEXT.REFERENCE} ${row.referenceNumber}`
                    : ''}
                </p>
                {row.errors ? (
                  <p className="text-danger">{row.errors}</p>
                ) : null}
                {row.status === 'pending' ? (
                  <div>
                    <Button
                      variant="ghost"
                      isBusy={finance.check.isBusy}
                      onClick={() => finance.check.run(row.id)}
                    >
                      {TEXT.CHECK}
                    </Button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <ErrorLine text={finance.send.error ?? finance.check.error} />
        {finance.isTaxEnabled ? (
          <div className="flex flex-wrap gap-2">
            {canSend ? (
              <Button
                isBusy={finance.send.isBusy}
                onClick={() => finance.send.run({ invoiceId, isCancel: false })}
              >
                {latest ? TEXT.RESEND_TAX : TEXT.SEND_TAX}
              </Button>
            ) : null}
            {finance.canCancelTax ? (
              <Button
                variant="secondary"
                isBusy={finance.send.isBusy}
                onClick={() => finance.send.run({ invoiceId, isCancel: true })}
              >
                {TEXT.CANCEL_TAX}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
