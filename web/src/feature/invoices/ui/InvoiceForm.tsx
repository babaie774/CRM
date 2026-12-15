'use client';

import type { FormEvent } from 'react';

import type { Invoice, InvoiceKind } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { formatTomans } from '@/shared/utils/format';

import { INVOICES_TEXT, KIND_LABELS } from '../constants/invoices-text';
import { useInvoiceForm, type InvoiceDraft } from '../hooks/useInvoiceForm';

const KIND_OPTIONS = Object.entries(KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export function InvoiceForm({
  onSaved,
  initial = null,
}: {
  onSaved: (invoice: Invoice) => void;
  initial?: InvoiceDraft | null;
}) {
  const form = useInvoiceForm(onSaved, initial);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectField
          label={INVOICES_TEXT.KIND}
          options={KIND_OPTIONS}
          value={form.kind}
          disabled={form.isEditing}
          onChange={event => form.setKind(event.target.value as InvoiceKind)}
        />
        <SearchSelect
          label={INVOICES_TEXT.CONTACT}
          options={form.contacts.options}
          selected={form.contacts.selected}
          emptyText={INVOICES_TEXT.CONTACT_EMPTY}
          onSearch={form.contacts.setSearch}
          onSelect={form.contacts.setSelected}
        />
        <TextField
          label={INVOICES_TEXT.ISSUE_DATE}
          type="date"
          dir="ltr"
          value={form.dates.issueDate}
          onChange={event =>
            form.setDates({ ...form.dates, issueDate: event.target.value })
          }
          required
        />
        <TextField
          label={INVOICES_TEXT.DUE_DATE}
          type="date"
          dir="ltr"
          value={form.dates.dueDate}
          onChange={event =>
            form.setDates({ ...form.dates, dueDate: event.target.value })
          }
        />
        {form.kind === 'quote' ? (
          <TextField
            label={INVOICES_TEXT.VALID_UNTIL}
            type="date"
            dir="ltr"
            value={form.dates.validUntil}
            onChange={event =>
              form.setDates({ ...form.dates, validUntil: event.target.value })
            }
          />
        ) : null}
      </div>
      <fieldset className="flex flex-col gap-3 rounded-md border border-line p-3">
        <legend className="px-1 text-sm font-bold">
          {INVOICES_TEXT.ITEMS}
        </legend>
        <SearchSelect
          label={INVOICES_TEXT.PICK_PRODUCT}
          options={form.products.options}
          selected={null}
          emptyText={INVOICES_TEXT.PRODUCT_EMPTY}
          onSearch={form.products.setSearch}
          onSelect={form.products.pick}
        />
        <p className="text-xs text-muted">{INVOICES_TEXT.PICK_PRODUCT_HINT}</p>
        {form.products.lastPrice ? (
          <p role="status" className="text-xs">
            {form.products.lastPrice.priceListName
              ? INVOICES_TEXT.FROM_PRICE_LIST(
                  form.products.lastPrice.name,
                  form.products.lastPrice.priceListName
                )
              : INVOICES_TEXT.FROM_BASE_PRICE(form.products.lastPrice.name)}
            {form.products.lastPrice.isPriceExpired
              ? ` ${INVOICES_TEXT.PRICE_EXPIRED}`
              : ''}
          </p>
        ) : null}
        {form.products.error ? (
          <p role="alert" className="text-sm text-danger">
            {form.products.error}
          </p>
        ) : null}
        {form.items.map(item => (
          <div
            key={item.key}
            className="grid grid-cols-2 items-end gap-2 border-b border-line pb-3 sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]"
          >
            <div className="col-span-2 sm:col-span-1">
              <TextField
                label={INVOICES_TEXT.ITEM_DESCRIPTION}
                value={item.description}
                onChange={event =>
                  form.updateItem(item.key, 'description', event.target.value)
                }
              />
            </div>
            <TextField
              label={INVOICES_TEXT.QUANTITY}
              inputMode="decimal"
              dir="ltr"
              value={item.quantity}
              onChange={event =>
                form.updateItem(item.key, 'quantity', event.target.value)
              }
            />
            <TextField
              label={INVOICES_TEXT.UNIT_PRICE}
              inputMode="numeric"
              dir="ltr"
              value={item.unitPrice}
              onChange={event =>
                form.updateItem(item.key, 'unitPrice', event.target.value)
              }
            />
            <TextField
              label={INVOICES_TEXT.DISCOUNT}
              inputMode="numeric"
              dir="ltr"
              value={item.discount}
              onChange={event =>
                form.updateItem(item.key, 'discount', event.target.value)
              }
            />
            <TextField
              label={INVOICES_TEXT.TAX_RATE}
              inputMode="numeric"
              dir="ltr"
              value={item.taxRate}
              onChange={event =>
                form.updateItem(item.key, 'taxRate', event.target.value)
              }
            />
            <Button
              variant="ghost"
              onClick={() => form.removeItem(item.key)}
              disabled={form.items.length === 1}
            >
              {INVOICES_TEXT.REMOVE_ITEM}
            </Button>
          </div>
        ))}
        <div className="flex items-center justify-between gap-2">
          <Button variant="secondary" onClick={form.addItem}>
            {INVOICES_TEXT.ADD_ITEM}
          </Button>
          <p className="text-sm">
            {INVOICES_TEXT.TOTAL}:{' '}
            <strong>{formatTomans(form.previewTotal)}</strong>
          </p>
        </div>
      </fieldset>
      <TextField
        label={INVOICES_TEXT.NOTES}
        value={form.notes}
        onChange={event => form.setNotes(event.target.value)}
      />
      {form.error ? (
        <p role="alert" className="text-sm text-danger">
          {form.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" isBusy={form.isSaving} disabled={!form.canSubmit}>
          {INVOICES_TEXT.SAVE_DRAFT}
        </Button>
      </div>
    </form>
  );
}
