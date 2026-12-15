'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import {
  BUILDER_TEXT as TEXT,
  FREQUENCY_LABELS,
} from '../constants/report-builder-text';
import {
  useReportEditor,
  valueLabels,
  type ReportEditorState,
} from '../hooks/useReportBuilder';
import { useReportForm } from '../hooks/useReportForm';
import type { ScheduleFrequency } from '../hooks/types';

import { ResultTable } from './ResultTable';
import { ShapeFields } from './ShapeFields';

export const REPORTS_PATH = '/reports/custom';
const linkClass =
  'inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

function EditorForm({ state }: { state: ReportEditorState }) {
  const router = useRouter();
  const form = useReportForm(state.report, state.sources);
  const { values } = form;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.save.run(
      { id: state.report?.id ?? null, body: form.input() },
      saved => router.push(`${REPORTS_PATH}/${saved.id}`)
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.NAME}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.NAME}
            required
            value={values.name}
            onChange={event => form.setName(event.target.value)}
          />
          <TextField
            label={TEXT.DESCRIPTION}
            value={values.description ?? ''}
            onChange={event => form.setDescription(event.target.value)}
          />
        </div>
      </Panel>
      <Panel title={TEXT.SOURCE}>
        <ShapeFields form={form} sources={state.sources} users={state.users} />
      </Panel>
      <Panel title={TEXT.SCHEDULE}>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted">{TEXT.SCHEDULE_HINT}</p>
          <div className="max-w-xs">
            <SelectField
              label={TEXT.FREQUENCY}
              options={Object.entries(FREQUENCY_LABELS).map(
                ([value, label]) => ({ value, label })
              )}
              value={values.frequency}
              onChange={event =>
                form.setFrequency(event.target.value as ScheduleFrequency)
              }
            />
          </div>
          {values.frequency === 'none' ? null : (
            <fieldset className="flex flex-wrap gap-x-4 gap-y-1">
              <legend className="mb-1 text-sm font-bold">
                {TEXT.RECIPIENTS}
              </legend>
              {state.users.map(user => (
                <CheckboxField
                  key={user.value}
                  label={user.label}
                  checked={values.recipientUserIds.includes(user.value)}
                  onChange={() => form.toggleRecipient(user.value)}
                />
              ))}
            </fieldset>
          )}
        </div>
      </Panel>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          isBusy={state.preview.isBusy}
          disabled={!form.isReady}
          onClick={() => state.preview.start(form.shape)}
        >
          {TEXT.PREVIEW}
        </Button>
        {form.isReady ? null : (
          <span className="text-xs text-muted">{TEXT.PICK_COLUMNS}</span>
        )}
      </div>
      {state.preview.error ? <ErrorNote text={state.preview.error} /> : null}
      {state.preview.run ? (
        <Panel title={TEXT.PREVIEW}>
          <ResultTable
            run={state.preview.run}
            caption={TEXT.PREVIEW}
            values={valueLabels(values.source)}
          />
        </Panel>
      ) : null}
      <FormFooter
        label={TEXT.SAVE}
        isSaving={state.save.isBusy}
        error={state.save.error}
      />
    </form>
  );
}

/** Build or change a report without code (13.14). */
export function ReportEditor({ id }: { id: string | null }) {
  const state = useReportEditor(id);
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={id ? TEXT.EDIT_TITLE : TEXT.NEW_TITLE}
        actions={
          <Link href={REPORTS_PATH} className={linkClass}>
            {TEXT.BACK}
          </Link>
        }
      />
      {state.isLoading ? <LoadingRows /> : null}
      {state.hasError ? <ErrorNote text={TEXT.NOT_FOUND} /> : null}
      {!state.isLoading && !state.hasError && state.sources.length > 0 ? (
        <EditorForm key={state.report?.id ?? 'new'} state={state} />
      ) : null}
    </div>
  );
}
