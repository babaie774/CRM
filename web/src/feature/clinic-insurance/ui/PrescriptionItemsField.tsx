'use client';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { formatNumber } from '@/shared/utils/format';

import { CLINIC_INSURANCE_TEXT as TEXT } from '../constants/clinic-insurance-text';

const TEXT_MAX = 300;
const CODE_MAX = 40;
const QUANTITY_MAX = 1000;
const ITEMS_MAX = 30;

/** One editable line; numbers stay text until the form is sent. */
export interface ItemDraft {
  key: number;
  name: string;
  code: string;
  dose: string;
  quantity: string;
  instructions: string;
}

export const emptyItem = (key: number): ItemDraft => ({
  key,
  name: '',
  code: '',
  dose: '',
  quantity: '1',
  instructions: '',
});

interface ItemsFieldProps {
  items: ItemDraft[];
  onChange: (items: ItemDraft[]) => void;
}

/** Drug or service lines of a prescription. */
export function PrescriptionItemsField({ items, onChange }: ItemsFieldProps) {
  const update = (key: number, patch: Partial<ItemDraft>) =>
    onChange(
      items.map(item => (item.key === key ? { ...item, ...patch } : item))
    );
  const nextKey = Math.max(0, ...items.map(item => item.key)) + 1;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-bold">{TEXT.ITEMS}</legend>
      {items.map((item, index) => (
        <div
          key={item.key}
          role="group"
          aria-label={TEXT.ITEM_NUMBER(formatNumber(index + 1))}
          className="grid gap-2 rounded-md border border-line p-2 sm:grid-cols-2"
        >
          <TextField
            label={TEXT.ITEM_NAME}
            required
            maxLength={TEXT_MAX}
            value={item.name}
            onChange={event => update(item.key, { name: event.target.value })}
          />
          <TextField
            label={TEXT.ITEM_CODE}
            dir="ltr"
            maxLength={CODE_MAX}
            value={item.code}
            onChange={event => update(item.key, { code: event.target.value })}
          />
          <TextField
            label={TEXT.DOSE}
            maxLength={TEXT_MAX}
            value={item.dose}
            onChange={event => update(item.key, { dose: event.target.value })}
          />
          <TextField
            label={TEXT.QUANTITY}
            type="number"
            min={1}
            max={QUANTITY_MAX}
            required
            value={item.quantity}
            onChange={event =>
              update(item.key, { quantity: event.target.value })
            }
          />
          <TextField
            label={TEXT.INSTRUCTIONS}
            maxLength={TEXT_MAX}
            value={item.instructions}
            onChange={event =>
              update(item.key, { instructions: event.target.value })
            }
          />
          {items.length > 1 ? (
            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={() =>
                  onChange(items.filter(other => other.key !== item.key))
                }
              >
                {TEXT.REMOVE_ITEM}
              </Button>
            </div>
          ) : null}
        </div>
      ))}
      {items.length < ITEMS_MAX ? (
        <div>
          <Button
            variant="secondary"
            onClick={() => onChange([...items, emptyItem(nextKey)])}
          >
            {TEXT.ADD_ITEM}
          </Button>
        </div>
      ) : null}
    </fieldset>
  );
}
