'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { RecordThreadToggle } from '@/shared/components/record-thread/RecordThreadToggle';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  EDU_PATHS,
  EDU_TEXT as TEXT,
  PLAN_STATUS_LABELS,
  PLAN_STATUS_TONES,
} from '../constants/education-text';
import { usePlanEditor } from '../hooks/usePlanEditor';
import type { PlanItem, StudyPlan } from '../hooks/types';

import { ErrorLine } from './education-ui';
import { emptyItem, PlanItemsEditor } from './PlanItemsEditor';
import { PlanReviewPanel } from './PlanReviewPanel';

const SATURDAY = 6;

/** The next Saturday (the Iranian week starts on Saturday). */
const nextSaturday = (): string => {
  const day = new Date();
  day.setDate(day.getDate() + ((SATURDAY - day.getDay() + 7) % 7));
  return day.toISOString().slice(0, 10);
};

const toIso = (value: string) =>
  value ? new Date(value).toISOString() : undefined;

function PlanSteps({
  plan,
  editor,
}: {
  plan: StudyPlan;
  editor: ReturnType<typeof usePlanEditor>;
}) {
  const router = useRouter();
  const [publishAt, setPublishAt] = useState('');
  const canPublish = !editor.isReviewRequired || editor.isManager;

  if (plan.status === 'published') {
    return (
      <Panel title={TEXT.PUBLISH}>
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-muted">
            {plan.acknowledgedAt
              ? TEXT.ACKED
              : plan.seenAt
                ? TEXT.SEEN
                : TEXT.NOT_SEEN}
          </p>
          {plan.publishAt && new Date(plan.publishAt) > new Date() ? (
            <p>{TEXT.PUBLISH_SCHEDULED(formatDateTime(plan.publishAt))}</p>
          ) : null}
          <ErrorLine text={editor.step.error} />
          <div>
            <Button
              isBusy={editor.step.isBusy}
              onClick={() =>
                editor.step.run({ id: plan.id, step: 'new-version' }, next =>
                  router.push(EDU_PATHS.planOf(next.id))
                )
              }
            >
              {TEXT.NEW_VERSION}
            </Button>
          </div>
        </div>
      </Panel>
    );
  }
  if (plan.status !== 'draft') return null;
  return (
    <Panel title={TEXT.PUBLISH}>
      <div className="flex flex-col gap-3">
        <TextField
          label={TEXT.PUBLISH_AT}
          hint={TEXT.PUBLISH_AT_HINT}
          type="datetime-local"
          value={publishAt}
          onChange={event => setPublishAt(event.target.value)}
        />
        <ErrorLine text={editor.step.error} />
        <div className="flex flex-wrap gap-2">
          {editor.isReviewRequired ? (
            <Button
              variant={canPublish ? 'secondary' : 'primary'}
              isBusy={editor.step.isBusy}
              onClick={() =>
                editor.step.run({
                  id: plan.id,
                  step: 'submit',
                  publishAt: toIso(publishAt),
                })
              }
            >
              {TEXT.SUBMIT}
            </Button>
          ) : null}
          {canPublish ? (
            <Button
              isBusy={editor.step.isBusy}
              onClick={() =>
                editor.step.run({
                  id: plan.id,
                  step: 'publish',
                  publishAt: toIso(publishAt),
                })
              }
            >
              {TEXT.PUBLISH}
            </Button>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}

function PlanForm({
  plan,
  editor,
}: {
  plan: StudyPlan | null;
  editor: ReturnType<typeof usePlanEditor>;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(plan?.title ?? '');
  const [weekStart, setWeekStart] = useState(plan?.weekStart ?? nextSaturday());
  const [items, setItems] = useState<PlanItem[]>(plan?.items ?? [emptyItem()]);
  const [note, setNote] = useState(plan?.note ?? '');
  const [isSaved, setIsSaved] = useState(false);
  const isEditable = !plan || plan.status === 'draft';
  const mutation = plan ? editor.update : editor.create;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setIsSaved(false);
    const content = {
      title: title.trim(),
      weekStart,
      items,
      note: note.trim() || null,
    };
    if (plan) {
      editor.update.run({ ...content, id: plan.id }, () => setIsSaved(true));
    } else if (editor.contacts.selected) {
      editor.create.run(
        { ...content, contactId: editor.contacts.selected.value },
        created => router.replace(EDU_PATHS.planOf(created.id))
      );
    }
  };

  const applyTemplate = (id: string) => {
    const template = editor.templates.find(
      item => (item.id ?? item.name) === id
    );
    if (template) setItems(template.items.map(item => ({ ...item })));
  };

  return (
    <Panel title={TEXT.ITEMS}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        {plan ? null : (
          <SearchSelect
            label={TEXT.STUDENT}
            options={editor.contacts.options}
            selected={editor.contacts.selected}
            emptyText={TEXT.NO_CONTACT}
            onSearch={editor.contacts.setSearch}
            onSelect={editor.contacts.setSelected}
          />
        )}
        <fieldset disabled={!isEditable} className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.TITLE}
            required
            value={title}
            onChange={event => setTitle(event.target.value)}
          />
          <TextField
            label={TEXT.WEEK_START}
            type="date"
            required
            value={weekStart}
            onChange={event => setWeekStart(event.target.value)}
          />
        </fieldset>
        {isEditable && editor.templates.length > 0 ? (
          <SelectField
            label={TEXT.TEMPLATE}
            placeholder={TEXT.NO_TEMPLATE}
            options={editor.templates.map(item => ({
              value: item.id ?? item.name,
              label: item.name,
            }))}
            value=""
            onChange={event => applyTemplate(event.target.value)}
          />
        ) : null}
        <PlanItemsEditor
          items={items}
          isReadOnly={!isEditable}
          onChange={setItems}
        />
        <TextAreaField
          label={TEXT.NOTE}
          rows={2}
          disabled={!isEditable}
          value={note}
          onChange={event => setNote(event.target.value)}
        />
        {isSaved ? (
          <p role="status" className="text-sm text-good">
            {TEXT.SAVED}
          </p>
        ) : null}
        <ErrorLine text={mutation.error} />
        {isEditable ? (
          <div className="flex justify-end">
            <Button
              type="submit"
              isBusy={mutation.isBusy}
              disabled={!plan && !editor.contacts.selected}
            >
              {TEXT.SAVE_DRAFT}
            </Button>
          </div>
        ) : null}
      </form>
    </Panel>
  );
}

/** Write, review and publish a weekly study plan; a published plan only changes by a new version (21.02, 21.11). */
export function PlanEditorPage({ id }: { id: string | null }) {
  const editor = usePlanEditor(id);
  const { plan } = editor;

  if (editor.isLoading) return <LoadingRows />;
  if (editor.hasError) return <ErrorNote text={TEXT.PLAN_LOAD_ERROR} />;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={
          plan
            ? `${plan.contactName ?? TEXT.NO_VALUE} · ${TEXT.VERSION_OF(formatNumber(plan.version))}`
            : TEXT.NEW_PLAN
        }
        actions={
          plan ? (
            <Chip
              label={PLAN_STATUS_LABELS[plan.status]}
              tone={PLAN_STATUS_TONES[plan.status]}
            />
          ) : null
        }
      />
      {plan?.reviewNote ? (
        <p className="rounded-md border border-line bg-warn-soft p-3 text-sm">
          {`${TEXT.REVIEW_NOTE}: ${plan.reviewNote}`}
        </p>
      ) : null}
      <PlanForm
        key={plan ? `${plan.id}-${plan.status}` : 'new'}
        plan={plan}
        editor={editor}
      />
      {plan ? <PlanSteps plan={plan} editor={editor} /> : null}
      {plan?.status === 'in_review' && editor.isManager ? (
        <PlanReviewPanel planId={plan.id} review={editor.review} />
      ) : null}
      {plan ? (
        <RecordThreadToggle
          side="staff"
          relatedType="study_plan"
          relatedId={plan.id}
        />
      ) : null}
    </div>
  );
}
