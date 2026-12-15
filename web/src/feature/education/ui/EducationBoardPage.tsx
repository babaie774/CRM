'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { StatCard } from '@/shared/components/base/StatCard';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  EDU_PATHS,
  EDU_TEXT as TEXT,
  HEALTH_LABELS,
  HEALTH_REASON_LABELS,
  HEALTH_TONES,
  TIER_LABELS,
} from '../constants/education-text';
import { useEducationBoard } from '../hooks/useEducationBoard';
import type { BoardRow, CommitmentRow } from '../hooks/types';

import { linkClass } from './education-ui';

const percent = (value: number | null) =>
  value === null ? TEXT.NO_VALUE : TEXT.PERCENT(formatNumber(value));

function HealthCell({ row }: { row: BoardRow }) {
  return (
    <span className="flex flex-col items-start gap-1">
      <Chip
        label={HEALTH_LABELS[row.healthLevel]}
        tone={HEALTH_TONES[row.healthLevel]}
      />
      {row.healthReasons.map(reason => (
        <span key={reason} className="text-xs text-muted">
          {HEALTH_REASON_LABELS[reason]}
        </span>
      ))}
    </span>
  );
}

function CommitmentsPanel(props: {
  rows: CommitmentRow[];
  isLoading: boolean;
  range: { from: string; to: string };
  onRange: (part: 'from' | 'to', value: string) => void;
}) {
  return (
    <Panel title={TEXT.COMMITMENTS}>
      <p className="mb-3 text-sm text-muted">{TEXT.COMMITMENTS_HINT}</p>
      <div className="mb-3 flex flex-wrap gap-3">
        <TextField
          label={TEXT.FROM}
          type="month"
          value={props.range.from}
          onChange={event => props.onRange('from', event.target.value)}
        />
        <TextField
          label={TEXT.TO}
          type="month"
          value={props.range.to}
          onChange={event => props.onRange('to', event.target.value)}
        />
      </div>
      {props.isLoading ? <LoadingRows /> : null}
      {!props.isLoading && props.rows.length === 0 ? (
        <EmptyState text={TEXT.BOARD_EMPTY} />
      ) : null}
      {props.rows.length > 0 ? (
        <DataTable
          caption={TEXT.COMMITMENTS}
          heads={[
            TEXT.CASE,
            TEXT.COUNSELOR,
            TEXT.SESSIONS,
            TEXT.FOLLOW_UPS,
            TEXT.KEPT,
          ]}
          rows={props.rows.map(row => ({
            key: row.caseId,
            cells: [
              <Link
                key="case"
                href={EDU_PATHS.caseOf(row.caseId)}
                className={linkClass}
              >
                {row.contactName ?? row.title}
              </Link>,
              row.counselorName ?? TEXT.NO_VALUE,
              TEXT.OF(
                formatNumber(row.givenSessions),
                formatNumber(row.promisedSessions)
              ),
              TEXT.OF(
                formatNumber(row.givenFollowUps),
                formatNumber(row.promisedFollowUps)
              ),
              percent(row.percent),
            ],
          }))}
        />
      ) : null}
    </Panel>
  );
}

/** Who needs attention today, then the promises-kept report (21.13, 22.12). */
export function EducationBoardPage() {
  const page = useEducationBoard();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.BOARD_TITLE} />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label={TEXT.CRITICAL_COUNT}
          value={formatNumber(page.counts.critical)}
          note={
            TEXT.OF(
              formatNumber(page.counts.critical),
              formatNumber(page.counts.active)
            ) +
            ' ' +
            TEXT.CRITICAL_NOTE
          }
          isAlert={page.counts.critical > 0}
        />
        <StatCard
          label={TEXT.AT_RISK_COUNT}
          value={formatNumber(page.counts.atRisk)}
        />
        <StatCard
          label={TEXT.ACTIVE_COUNT}
          value={formatNumber(page.counts.active)}
        />
      </div>
      <section className="relative overflow-x-auto rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.BOARD_LOAD_ERROR} /> : null}
        {!page.isLoading && !page.hasError && page.rows.length === 0 ? (
          <EmptyState text={TEXT.BOARD_EMPTY} />
        ) : null}
        {page.rows.length > 0 ? (
          <DataTable
            caption={TEXT.BOARD_CAPTION}
            heads={[
              TEXT.STUDENT,
              TEXT.HEALTH,
              TEXT.COMPLETION,
              TEXT.STUDY_WEEK,
              TEXT.LAST_REPORT,
              TEXT.SESSIONS_USED,
            ]}
            rows={page.rows.map(row => ({
              key: row.caseId,
              cells: [
                <span key="who" className="flex flex-col">
                  <Link
                    href={EDU_PATHS.studentOf(row.contactId)}
                    className={linkClass}
                  >
                    {row.contactName ?? TEXT.NO_VALUE}
                  </Link>
                  <span className="text-xs text-muted">
                    {`${row.counselorName ?? TEXT.NO_VALUE} · ${TIER_LABELS[row.tier]}`}
                  </span>
                </span>,
                <HealthCell key="health" row={row} />,
                percent(row.completion),
                <span key="study" className="flex flex-col">
                  <span>{`${formatNumber(row.minutesThisWeek)} ${TEXT.MINUTES}`}</span>
                  <span className="text-xs text-muted">
                    {TEXT.LAST_WEEK(formatNumber(row.minutesLastWeek))}
                  </span>
                </span>,
                formatDate(row.lastReportDate),
                TEXT.OF(
                  formatNumber(row.sessionsUsed),
                  formatNumber(row.sessionsPromised)
                ),
              ],
            }))}
          />
        ) : null}
      </section>
      {page.isManager ? (
        <CommitmentsPanel
          rows={page.commitments}
          isLoading={page.commitmentsLoading}
          range={page.range}
          onRange={page.setRange}
        />
      ) : null}
    </div>
  );
}
