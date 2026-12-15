import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { formatTomans } from '@/shared/utils/format';

import { NEW_PAYMENT_TEXT as TEXT } from '../constants/invoices-text';
import type { useNewPayment } from '../hooks/useNewPayment';

type NewPaymentState = ReturnType<typeof useNewPayment>;

/** How much of the receipt goes to each open invoice (18.08). */
export function PaymentAllocations({ form }: { form: NewPaymentState }) {
  if (form.isLoadingInvoices) {
    return <p className="text-sm text-muted">{TEXT.LOADING_INVOICES}</p>;
  }
  if (!form.invoices.length) {
    return <p className="text-sm text-muted">{TEXT.NO_OPEN_INVOICES}</p>;
  }
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-bold text-ink">
        {TEXT.ALLOCATIONS}
      </legend>
      <ul className="flex flex-col gap-3">
        {form.invoices.map(invoice => (
          <li
            key={invoice.id}
            className="grid grid-cols-[minmax(0,1fr)] items-end gap-2 rounded-lg border border-line p-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto]"
          >
            <p className="text-sm">
              {TEXT.INVOICE_LINE(
                String(invoice.number),
                formatTomans(invoice.balance)
              )}
            </p>
            <TextField
              label={TEXT.SHARE(String(invoice.number))}
              inputMode="numeric"
              dir="ltr"
              value={form.shareOf(invoice.id)}
              onChange={event => form.setShare(invoice.id, event.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              onClick={() => form.fillShare(invoice.id, invoice.balance)}
            >
              {TEXT.FILL}
            </Button>
          </li>
        ))}
      </ul>
      <p
        className={`text-sm ${form.isOverAllocated ? 'text-danger' : 'text-muted'}`}
        role={form.isOverAllocated ? 'alert' : undefined}
      >
        {form.isOverAllocated
          ? TEXT.OVER_ALLOCATED
          : TEXT.ALLOCATED_TOTAL(formatTomans(form.allocated))}
      </p>
    </fieldset>
  );
}
