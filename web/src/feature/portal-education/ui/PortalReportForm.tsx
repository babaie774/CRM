'use client';

import { useState, type FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { todayInputDate } from '@/shared/utils/format';

import {
  ITEM_STATUS_LABELS,
  PORTAL_EDU_TEXT as TEXT,
} from '../constants/portal-education-text';
import type {
  DailyReport,
  PlanItemStatus,
  PortalPlan,
  ReportEntry,
  SaveDailyReportInput,
} from '../hooks/types';

const MS_IN_DAY = 86_400_000;
const WEEK = 7;
const STATUS_OPTIONS = Object.entries(ITEM_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

/** Which plan covers the date and which day of its week it is. */
const planDay = (plans: PortalPlan[], day: string) => {
  const target = Date.parse(day);
  for (const plan of plans) {
    const offset = Math.round(
      (target - Date.parse(plan.weekStart)) / MS_IN_DAY
    );
    if (offset >= 0 && offset < WEEK) return { plan, offset };
  }
  return null;
};

const blankEntry = (itemIndex: number, minutes: number): ReportEntry => ({
  itemIndex,
  status: 'done',
  minutes,
  correct: 0,
  wrong: 0,
  blank: 0,
});

interface PortalReportFormProps {
  plans: PortalPlan[];
  reports: DailyReport[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveDailyReportInput, onDone: () => void) => void;
}

/** The student's own daily report against today's rows of the plan (21.04). */
export function PortalReportForm(props: PortalReportFormProps) {
  const [day, setDay] = useState(todayInputDate());
  const found = planDay(props.plans, day);
  const rows = found
    ? found.plan.items
        .map((item, index) => ({ item, index }))
        .filter(row => row.item.day === found.offset)
    : [];
  const existing = props.reports.find(report => report.reportDate === day);
  const [entries, setEntries] = useState<Record<string, ReportEntry>>({});
  const [summary, setSummary] = useState('');
  const [delay, setDelay] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const entryOf = (index: number, minutes: number): ReportEntry =>
    entries[`${day}-${index}`] ??
    existing?.entries.find(entry => entry.itemIndex === index) ??
    blankEntry(index, minutes);

  const change = (
    index: number,
    minutes: number,
    patch: Partial<ReportEntry>
  ) =>
    setEntries(current => ({
      ...current,
      [`${day}-${index}`]: { ...entryOf(index, minutes), ...patch },
    }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setIsSaved(false);
    props.onSubmit(
      {
        reportDate: day,
        entries: rows.map(({ item, index }) => entryOf(index, item.minutes)),
        summary: summary.trim() || existing?.summary || null,
        delayReason: delay.trim() || existing?.delayReason || null,
      },
      () => setIsSaved(true)
    );
  };

  const count = (value: string) => Math.max(0, Number(value) || 0);

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <p className="text-sm text-muted">{TEXT.REPORT_HINT}</p>
      <TextField
        label={TEXT.REPORT_DATE}
        type="date"
        max={todayInputDate()}
        required
        value={day}
        onChange={event => setDay(event.target.value)}
      />
      {rows.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.NO_ITEMS_TODAY}</p>
      ) : null}
      {rows.map(({ item, index }) => {
        const entry = entryOf(index, item.minutes);
        return (
          <fieldset
            key={`${day}-${index}`}
            className="grid gap-2 rounded-md border border-line p-3 sm:grid-cols-5"
          >
            <legend className="px-1 text-sm font-bold">{`${item.subject} · ${item.activity}`}</legend>
            <SelectField
              label={TEXT.STATUS}
              options={STATUS_OPTIONS}
              value={entry.status}
              onChange={event =>
                change(index, item.minutes, {
                  status: event.target.value as PlanItemStatus,
                })
              }
            />
            <TextField
              label={TEXT.STUDY_MINUTES}
              type="number"
              min={0}
              value={String(entry.minutes)}
              onChange={event =>
                change(index, item.minutes, {
                  minutes: count(event.target.value),
                })
              }
            />
            <TextField
              label={TEXT.CORRECT}
              type="number"
              min={0}
              value={String(entry.correct)}
              onChange={event =>
                change(index, item.minutes, {
                  correct: count(event.target.value),
                })
              }
            />
            <TextField
              label={TEXT.WRONG}
              type="number"
              min={0}
              value={String(entry.wrong)}
              onChange={event =>
                change(index, item.minutes, {
                  wrong: count(event.target.value),
                })
              }
            />
            <TextField
              label={TEXT.BLANK}
              type="number"
              min={0}
              value={String(entry.blank)}
              onChange={event =>
                change(index, item.minutes, {
                  blank: count(event.target.value),
                })
              }
            />
          </fieldset>
        );
      })}
      <TextAreaField
        label={TEXT.SUMMARY}
        rows={2}
        value={summary}
        placeholder={existing?.summary ?? undefined}
        onChange={event => setSummary(event.target.value)}
      />
      <TextAreaField
        label={TEXT.DELAY}
        rows={2}
        value={delay}
        placeholder={existing?.delayReason ?? undefined}
        onChange={event => setDelay(event.target.value)}
      />
      {isSaved ? (
        <p role="status" className="text-sm text-good">
          {TEXT.REPORT_SAVED}
        </p>
      ) : null}
      <FormFooter
        label={TEXT.SAVE_REPORT}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
