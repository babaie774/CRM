'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import { FINANCE_PATHS, FINANCE_TEXT as TEXT } from '../constants/finance-text';
import type { FinanceSettings } from '../hooks/types';
import { useInvoicePrint } from '../hooks/useInvoicePrint';

import { linkClass } from './finance-ui';

const cell = 'border border-ink px-2 py-1';

function PartyBox({
  title,
  rows,
}: {
  title: string;
  rows: [string, string | null | undefined][];
}) {
  return (
    <section className="border border-ink">
      <h2 className="border-b border-ink bg-page px-2 py-1 text-sm font-bold">
        {title}
      </h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 p-2 text-sm sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="inline text-muted">{label}: </dt>
            <dd className="inline">{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const sellerRows = (
  seller: FinanceSettings | null
): [string, string | null | undefined][] => [
  [TEXT.LEGAL_NAME, seller?.legalName],
  [TEXT.ECONOMIC_CODE, seller?.economicCode],
  [TEXT.NATIONAL_ID, seller?.nationalId],
  [TEXT.REGISTRATION_NO, seller?.registrationNo],
  [TEXT.POSTAL_CODE, seller?.postalCode],
  [TEXT.PHONE, seller?.phone],
  [TEXT.ADDRESS, seller?.address],
];

/** The official sales invoice layout, ready for the browser's print (18.09). */
export function InvoicePrint({ id }: { id: string }) {
  const view = useInvoicePrint(id);
  const invoice = view.invoice;
  if (view.isLoading) return <LoadingRows />;
  if (view.hasError || !invoice) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  const sums = view.items.reduce(
    (total, item) => ({
      net: total.net + item.lineTotal - item.taxAmount,
      tax: total.tax + item.taxAmount,
    }),
    { net: 0, tax: 0 }
  );
  const buyer = view.buyer;

  return (
    <article className="flex flex-col gap-3 bg-surface p-4 text-ink print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link href={FINANCE_PATHS.invoice(id)} className={linkClass}>
          {TEXT.BACK}
        </Link>
        <Button onClick={() => window.print()}>{TEXT.PRINT_NOW}</Button>
      </div>
      <header className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-lg font-bold">{TEXT.PRINT_TITLE}</h1>
        <p className="text-sm">
          {TEXT.NUMBER}: {formatNumber(invoice.number)} · {TEXT.DATE}:{' '}
          {formatDate(invoice.issueDate)}
        </p>
      </header>
      <PartyBox title={TEXT.SELLER} rows={sellerRows(view.seller)} />
      <PartyBox
        title={TEXT.BUYER}
        rows={[
          [TEXT.NAME, buyer?.name ?? invoice.contactName],
          [TEXT.NATIONAL_ID, buyer?.nationalId],
          [TEXT.PHONE, buyer?.phones[0]],
          [TEXT.ADDRESS, buyer?.address],
        ]}
      />
      <div className="relative overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{TEXT.LINES}</caption>
          <thead className="bg-page">
            <tr>
              {[
                TEXT.ROW,
                TEXT.LINE_DESCRIPTION,
                TEXT.QUANTITY,
                TEXT.UNIT_PRICE,
                TEXT.DISCOUNT,
                TEXT.LINE_NET,
                TEXT.LINE_TAX,
                TEXT.LINE_TOTAL,
              ].map(head => (
                <th key={head} scope="col" className={`${cell} text-start`}>
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.items.map((item, index) => (
              <tr key={item.id}>
                <td className={cell}>{formatNumber(index + 1)}</td>
                <td className={cell}>{item.description}</td>
                <td className={cell}>{formatNumber(item.quantity)}</td>
                <td className={cell}>{formatTomans(item.unitPrice)}</td>
                <td className={cell}>{formatTomans(item.discountAmount)}</td>
                <td className={cell}>
                  {formatTomans(item.lineTotal - item.taxAmount)}
                </td>
                <td className={cell}>{formatTomans(item.taxAmount)}</td>
                <td className={cell}>{formatTomans(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ms-auto grid w-full max-w-sm grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
        {(
          [
            [TEXT.SUM_NET, sums.net],
            [TEXT.SUM_TAX, sums.tax],
            [TEXT.SUM_TOTAL, invoice.total],
            [TEXT.PAID, invoice.paidTotal],
            [TEXT.BALANCE, invoice.balance],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd className="font-bold">{formatTomans(value)}</dd>
          </div>
        ))}
      </dl>
      {view.seller?.invoiceFooter ? (
        <p className="text-sm whitespace-pre-line">
          {view.seller.invoiceFooter}
        </p>
      ) : null}
      <div className="grid grid-cols-2 gap-4 pt-8 text-center text-sm">
        <p>{TEXT.SELLER_SIGN}</p>
        <p>{TEXT.BUYER_SIGN}</p>
      </div>
    </article>
  );
}
