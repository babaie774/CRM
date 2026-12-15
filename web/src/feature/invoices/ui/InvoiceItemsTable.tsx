import { Panel } from '@/shared/components/base/Panel';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import { INVOICES_TEXT } from '../constants/invoices-text';
import type { InvoiceItem } from '../hooks/types';

export function InvoiceItemsTable({ items }: { items: InvoiceItem[] }) {
  return (
    <div className="relative overflow-x-auto">
      <Panel title={INVOICES_TEXT.ITEMS}>
        <table className="w-full text-sm">
          <thead className="text-muted">
            <tr>
              {[
                INVOICES_TEXT.ITEM_DESCRIPTION,
                INVOICES_TEXT.QUANTITY,
                INVOICES_TEXT.UNIT_PRICE,
                INVOICES_TEXT.DISCOUNT,
                INVOICES_TEXT.TOTAL,
              ].map(head => (
                <th
                  key={head}
                  scope="col"
                  className="py-2 text-start whitespace-nowrap"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map(item => (
              <tr key={item.id}>
                <td className="py-2">{item.description}</td>
                <td className="py-2 whitespace-nowrap">
                  {formatNumber(item.quantity)}
                </td>
                <td className="py-2 whitespace-nowrap">
                  {formatTomans(item.unitPrice)}
                </td>
                <td className="py-2 whitespace-nowrap">
                  {formatTomans(item.discountAmount)}
                </td>
                <td className="py-2 whitespace-nowrap">
                  {formatTomans(item.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
