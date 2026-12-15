'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  EDU_TEXT as TEXT,
  ITEM_STATUS_LABELS,
} from '../constants/education-text';
import { useDailyReports } from '../hooks/useDailyReports';
import type { DailyReport } from '../hooks/types';

function FeedbackForm(props: {
  report: DailyReport;
  isSaving: boolean;
  error?: string;
  onSubmit: (feedback: string) => void;
}) {
  const [text, setText] = useState(props.report.feedback ?? '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit(text.trim());
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextAreaField
        label={TEXT.FEEDBACK}
        required
        rows={4}
        value={text}
        onChange={event => setText(event.target.value)}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

function ReportCard({
  report,
  onFeedback,
}: {
  report: DailyReport;
  onFeedback: () => void;
}) {
  const tests = report.testCount;
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold">{`${report.contactName ?? TEXT.NO_VALUE} · ${formatDate(report.reportDate)}`}</span>
        <Button
          variant={report.feedback ? 'secondary' : 'primary'}
          aria-label={`${TEXT.GIVE_FEEDBACK} ${report.contactName ?? ''} ${formatDate(report.reportDate)}`}
          onClick={onFeedback}
        >
          {report.feedback ? TEXT.EDIT : TEXT.GIVE_FEEDBACK}
        </Button>
      </div>
      <p className="text-muted">
        {`${TEXT.STUDY} ${formatNumber(report.studyMinutes)} ${TEXT.MINUTES} · ${TEXT.TESTS} ${TEXT.CORRECT_OF(formatNumber(report.correctCount), formatNumber(tests))}`}
        {report.author === 'staff' ? ` · ${TEXT.AUTHOR_STAFF}` : ''}
      </p>
      {report.entries.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {report.entries.map(entry => (
            <li
              key={entry.itemIndex}
              className="rounded-md bg-page px-2 py-1 text-xs"
            >
              {`${entry.itemIndex + 1}: ${ITEM_STATUS_LABELS[entry.status]} · ${formatNumber(entry.minutes)} ${TEXT.MINUTES}`}
            </li>
          ))}
        </ul>
      ) : null}
      {report.summary ? <p>{report.summary}</p> : null}
      {report.delayReason ? (
        <p className="text-warn">{`${TEXT.DELAY}: ${report.delayReason}`}</p>
      ) : null}
      {report.feedback ? (
        <p className="rounded-md bg-info-soft p-2 text-info">{`${TEXT.FEEDBACK} (${report.feedbackByName ?? TEXT.NO_VALUE}): ${report.feedback}`}</p>
      ) : null}
    </li>
  );
}

/** Daily study reports from the portal and the counselor's feedback (21.04, 21.05). */
export function DailyReportsPage() {
  const page = useDailyReports();
  const [target, setTarget] = useState<DailyReport | null>(null);
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.REPORTS_TITLE} />
      <div className="flex flex-wrap items-end gap-3">
        <TextField
          label={TEXT.FROM}
          type="date"
          value={page.filter.from ?? ''}
          onChange={event =>
            page.set({ from: event.target.value || undefined })
          }
        />
        <TextField
          label={TEXT.TO}
          type="date"
          value={page.filter.to ?? ''}
          onChange={event => page.set({ to: event.target.value || undefined })}
        />
        <CheckboxField
          label={TEXT.NO_FEEDBACK_ONLY}
          checked={Boolean(page.filter.hasNoFeedback)}
          onChange={isChecked =>
            page.set({ open: isChecked ? '1' : undefined })
          }
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.REPORTS_LOAD_ERROR} /> : null}
      {page.result && items.length === 0 ? (
        <EmptyState text={TEXT.REPORTS_EMPTY} />
      ) : null}
      <ul className="flex flex-col gap-3">
        {items.map(report => (
          <ReportCard
            key={report.id}
            report={report}
            onFeedback={() => setTarget(report)}
          />
        ))}
      </ul>
      {page.result ? (
        <Pagination
          page={page.filter.page}
          limit={page.result.limit}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
      <Modal
        title={TEXT.FEEDBACK}
        isOpen={target !== null}
        onClose={() => setTarget(null)}
      >
        {target ? (
          <FeedbackForm
            key={target.id}
            report={target}
            isSaving={page.feedback.isBusy}
            error={page.feedback.error}
            onSubmit={feedback =>
              page.feedback.run({ id: target.id, feedback }, () =>
                setTarget(null)
              )
            }
          />
        ) : null}
      </Modal>
    </div>
  );
}
