'use client';

import type { FormEvent } from 'react';

import type { OrderDetail } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { formatTomans } from '@/shared/utils/format';

import { ORDERS_TEXT } from '../constants/orders-text';
import { useOrderForm } from '../hooks/useOrderForm';

interface OrderFormProps {
  order?: OrderDetail;
  onSaved: (order: OrderDetail) => void;
}

export function OrderForm({ order, onSaved }: OrderFormProps) {
  const form = useOrderForm(order, onSaved);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {form.isNew ? (
          <SearchSelect
            label={ORDERS_TEXT.CONTACT}
            options={form.contacts.options}
            selected={form.contacts.selected}
            emptyText={ORDERS_TEXT.CONTACT_EMPTY}
            onSearch={form.contacts.setSearch}
            onSelect={form.contacts.setSelected}
          />
        ) : (
          <p className="text-sm">
            <span className="block font-bold">{ORDERS_TEXT.CONTACT}</span>
            {order?.contactName ?? ORDERS_TEXT.NONE}
          </p>
        )}
        <SelectField
          label={ORDERS_TEXT.HANDOFF}
          placeholder={ORDERS_TEXT.NO_HANDOFF}
          options={form.users}
          value={form.handoffUserId}
          onChange={event => form.setHandoffUserId(event.target.value)}
        />
      </div>
      <fieldset className="flex flex-col gap-3 rounded-md border border-line p-3">
        <legend className="px-1 text-sm font-bold">{ORDERS_TEXT.ITEMS}</legend>
        {form.items.map(item => (
          <div
            key={item.key}
            className="grid grid-cols-2 items-end gap-2 border-b border-line pb-3 sm:grid-cols-[2fr_1fr_1fr_auto]"
          >
            <div className="col-span-2 sm:col-span-1">
              <TextField
                label={ORDERS_TEXT.ITEM_DESCRIPTION}
                value={item.description}
                onChange={event =>
                  form.updateItem(item.key, 'description', event.target.value)
                }
              />
            </div>
            <TextField
              label={ORDERS_TEXT.QUANTITY}
              inputMode="decimal"
              dir="ltr"
              value={item.quantity}
              onChange={event =>
                form.updateItem(item.key, 'quantity', event.target.value)
              }
            />
            <TextField
              label={ORDERS_TEXT.UNIT_PRICE}
              inputMode="numeric"
              dir="ltr"
              value={item.unitPrice}
              onChange={event =>
                form.updateItem(item.key, 'unitPrice', event.target.value)
              }
            />
            <Button
              variant="ghost"
              onClick={() => form.removeItem(item.key)}
              disabled={form.items.length === 1}
            >
              {ORDERS_TEXT.REMOVE_ITEM}
            </Button>
          </div>
        ))}
        <div className="flex items-center justify-between gap-2">
          <Button variant="secondary" onClick={form.addItem}>
            {ORDERS_TEXT.ADD_ITEM}
          </Button>
          <p className="text-sm">
            {ORDERS_TEXT.TOTAL}:{' '}
            <strong>{formatTomans(form.previewTotal)}</strong>
          </p>
        </div>
      </fieldset>
      <TextField
        label={ORDERS_TEXT.NOTES}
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
          {ORDERS_TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
