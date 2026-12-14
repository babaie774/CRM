'use client';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { formatNumber } from '@/shared/utils/format';

import { EDU_TEXT as TEXT, WEEK_DAYS } from '../constants/education-text';
import type { PlanItem } from '../hooks/types';

const DAY_OPTIONS = WEEK_DAYS.map((label, index) => ({
  value: String(index),
  label,
}));
const DEFAULT_MINUTES = 60;

export const emptyItem = (day = 0): PlanItem => ({
  day,
  subject: '',
  activity: '',
  minutes: DEFAULT_MINUTES,
});

/** Rows of a weekly plan: day, subject, what to do and for how long. */
export function PlanItemsEditor(props: {
  items: PlanItem[];
  isReadOnly?: boolean;
  onChange: (items: PlanItem[]) => void;
}) {
  const change = (index: number, patch: Partial<PlanItem>) =>
    props.onChange(
      props.items.map((item, at) =>
        at === index ? { ...item, ...patch } : item
      )
    );
  const total = props.items.reduce((sum, item) => sum + item.minutes, 0);

  return (
    <fieldset className="flex flex-col gap-3" disabled={props.isReadOnly}>
      <legend className="mb-2 text-sm font-bold">{TEXT.ITEMS}</legend>
      <ol className="flex flex-col gap-3">
        {props.items.map((item, index) => (
          <li
            key={index}
            className="grid items-end gap-2 rounded-md border border-line p-3 sm:grid-cols-[8rem_1fr_2fr_6rem_auto]"
          >
            <SelectField
              label={TEXT.DAY}
              options={DAY_OPTIONS}
              value={String(item.day)}
              onChange={event =>
                change(index, { day: Number(event.target.value) })
              }
            />
            <TextField
              label={TEXT.SUBJECT}
              required
              value={item.subject}
              onChange={event => change(index, { subject: event.target.value })}
            />
            <TextField
              label={TEXT.ACTIVITY}
              required
              value={item.activity}
              onChange={event =>
                change(index, { activity: event.target.value })
              }
            />
            <TextField
              label={TEXT.MINUTES}
              type="number"
              min={0}
              value={String(item.minutes)}
              onChange={event =>
                change(index, { minutes: Number(event.target.value) || 0 })
              }
            />
            {props.isReadOnly ? null : (
              <Button
                variant="ghost"
                aria-label={`${TEXT.REMOVE_ITEM} ${index + 1}`}
                onClick={() =>
                  props.onChange(props.items.filter((_, at) => at !== index))
                }
              >
                {TEXT.DELETE}
              </Button>
            )}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {props.isReadOnly ? (
          <span />
        ) : (
          <Button
            variant="secondary"
            onClick={() =>
              props.onChange([
                ...props.items,
                emptyItem(props.items.at(-1)?.day ?? 0),
              ])
            }
          >
            {TEXT.ADD_ITEM}
          </Button>
        )}
        <span className="text-sm text-muted">
          {TEXT.TOTAL_MINUTES(formatNumber(total))}
        </span>
      </div>
    </fieldset>
  );
}
