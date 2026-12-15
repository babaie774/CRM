'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

import { CATALOG_TEXT as TEXT } from '../constants/catalog-text';
import type { Product, SaveProductInput } from '../hooks/types';

const MAX_TAX = 100;

/** Name, code, category, unit, price and tax of one product. */
export function ProductForm({
  product,
  save,
  onDone,
}: {
  product: Product | null;
  save: MutationState<SaveProductInput & { id?: string }>;
  onDone: () => void;
}) {
  const [values, setValues] = useState({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    category: product?.category ?? '',
    unit: product?.unit ?? '',
    price: product ? String(rialsToTomans(product.unitPrice)) : '',
    tax: String(product?.taxRate ?? 0),
    priceValidUntil: product?.priceValidUntil?.slice(0, 10) ?? '',
    description: product?.description ?? '',
    isActive: product?.isActive ?? true,
  });
  const set = (changes: Partial<typeof values>) =>
    setValues(current => ({ ...current, ...changes }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    save.run(
      {
        id: product?.id,
        name: values.name.trim(),
        sku: values.sku.trim() || undefined,
        category: values.category.trim() || undefined,
        unit: values.unit.trim() || undefined,
        unitPrice: tomansToRials(Number(values.price)),
        taxRate: Number(values.tax),
        priceValidUntil: values.priceValidUntil || null,
        description: values.description.trim() || undefined,
        isActive: values.isActive,
      },
      onDone
    );
  };

  return (
    <form
      onSubmit={submit}
      aria-label={product ? TEXT.EDIT : TEXT.NEW}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={values.name}
          onChange={event => set({ name: event.target.value })}
        />
        <TextField
          label={TEXT.SKU}
          dir="ltr"
          value={values.sku}
          onChange={event => set({ sku: event.target.value })}
        />
        <TextField
          label={TEXT.CATEGORY}
          value={values.category}
          onChange={event => set({ category: event.target.value })}
        />
        <TextField
          label={TEXT.UNIT}
          value={values.unit}
          onChange={event => set({ unit: event.target.value })}
        />
        <TextField
          label={TEXT.PRICE}
          type="number"
          min={0}
          required
          value={values.price}
          onChange={event => set({ price: event.target.value })}
        />
        <TextField
          label={TEXT.TAX}
          type="number"
          min={0}
          max={MAX_TAX}
          value={values.tax}
          onChange={event => set({ tax: event.target.value })}
        />
        <TextField
          label={TEXT.PRICE_VALID_UNTIL}
          hint={TEXT.PRICE_VALID_HINT}
          type="date"
          dir="ltr"
          value={values.priceValidUntil}
          onChange={event => set({ priceValidUntil: event.target.value })}
        />
      </div>
      <TextAreaField
        label={TEXT.DESCRIPTION}
        value={values.description}
        onChange={event => set({ description: event.target.value })}
      />
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={values.isActive}
        onChange={isActive => set({ isActive })}
      />
      <div className="flex flex-wrap items-start gap-2">
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
        <Button variant="ghost" onClick={onDone}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </form>
  );
}
