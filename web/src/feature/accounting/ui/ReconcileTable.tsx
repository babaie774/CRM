import type { AccountingCurrency, ReconcileResult } from '../hooks/types';
import { formatNumber } from '@/shared/utils/format';

import { ACCOUNTING_TEXT, CURRENCY_LABELS } from '../constants/accounting-text';

const HEAD_CLASS = 'px-2 py-1 text-start whitespace-nowrap';

const amount = (value: number | null, currency: AccountingCurrency) =>
  value === null
    ? ACCOUNTING_TEXT.NONE
    : `${formatNumber(value)} ${CURRENCY_LABELS[currency]}`;

export function ReconcileTable({
  rows,
  currency,
}: {
  rows: ReconcileResult['mismatches'];
  currency: AccountingCurrency;
}) {
  if (rows.length === 0) return null;
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="pb-1 text-start font-bold">
          {ACCOUNTING_TEXT.MISMATCHES}
        </caption>
        <thead className="text-muted">
          <tr>
            <th scope="col" className={HEAD_CLASS}>
              {ACCOUNTING_TEXT.INVOICE}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {ACCOUNTING_TEXT.CRM_BALANCE}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {ACCOUNTING_TEXT.ACCOUNTING_BALANCE}
            </th>
            <th scope="col" className={HEAD_CLASS}>
              {ACCOUNTING_TEXT.DIFFERENCE}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map(row => (
            <tr key={`${row.invoiceId ?? ''}-${row.externalRef ?? ''}`}>
              <td className="px-2 py-1">
                {row.invoiceNumber !== null
                  ? formatNumber(row.invoiceNumber)
                  : (row.externalRef ?? ACCOUNTING_TEXT.NONE)}
              </td>
              <td className="px-2 py-1 whitespace-nowrap">
                {amount(row.crmBalance, currency)}
              </td>
              <td className="px-2 py-1 whitespace-nowrap">
                {amount(row.accountingBalance, currency)}
              </td>
              <td className="px-2 py-1 whitespace-nowrap text-danger">
                {amount(row.difference, currency)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
