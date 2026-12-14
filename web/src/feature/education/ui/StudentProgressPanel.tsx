'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDate } from '@/shared/utils/format';

import { EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type { ProgressReport } from '../hooks/types';

type ProgressInput = Pick<
  ProgressReport,
  'title' | 'summary' | 'recommendations' | 'isPublished'
>;
type ProgressSave = ProgressInput & { contactId: string; reportId?: string };

function ProgressForm(props: {
  report: ProgressReport | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: ProgressInput) => void;
}) {
  const { report } = props;
  const [title, setTitle] = useState(report?.title ?? '');
  const [summary, setSummary] = useState(report?.summary ?? '');
  const [tips, setTips] = useState(report?.recommendations ?? '');
  const [isPublished, setIsPublished] = useState(report?.isPublished ?? false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      title: title.trim(),
      summary: summary.trim(),
      recommendations: tips.trim() || null,
      isPublished,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.TITLE}
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <TextAreaField
        label={TEXT.SUMMARY}
        required
        rows={4}
        value={summary}
        onChange={event => setSummary(event.target.value)}
      />
      <TextAreaField
        label={TEXT.RECOMMENDATIONS}
        rows={3}
        value={tips}
        onChange={event => setTips(event.target.value)}
      />
      <CheckboxField
        label={TEXT.IS_PUBLISHED}
        checked={isPublished}
        onChange={setIsPublished}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

/** Progress reports written for the parents; shown in the portal once published (21.12). */
export function StudentProgressPanel(props: {
  contactId: string;
  reports: ProgressReport[];
  save: MutationState<ProgressSave>;
}) {
  const [editing, setEditing] = useState<ProgressReport | null | 'new'>(null);
  const report = editing === 'new' ? null : editing;

  return (
    <Panel title={TEXT.PROGRESS}>
      <div className="mb-3">
        <Button variant="secondary" onClick={() => setEditing('new')}>
          {TEXT.ADD_PROGRESS}
        </Button>
      </div>
      {props.reports.length === 0 ? (
        <EmptyState text={TEXT.PROGRESS_EMPTY} />
      ) : null}
      <ul className="divide-y divide-line text-sm">
        {props.reports.map(item => (
          <li
            key={item.id}
            className="flex flex-wrap items-start justify-between gap-2 py-2"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-bold">{item.title}</span>
              <span className="text-xs text-muted">
                {formatDate(item.publishedAt ?? item.createdAt)}
              </span>
              <span className="whitespace-pre-line">{item.summary}</span>
            </div>
            <span className="flex items-center gap-2">
              <Chip
                label={item.isPublished ? TEXT.PUBLISHED : TEXT.UNPUBLISHED}
                tone={item.isPublished ? 'good' : 'neutral'}
              />
              <Button
                variant="secondary"
                aria-label={`${TEXT.EDIT} ${item.title}`}
                onClick={() => setEditing(item)}
              >
                {TEXT.EDIT}
              </Button>
            </span>
          </li>
        ))}
      </ul>
      <Modal
        title={report ? TEXT.EDIT : TEXT.ADD_PROGRESS}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <ProgressForm
          key={report?.id ?? 'new'}
          report={report}
          isSaving={props.save.isBusy}
          error={props.save.error}
          onSubmit={input =>
            props.save.run(
              { ...input, contactId: props.contactId, reportId: report?.id },
              () => setEditing(null)
            )
          }
        />
      </Modal>
    </Panel>
  );
}
