import type { InvoiceKind, SaveInvoiceInput } from '@/api';
import { tomansToRials } from '@/shared/utils/format';

export interface ItemRow {
  key: number;
  description: string;
  quantity: string;
  unitPrice: string;
  taxRate: string;
}

export const emptyItem = (key: number): ItemRow => ({
  key,
  description: '',
  quantity: '1',
  unitPrice: '',
  taxRate: '0',
});

const toNumber = (value: string): number =>
  Number(value.replace(/[^\d.]/g, '')) || 0;

/** Preview only; the server computes the real totals. */
export const previewTotalRials = (items: ItemRow[]): number =>
  items.reduce((sum, item) => {
    const net =
      tomansToRials(toNumber(item.unitPrice)) * toNumber(item.quantity);
    return sum + Math.round(net * (1 + toNumber(item.taxRate) / 100));
  }, 0);

export const toInvoiceInput = (input: {
  kind: InvoiceKind;
  contactId: string;
  issueDate: string;
  dueDate: string;
  notes: string;
  items: ItemRow[];
}): SaveInvoiceInput => ({
  kind: input.kind,
  contactId: input.contactId,
  issueDate: input.issueDate,
  dueDate: input.dueDate || undefined,
  notes: input.notes.trim() || undefined,
  items: input.items
    .filter(item => item.description.trim())
    .map(item => ({
      description: item.description.trim(),
      quantity: toNumber(item.quantity),
      unitPrice: tomansToRials(toNumber(item.unitPrice)),
      taxRate: toNumber(item.taxRate),
    })),
});
