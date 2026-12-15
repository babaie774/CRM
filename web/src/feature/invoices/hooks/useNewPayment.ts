'use client';

import { useState } from 'react';

import {
  useCreatePaymentMutation,
  useInvoiceListQuery,
  type InvoiceStatus,
  type PaymentDirection,
  type PaymentMethod,
} from '@/api';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import {
  rialsToTomans,
  todayInputDate,
  tomansToRials,
} from '@/shared/utils/format';

import { paidAtOf } from '../utils/invoice-form';

const OPEN: InvoiceStatus[] = ['issued', 'partially_paid'];

const toTomans = (text: string): number =>
  Number(text.replace(/[^\d]/g, '')) || 0;

/**
 * A receipt shared between a contact's open invoices (18.08), or a refund
 * with its reason (18.07).
 */
export function useNewPayment() {
  const contact = useContactOptions(null);
  const contactId = contact.selected?.value;
  const [direction, setDirection] = useState<PaymentDirection>('receipt');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [paidOn, setPaidOn] = useState(todayInputDate());
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [shares, setShares] = useState<Record<string, string>>({});
  const invoices = useInvoiceListQuery(
    { kind: 'invoice', contactId, page: 1 },
    Boolean(contactId)
  );
  const create = useCreatePaymentMutation();
  const open = (invoices.data?.items ?? []).filter(
    invoice => OPEN.includes(invoice.status) && invoice.balance > 0
  );
  const isReceipt = direction === 'receipt';
  const allocations = isReceipt
    ? open
        .map(invoice => ({
          invoiceId: invoice.id,
          amount: tomansToRials(toTomans(shares[invoice.id] ?? '')),
        }))
        .filter(share => share.amount > 0)
    : [];
  const total = tomansToRials(toTomans(amount));
  const allocated = allocations.reduce((sum, share) => sum + share.amount, 0);

  return {
    contact: {
      ...contact,
      setSelected: (option: { value: string; label: string } | null) => {
        contact.setSelected(option);
        setShares({});
      },
    },
    direction,
    setDirection,
    amount,
    setAmount,
    method,
    setMethod,
    paidOn,
    setPaidOn,
    reference,
    setReference,
    note,
    setNote,
    isReceipt,
    invoices: open,
    isLoadingInvoices: Boolean(contactId) && invoices.isPending,
    shareOf: (id: string) => shares[id] ?? '',
    setShare: (id: string, value: string) =>
      setShares(current => ({ ...current, [id]: value })),
    fillShare: (id: string, balance: number) =>
      setShares(current => ({
        ...current,
        [id]: String(rialsToTomans(balance)),
      })),
    allocated,
    isOverAllocated: allocated > total,
    isBusy: create.isPending,
    error: create.error?.message,
    submit: (onDone: () => void) => {
      if (!contactId || total <= 0 || allocated > total) return;
      create.mutate(
        {
          contactId,
          direction,
          amount: total,
          method,
          paidAt: paidAtOf(paidOn),
          reference: reference.trim() || undefined,
          note: note.trim() || undefined,
          allocations,
        },
        { onSuccess: onDone }
      );
    },
  };
}
