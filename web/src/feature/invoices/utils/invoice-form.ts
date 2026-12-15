import type {
  InvoiceItem,
  InvoiceKind,
  ProductPrice,
  SaveInvoiceInput,
} from '@/api';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

export interface ItemRow {
  key: number;
  /** Set when the line was picked from the product list. */
  productId: string | null;
  description: string;
  quantity: string;
  unitPrice: string;
  /** Tomans off the whole line. */
  discount: string;
  taxRate: string;
}

export const emptyItem = (key: number): ItemRow => ({
  key,
  productId: null,
  description: '',
  quantity: '1',
  unitPrice: '',
  discount: '0',
  taxRate: '0',
});

/** A line filled from the customer's price (price list or base price). */
export const itemFromPrice = (key: number, price: ProductPrice): ItemRow => ({
  ...emptyItem(key),
  productId: price.productId,
  description: price.name,
  unitPrice: String(rialsToTomans(price.unitPrice)),
  taxRate: String(price.taxRate),
});

/** Saved lines back as form rows, for editing a draft. */
export const rowsFromItems = (items: InvoiceItem[]): ItemRow[] =>
  items.map((item, index) => ({
    key: index + 1,
    productId: item.productId,
    description: item.description,
    quantity: String(item.quantity),
    unitPrice: String(rialsToTomans(item.unitPrice)),
    discount: String(rialsToTomans(item.discountAmount)),
    taxRate: String(item.taxRate),
  }));

const toNumber = (value: string): number =>
  Number(value.replace(/[^\d.]/g, '')) || 0;

/** Preview only; the server computes the real totals. */
export const previewTotalRials = (items: ItemRow[]): number =>
  items.reduce((sum, item) => {
    const gross =
      tomansToRials(toNumber(item.unitPrice)) * toNumber(item.quantity);
    const net = Math.max(0, gross - tomansToRials(toNumber(item.discount)));
    return sum + Math.round(net * (1 + toNumber(item.taxRate) / 100));
  }, 0);

export const toInvoiceInput = (input: {
  kind: InvoiceKind;
  contactId: string;
  issueDate: string;
  dueDate: string;
  validUntil?: string;
  notes: string;
  items: ItemRow[];
}): SaveInvoiceInput => ({
  kind: input.kind,
  contactId: input.contactId,
  issueDate: input.issueDate,
  dueDate: input.dueDate || undefined,
  validUntil:
    input.kind === 'quote' ? input.validUntil || undefined : undefined,
  notes: input.notes.trim() || undefined,
  items: input.items
    .filter(item => item.description.trim())
    .map(item => ({
      ...(item.productId ? { productId: item.productId } : {}),
      description: item.description.trim(),
      quantity: toNumber(item.quantity),
      unitPrice: tomansToRials(toNumber(item.unitPrice)),
      discountAmount: tomansToRials(toNumber(item.discount)),
      taxRate: toNumber(item.taxRate),
    })),
});

/** A picked day keeps the current time, so today's receipts sort in order. */
export const paidAtOf = (day: string): string => {
  const now = new Date();
  const picked = new Date(`${day}T00:00`);
  picked.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
  return picked.toISOString();
};
