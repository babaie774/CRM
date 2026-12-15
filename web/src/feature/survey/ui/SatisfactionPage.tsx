'use client';

import Link from 'next/link';

import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import { Panel } from '@/shared/components/base/Panel';
import { StatCard } from '@/shared/components/base/StatCard';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  PERIOD_DAYS,
  SCORE_VALUES,
  SURVEY_TEXT as TEXT,
  TRIGGER_LABELS,
} from '../constants/survey-text';
import { useSurveyReport } from '../hooks/useSurvey';

const PAGE_SIZE = 20;
const PERCENT = 100;

const average = (value: number | null): string =>
  value === null ? TEXT.NONE : formatNumber(Math.round(value * 10) / 10);

/** What customers said after a purchase, visit or ticket (20.11). */
export function SatisfactionPage() {
  const report = useSurveyReport();
  const summary = report.summary;
  const most = Math.max(1, ...(summary?.scoreCounts ?? []));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.REPORT_TITLE}
        actions={
          <Link
            href="/settings/survey"
            className="inline-flex min-h-9 items-center text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {TEXT.SETTINGS_LINK}
          </Link>
        }
      />
      <div className="max-w-xs">
        <SelectField
          label={TEXT.PERIOD}
          options={PERIOD_DAYS.map(days => ({
            value: String(days),
            label: TEXT.DAYS(formatNumber(days)),
          }))}
          value={String(report.days)}
          onChange={event => report.setDays(Number(event.target.value))}
        />
      </div>
      {report.isLoading ? <LoadingRows /> : null}
      {report.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {summary ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label={TEXT.SENT} value={formatNumber(summary.sent)} />
            <StatCard
              label={TEXT.ANSWERED}
              value={formatNumber(summary.answered)}
            />
            <StatCard
              label={TEXT.ANSWER_RATE}
              value={COMMON_TEXT.PERCENT(
                formatNumber(
                  summary.sent
                    ? Math.round((summary.answered / summary.sent) * PERCENT)
                    : 0
                )
              )}
            />
            <StatCard
              label={TEXT.AVERAGE}
              value={average(summary.averageScore)}
            />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            <Panel title={TEXT.SCORES}>
              <ul className="flex flex-col gap-2">
                {SCORE_VALUES.map(score => {
                  const count = summary.scoreCounts[score - 1] ?? 0;
                  return (
                    <li key={score} className="flex items-center gap-2 text-sm">
                      <span className="w-20 shrink-0">
                        {TEXT.SCORE_ROW(formatNumber(score))}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-3 rounded bg-accent"
                        style={{ width: `${(count / most) * PERCENT}%` }}
                      />
                      <span>{formatNumber(count)}</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>
            <Panel title={TEXT.BY_TRIGGER}>
              <DataTable
                caption={TEXT.BY_TRIGGER}
                heads={[TEXT.KIND, TEXT.ANSWERED, TEXT.AVERAGE]}
                rows={summary.byTrigger.map(row => ({
                  key: row.trigger,
                  cells: [
                    TRIGGER_LABELS[row.trigger],
                    formatNumber(row.answered),
                    average(row.averageScore),
                  ],
                }))}
              />
            </Panel>
          </div>
        </>
      ) : null}
      <Panel title={TEXT.ANSWERS}>
        {!report.isLoading && report.answers.length === 0 ? (
          <EmptyState text={TEXT.EMPTY} />
        ) : (
          <DataTable
            caption={TEXT.ANSWERS}
            heads={[TEXT.CONTACT, TEXT.SCORE, TEXT.COMMENT, TEXT.KIND, TEXT.AT]}
            rows={report.answers.map(answer => ({
              key: answer.id,
              cells: [
                <Link
                  key="contact"
                  href={`/contacts/${answer.contactId}`}
                  className="text-accent underline-offset-4 hover:underline"
                >
                  {answer.contactName ?? TEXT.NONE}
                </Link>,
                formatNumber(answer.score),
                <span key="comment" className="whitespace-normal">
                  {answer.comment ?? TEXT.NONE}
                </span>,
                TRIGGER_LABELS[answer.trigger],
                formatDateTime(answer.answeredAt),
              ],
            }))}
          />
        )}
        <Pagination
          page={report.page}
          limit={PAGE_SIZE}
          total={report.total}
          onChange={report.setPage}
        />
      </Panel>
    </div>
  );
}
