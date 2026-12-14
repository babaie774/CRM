'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { DataTable } from '@/shared/components/base/DataTable';
import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatNumber,
  todayInputDate,
} from '@/shared/utils/format';

import { EDU_TEXT as TEXT } from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type { ExamResult } from '../hooks/types';

type ExamSave = Omit<ExamResult, 'id'> & { contactId: string; examId?: string };

const numberOrNull = (value: string) => (value.trim() ? Number(value) : null);

function ExamForm(props: {
  exam: ExamResult | null;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: Omit<ExamResult, 'id'>) => void;
}) {
  const { exam } = props;
  const [name, setName] = useState(exam?.examName ?? '');
  const [day, setDay] = useState(exam?.takenOn ?? todayInputDate());
  const [score, setScore] = useState(
    exam?.score === null || !exam ? '' : String(exam.score)
  );
  const [level, setLevel] = useState(
    exam?.level === null || !exam ? '' : String(exam.level)
  );
  const [note, setNote] = useState(exam?.note ?? '');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      examName: name.trim(),
      takenOn: day,
      score: numberOrNull(score),
      level: numberOrNull(level),
      note: note.trim() || null,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.EXAM_NAME}
        required
        value={name}
        onChange={event => setName(event.target.value)}
      />
      <TextField
        label={TEXT.DATE}
        type="date"
        required
        value={day}
        onChange={event => setDay(event.target.value)}
      />
      <TextField
        label={TEXT.SCORE}
        type="number"
        min={0}
        max={100}
        step="0.01"
        value={score}
        onChange={event => setScore(event.target.value)}
      />
      <TextField
        label={TEXT.LEVEL}
        type="number"
        min={1}
        value={level}
        onChange={event => setLevel(event.target.value)}
      />
      <TextField
        label={TEXT.NOTE}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

/** Mock and real exam results, newest first (21.03). */
export function StudentExamsPanel(props: {
  contactId: string;
  exams: ExamResult[];
  save: MutationState<ExamSave>;
  remove: MutationState<{ contactId: string; examId: string }>;
}) {
  const [editing, setEditing] = useState<ExamResult | null | 'new'>(null);
  const [deleting, setDeleting] = useState<ExamResult | null>(null);
  const exam = editing === 'new' ? null : editing;
  const show = (value: number | null) =>
    value === null ? TEXT.NO_VALUE : formatNumber(value);

  return (
    <Panel title={TEXT.EXAMS}>
      <div className="mb-3">
        <Button variant="secondary" onClick={() => setEditing('new')}>
          {TEXT.ADD_EXAM}
        </Button>
      </div>
      {props.exams.length === 0 ? <EmptyState text={TEXT.EXAMS_EMPTY} /> : null}
      {props.exams.length > 0 ? (
        <DataTable
          caption={TEXT.EXAMS}
          heads={[
            TEXT.EXAM_NAME,
            TEXT.DATE,
            TEXT.SCORE,
            TEXT.LEVEL,
            TEXT.ACTIONS,
          ]}
          rows={props.exams.map(item => ({
            key: item.id,
            cells: [
              item.examName,
              formatDate(item.takenOn),
              show(item.score),
              show(item.level),
              <span key="actions" className="flex gap-2">
                <Button
                  variant="secondary"
                  aria-label={`${TEXT.EDIT} ${item.examName}`}
                  onClick={() => setEditing(item)}
                >
                  {TEXT.EDIT}
                </Button>
                <Button
                  variant="ghost"
                  aria-label={`${TEXT.DELETE} ${item.examName}`}
                  onClick={() => setDeleting(item)}
                >
                  {TEXT.DELETE}
                </Button>
              </span>,
            ],
          }))}
        />
      ) : null}
      <Modal
        title={exam ? TEXT.EDIT : TEXT.ADD_EXAM}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <ExamForm
          key={exam?.id ?? 'new'}
          exam={exam}
          isSaving={props.save.isBusy}
          error={props.save.error}
          onSubmit={input =>
            props.save.run(
              { ...input, contactId: props.contactId, examId: exam?.id },
              () => setEditing(null)
            )
          }
        />
      </Modal>
      <ConfirmModal
        title={TEXT.DELETE}
        message={TEXT.EXAM_DELETE}
        confirmLabel={TEXT.DELETE}
        isOpen={deleting !== null}
        isBusy={props.remove.isBusy}
        error={props.remove.error}
        onConfirm={() =>
          deleting &&
          props.remove.run(
            { contactId: props.contactId, examId: deleting.id },
            () => setDeleting(null)
          )
        }
        onClose={() => setDeleting(null)}
      />
    </Panel>
  );
}
