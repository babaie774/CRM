'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import {
  formatTomans,
  rialsToTomans,
  tomansToRials,
} from '@/shared/utils/format';

import { PRICING_TEXT as TEXT } from '../constants/pricing-text';
import type { PriceList } from '../hooks/usePricing';
import {
  useContactLabel,
  useListProducts,
  useProductPicker,
  type PricingPageState,
} from '../hooks/usePricing';

interface Row {
  productId: string;
  name: string | null;
  price: string;
}

function ContactName({ id }: { id: string }) {
  return <>{useContactLabel(id) ?? '…'}</>;
}

export function PriceListForm({
  list,
  save,
  onDone,
}: {
  list: PriceList | null;
  save: PricingPageState['saveList'];
  onDone: () => void;
}) {
  const [name, setName] = useState(list?.name ?? '');
  const [tag, setTag] = useState(list?.contactTag ?? '');
  const [contactIds, setContactIds] = useState<string[]>(
    list?.contactIds ?? []
  );
  const [validFrom, setValidFrom] = useState(
    list?.validFrom?.slice(0, 10) ?? ''
  );
  const [validTo, setValidTo] = useState(list?.validTo?.slice(0, 10) ?? '');
  const [priority, setPriority] = useState(String(list?.priority ?? 0));
  const [isActive, setIsActive] = useState(list?.isActive ?? true);
  const [rows, setRows] = useState<Row[]>(
    (list?.items ?? []).map(item => ({
      productId: item.productId,
      name: null,
      price: String(rialsToTomans(item.unitPrice)),
    }))
  );
  const known = useListProducts(rows.map(row => row.productId));
  const picker = useProductPicker();
  const contacts = useContactOptions();

  const addProduct = (productId: string) => {
    if (rows.some(row => row.productId === productId)) return;
    const product = picker.products.find(item => item.id === productId);
    setRows(current => [
      ...current,
      {
        productId,
        name: product?.name ?? null,
        price: product ? String(rialsToTomans(product.unitPrice)) : '',
      },
    ]);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run(
      {
        id: list?.id ?? null,
        body: {
          name: name.trim(),
          contactTag: tag.trim() || null,
          contactIds,
          validFrom: validFrom || null,
          validTo: validTo || null,
          priority: Number(priority) || 0,
          isActive,
          items: rows
            .filter(row => row.price.trim())
            .map(row => ({
              productId: row.productId,
              unitPrice: tomansToRials(Number(row.price)),
            })),
        },
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <TextField
          label={TEXT.TAG}
          hint={TEXT.TAG_HINT}
          value={tag}
          onChange={event => setTag(event.target.value)}
        />
        <TextField
          label={TEXT.VALID_FROM}
          type="date"
          dir="ltr"
          value={validFrom}
          onChange={event => setValidFrom(event.target.value)}
        />
        <TextField
          label={TEXT.VALID_TO}
          type="date"
          dir="ltr"
          value={validTo}
          onChange={event => setValidTo(event.target.value)}
        />
        <TextField
          label={TEXT.PRIORITY}
          type="number"
          min={0}
          value={priority}
          onChange={event => setPriority(event.target.value)}
        />
        <div className="content-end">
          <CheckboxField
            label={TEXT.IS_ACTIVE}
            checked={isActive}
            onChange={setIsActive}
          />
        </div>
      </div>
      <fieldset className="flex flex-col gap-2 rounded-md border border-line p-3">
        <legend className="px-1 text-sm font-bold">{TEXT.CONTACTS}</legend>
        <SearchSelect
          label={TEXT.CONTACT_SEARCH}
          options={contacts.options}
          selected={null}
          emptyText={TEXT.CONTACT_EMPTY}
          onSearch={contacts.setSearch}
          onSelect={option => {
            if (option && !contactIds.includes(option.value))
              setContactIds(current => [...current, option.value]);
          }}
        />
        <ul className="flex flex-wrap gap-2">
          {contactIds.map(id => (
            <li
              key={id}
              className="flex items-center gap-1 rounded-md bg-page px-2 text-sm"
            >
              <ContactName id={id} />
              <Button
                variant="ghost"
                onClick={() =>
                  setContactIds(current => current.filter(item => item !== id))
                }
              >
                {TEXT.REMOVE}
              </Button>
            </li>
          ))}
        </ul>
      </fieldset>
      <fieldset className="flex flex-col gap-2 rounded-md border border-line p-3">
        <legend className="px-1 text-sm font-bold">{TEXT.ITEMS}</legend>
        <SearchSelect
          label={TEXT.PRODUCT}
          options={picker.options}
          selected={null}
          emptyText={TEXT.PRODUCT_EMPTY}
          onSearch={picker.setSearch}
          onSelect={option => (option ? addProduct(option.value) : undefined)}
        />
        {rows.map(row => {
          const info = known.get(row.productId);
          return (
            <div
              key={row.productId}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]"
            >
              <p className="col-span-2 self-center text-sm sm:col-span-1">
                <span className="font-bold">
                  {row.name ?? info?.name ?? '…'}
                </span>
                {info ? (
                  <span className="text-xs text-muted">
                    {' '}
                    ({TEXT.BASE}: {formatTomans(info.basePrice)})
                  </span>
                ) : null}
              </p>
              <TextField
                label={TEXT.PRICE}
                type="number"
                min={0}
                required
                value={row.price}
                onChange={event =>
                  setRows(current =>
                    current.map(item =>
                      item.productId === row.productId
                        ? { ...item, price: event.target.value }
                        : item
                    )
                  )
                }
              />
              <Button
                variant="ghost"
                onClick={() =>
                  setRows(current =>
                    current.filter(item => item.productId !== row.productId)
                  )
                }
              >
                {TEXT.REMOVE}
              </Button>
            </div>
          );
        })}
      </fieldset>
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
