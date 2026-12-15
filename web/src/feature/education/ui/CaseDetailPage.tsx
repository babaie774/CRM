'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/shared/utils/format';

import {
  CASE_STATUS_LABELS,
  CASE_STATUS_TONES,
  CASE_TYPE_LABELS,
  EDU_PATHS,
  EDU_TEXT as TEXT,
  EVENT_LABELS,
  TIER_LABELS,
} from '../constants/education-text';
import { useCaseDetail } from '../hooks/useCaseDetail';
import type { CaseEvent } from '../hooks/types';

import {
  ACTION_LABELS,
  CaseActionForm,
  type CaseActionKind,
} from './CaseActionForm';
import { CaseChecklistPanel } from './CaseChecklistPanel';
import { CaseGoalsPanel } from './CaseGoalsPanel';
import { CaseServicesPanel } from './CaseServicesPanel';
import { ErrorLine, Facts, linkClass } from './education-ui';

const MANAGER_ACTIONS: CaseActionKind[] = [
  'transfer',
  'renew',
  'tier',
  'close',
];

const checklistLine = (event: CaseEvent): string | null => {
  const items = event.data.items;
  if (!Array.isArray(items)) return null;
  return items
    .map(item => {
      const mark = item as { label?: string; isDone?: boolean };
      return `${mark.isDone ? '✓' : '✗'} ${mark.label ?? ''}`;
    })
    .join(COMMON_TEXT.LIST_SEPARATOR);
};

function HistoryPanel({ events }: { events: CaseEvent[] }) {
  return (
    <Panel title={TEXT.HISTORY}>
      {events.length === 0 ? <EmptyState text={TEXT.HISTORY_EMPTY} /> : null}
      <ol className="flex flex-col gap-2 text-sm">
        {events.map(event => (
          <li
            key={event.id}
            className="border-b border-line pb-2 last:border-b-0"
          >
            <p className="font-bold">{EVENT_LABELS[event.kind]}</p>
            <p className="text-xs text-muted">
              {`${event.userName ?? TEXT.NO_VALUE} · ${formatDateTime(event.createdAt)}`}
            </p>
            {event.note ? <p>{event.note}</p> : null}
            {event.kind === 'checklist' ? (
              <p className="text-muted">{checklistLine(event)}</p>
            ) : null}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function CaseDetailPage({ id }: { id: string }) {
  const page = useCaseDetail(id);
  const [action, setAction] = useState<CaseActionKind | null>(null);
  const { file } = page;

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !file) return <ErrorNote text={TEXT.CASE_LOAD_ERROR} />;

  const isOpen = file.status !== 'closed';
  const actions: CaseActionKind[] = [
    ...(page.isManager ? MANAGER_ACTIONS.filter(kind => kind !== 'close') : []),
    ...(file.status === 'active' ? (['suspend'] as CaseActionKind[]) : []),
    ...(page.isManager ? (['close'] as CaseActionKind[]) : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`${file.contactName ?? TEXT.NO_VALUE} · ${file.title}`}
        actions={
          <Link
            href={EDU_PATHS.studentOf(file.contactId)}
            className={linkClass}
          >
            {TEXT.STUDENT_RECORD}
          </Link>
        }
      />
      <ErrorLine text={page.action.error} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={TEXT.CASE}>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <Chip
                label={CASE_STATUS_LABELS[file.status]}
                tone={CASE_STATUS_TONES[file.status]}
              />
              <Chip
                label={TIER_LABELS[file.tier]}
                tone={file.tier === 'vip' ? 'info' : 'neutral'}
              />
            </div>
            <Facts
              items={[
                [TEXT.TYPE, CASE_TYPE_LABELS[file.caseType]],
                [
                  TEXT.PER_MONTH,
                  TEXT.QUOTA(
                    formatNumber(file.sessionsPerMonth),
                    formatNumber(file.followUpsPerMonth)
                  ),
                ],
                [TEXT.START, formatDate(file.startsOn)],
                [TEXT.END, formatDate(file.endsOn)],
                [TEXT.COUNSELOR, file.counselorName ?? TEXT.NO_VALUE],
                [TEXT.ASSISTANT, file.assistantName ?? TEXT.NONE],
                [TEXT.SUPERVISOR, file.supervisorName ?? TEXT.NONE],
              ]}
            />
            {file.suspendedUntil ? (
              <p className="text-sm text-warn">
                {TEXT.SUSPENDED_UNTIL(formatDate(file.suspendedUntil))}
              </p>
            ) : null}
            {file.closeReason ? (
              <p className="text-sm text-muted">
                {TEXT.CLOSED_BECAUSE(file.closeReason)}
              </p>
            ) : null}
            {isOpen ? (
              <div className="flex flex-wrap gap-2">
                {file.status === 'suspended' ? (
                  <Button
                    isBusy={page.action.isBusy}
                    onClick={() => page.action.run({ id, kind: 'resume' })}
                  >
                    {TEXT.RESUME}
                  </Button>
                ) : null}
                {actions.map(kind => (
                  <Button
                    key={kind}
                    variant={kind === 'close' ? 'danger' : 'secondary'}
                    onClick={() => setAction(kind)}
                  >
                    {ACTION_LABELS[kind]}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        </Panel>
        <Panel title={TEXT.INTAKE}>
          {Object.keys(file.intake).length === 0 ? (
            <EmptyState text={TEXT.NO_VALUE} />
          ) : (
            <Facts items={Object.entries(file.intake)} />
          )}
        </Panel>
      </div>
      <CaseServicesPanel
        caseId={id}
        isOpen={isOpen}
        services={page.services}
        usage={page.usage}
        add={page.addService}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <CaseGoalsPanel
          caseId={id}
          isOpen={isOpen}
          goals={page.goals}
          users={page.users}
          save={page.saveGoal}
        />
        {isOpen ? (
          <CaseChecklistPanel
            caseId={id}
            items={page.checklistItems}
            save={page.checklist}
          />
        ) : null}
      </div>
      <HistoryPanel events={page.events} />
      <Modal
        title={action ? ACTION_LABELS[action] : ''}
        isOpen={action !== null}
        onClose={() => setAction(null)}
      >
        {action ? (
          <CaseActionForm
            key={action}
            kind={action}
            file={file}
            users={page.users}
            isSaving={page.action.isBusy}
            error={page.action.error}
            onSubmit={body =>
              page.action.run({ id, kind: action, body }, () => setAction(null))
            }
          />
        ) : null}
      </Modal>
    </div>
  );
}
