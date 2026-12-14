'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import {
  formatDate,
  formatDateTime,
  formatTomans,
} from '@/shared/utils/format';

import {
  FINANCE_PATHS,
  FINANCE_TEXT as TEXT,
  PAY_LINK_STATUS_LABELS,
  PAY_LINK_STATUS_TONES,
} from '../constants/finance-text';
import type { PayLink } from '../hooks/types';
import type { useInvoiceFinance } from '../hooks/useInvoiceFinance';

import { ErrorLine, Hint, linkClass } from './finance-ui';

type Finance = ReturnType<typeof useInvoiceFinance>;

function LinkRow({ link, finance }: { link: PayLink; finance: Finance }) {
  const [isCopied, setIsCopied] = useState(false);
  const copy = () =>
    navigator.clipboard
      .writeText(link.url)
      .then(() => setIsCopied(true))
      .catch(() => setIsCopied(false));
  return (
    <li className="flex flex-col gap-1 py-2 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <strong>{formatTomans(link.amount)}</strong>
        <Chip
          label={PAY_LINK_STATUS_LABELS[link.status]}
          tone={PAY_LINK_STATUS_TONES[link.status]}
        />
        {link.installmentId ? (
          <span className="text-muted">{TEXT.INSTALLMENT}</span>
        ) : null}
      </div>
      <p className="text-muted">
        {link.status === 'paid'
          ? `${TEXT.PAID_AT}: ${formatDateTime(link.paidAt)} · ${link.refId ?? ''}`
          : `${TEXT.EXPIRES}: ${formatDateTime(link.expiresAt)}`}
        {link.sentTo ? ` · ${TEXT.SENT_TO} ${link.sentTo}` : ''}
      </p>
      {link.status === 'open' ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={copy}>
            {TEXT.COPY}
          </Button>
          <Button
            variant="ghost"
            isBusy={finance.cancel.isBusy}
            onClick={() => finance.cancel.run(link.id)}
          >
            {TEXT.CANCEL_LINK}
          </Button>
          {isCopied ? (
            <span role="status" className="self-center text-good">
              {TEXT.COPIED}
            </span>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** Make, send and cancel pay links for an invoice or one installment (18.16). */
export function PayLinksPanel({
  invoiceId,
  finance,
}: {
  invoiceId: string;
  finance: Finance;
}) {
  const [installmentId, setInstallmentId] = useState('');
  const [isSendSms, setIsSendSms] = useState(true);
  const [phone, setPhone] = useState('');
  const options = finance.installments.map(row => ({
    value: row.id,
    label: `${TEXT.INSTALLMENT} ${formatDate(row.dueDate)} · ${formatTomans(row.amount - row.paidAmount)}`,
  }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    finance.create.run({
      invoiceId,
      installmentId: installmentId || undefined,
      isSendSms,
      phone: isSendSms && phone.trim() ? phone.trim() : undefined,
    });
  };

  return (
    <Panel title={TEXT.PAY_LINKS}>
      <div className="flex flex-col gap-3">
        {!finance.isOnlineReady ? (
          <Hint>
            {TEXT.ONLINE_NOT_READY}{' '}
            <a href={FINANCE_PATHS.settings} className={linkClass}>
              {TEXT.TO_SETTINGS}
            </a>
          </Hint>
        ) : null}
        {finance.isOnlineReady && !finance.isPayable ? (
          <Hint>{TEXT.NOT_PAYABLE}</Hint>
        ) : null}
        {finance.isOnlineReady && finance.isPayable ? (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <SelectField
              label={TEXT.PAY_FOR}
              options={options}
              placeholder={TEXT.PAY_BALANCE}
              value={installmentId}
              onChange={event => setInstallmentId(event.target.value)}
            />
            <CheckboxField
              label={TEXT.SEND_SMS}
              checked={isSendSms}
              onChange={setIsSendSms}
            />
            {isSendSms ? (
              <TextField
                label={TEXT.SMS_PHONE}
                type="tel"
                dir="ltr"
                value={phone}
                onChange={event => setPhone(event.target.value)}
              />
            ) : null}
            <ErrorLine text={finance.create.error} />
            <div>
              <Button type="submit" isBusy={finance.create.isBusy}>
                {TEXT.CREATE_LINK}
              </Button>
            </div>
          </form>
        ) : null}
        <ErrorLine text={finance.cancel.error} />
        {finance.links.length === 0 ? (
          <Hint>{TEXT.PAY_LINKS_EMPTY}</Hint>
        ) : (
          <ul className="divide-y divide-line">
            {finance.links.map(link => (
              <LinkRow key={link.id} link={link} finance={finance} />
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
