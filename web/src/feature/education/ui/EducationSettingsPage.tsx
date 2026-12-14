'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import {
  CASE_TYPE_LABELS,
  EDU_TEXT as TEXT,
} from '../constants/education-text';
import { useEducationSettings } from '../hooks/useEducationSettings';
import type { CaseType, EducationSettings, PlanTemplate } from '../hooks/types';

import { lines, toNumber } from './education-ui';
import { emptyItem, PlanItemsEditor } from './PlanItemsEditor';

const CASE_TYPES = Object.keys(CASE_TYPE_LABELS) as CaseType[];

function SettingsForm(props: {
  initial: EducationSettings;
  isSaving: boolean;
  isSaved: boolean;
  error?: string;
  onSubmit: (input: EducationSettings) => void;
}) {
  const { initial } = props;
  const [days, setDays] = useState(String(initial.missingReportDays));
  const [isReview, setIsReview] = useState(initial.isPlanReviewRequired);
  const [checklist, setChecklist] = useState(initial.checklistItems.join('\n'));
  const [intake, setIntake] = useState<Record<CaseType, string>>(
    Object.fromEntries(
      CASE_TYPES.map(type => [
        type,
        (initial.intakeTemplates[type] ?? []).join('\n'),
      ])
    ) as Record<CaseType, string>
  );
  const [templates, setTemplates] = useState<PlanTemplate[]>(
    initial.planTemplates
  );

  const changeTemplate = (index: number, patch: Partial<PlanTemplate>) =>
    setTemplates(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...patch } : row))
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      missingReportDays: toNumber(days, initial.missingReportDays),
      isPlanReviewRequired: isReview,
      checklistItems: lines(checklist),
      intakeTemplates: Object.fromEntries(
        CASE_TYPES.map(type => [type, lines(intake[type])])
      ),
      planTemplates: templates.filter(row => row.name.trim()),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Panel title={TEXT.SETTINGS_TITLE}>
        <div className="flex flex-col gap-3">
          <TextField
            label={TEXT.MISSING_DAYS}
            type="number"
            min={1}
            value={days}
            onChange={event => setDays(event.target.value)}
          />
          <CheckboxField
            label={TEXT.REVIEW_REQUIRED}
            checked={isReview}
            onChange={setIsReview}
          />
          <TextAreaField
            label={TEXT.CHECKLIST_ITEMS}
            rows={4}
            value={checklist}
            onChange={event => setChecklist(event.target.value)}
          />
          {CASE_TYPES.map(type => (
            <TextAreaField
              key={type}
              label={TEXT.INTAKE_OF(CASE_TYPE_LABELS[type])}
              rows={3}
              value={intake[type]}
              onChange={event =>
                setIntake(current => ({
                  ...current,
                  [type]: event.target.value,
                }))
              }
            />
          ))}
        </div>
      </Panel>
      <Panel title={TEXT.TEMPLATES}>
        <div className="flex flex-col gap-4">
          {templates.map((template, index) => (
            <div
              key={template.id ?? index}
              className="flex flex-col gap-3 rounded-md border border-line p-3"
            >
              <div className="flex flex-wrap items-end justify-between gap-2">
                <TextField
                  label={TEXT.TEMPLATE_NAME}
                  value={template.name}
                  onChange={event =>
                    changeTemplate(index, { name: event.target.value })
                  }
                />
                <Button
                  variant="ghost"
                  aria-label={`${TEXT.REMOVE_TEMPLATE} ${template.name}`}
                  onClick={() =>
                    setTemplates(rows => rows.filter((_, at) => at !== index))
                  }
                >
                  {TEXT.REMOVE_TEMPLATE}
                </Button>
              </div>
              <PlanItemsEditor
                items={template.items}
                onChange={items => changeTemplate(index, { items })}
              />
            </div>
          ))}
          <div>
            <Button
              variant="secondary"
              onClick={() =>
                setTemplates(rows => [
                  ...rows,
                  { name: '', items: [emptyItem()] },
                ])
              }
            >
              {TEXT.ADD_TEMPLATE}
            </Button>
          </div>
        </div>
      </Panel>
      {props.isSaved ? (
        <p role="status" className="text-sm text-good">
          {TEXT.SAVED}
        </p>
      ) : null}
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

export function EducationSettingsPage() {
  const page = useEducationSettings();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.SETTINGS_TITLE} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.SETTINGS_LOAD_ERROR} /> : null}
      {page.settings ? (
        <SettingsForm
          initial={page.settings}
          isSaving={page.save.isBusy}
          isSaved={page.isSaved}
          error={page.save.error}
          onSubmit={input => page.save.run(input)}
        />
      ) : null}
    </div>
  );
}
