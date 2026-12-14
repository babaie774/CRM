'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import {
  formatDateTime,
  formatNumber,
  formatTomans,
} from '@/shared/utils/format';

import {
  LEAD_CHANNEL_LABELS,
  LEAD_DETAIL_TEXT,
  LEAD_QUALITY_LABELS,
  LEAD_READINESS_LABELS,
  LEAD_STATUS_LABELS,
  LEAD_STATUS_TONES,
  LEAD_TIMEFRAME_LABELS,
  LEADS_TEXT,
} from '../constants/leads-text';
import { useLeadDetail } from '../hooks/useLeadDetail';

import { LeadAssignForm } from './LeadAssignForm';
import { LeadEditForm } from './LeadEditForm';
import { LeadHistory } from './LeadHistory';
import { LeadStatusForm } from './LeadStatusForm';

type Dialog = 'edit' | 'status' | 'assign' | null;

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-left">{value}</dd>
    </div>
  );
}

const orNone = (value: string | null | undefined): string =>
  value || LEAD_DETAIL_TEXT.NONE;

export function LeadDetail({ id }: { id: string }) {
  const detail = useLeadDetail(id);
  const [dialog, setDialog] = useState<Dialog>(null);
  const lead = detail.lead;
  const close = () => setDialog(null);

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !lead)
    return <ErrorNote text={LEAD_DETAIL_TEXT.LOAD_ERROR} />;

  const utm = lead.utm
    ? [lead.utm.source, lead.utm.medium, lead.utm.campaign]
        .filter(Boolean)
        .join(' / ')
    : '';

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/leads"
        className="inline-flex min-h-6 w-fit items-center text-sm text-muted hover:underline"
      >
        {LEAD_DETAIL_TEXT.BACK}
      </Link>
      <PageHeader
        title={lead.contactName ?? LEADS_TEXT.TITLE}
        actions={
          <>
            {detail.canTake ? (
              <Button isBusy={detail.isAssigning} onClick={detail.take}>
                {LEAD_DETAIL_TEXT.TAKE}
              </Button>
            ) : null}
            {detail.isManager ? (
              <Button variant="secondary" onClick={() => setDialog('assign')}>
                {LEAD_DETAIL_TEXT.ASSIGN}
              </Button>
            ) : null}
            <Button variant="secondary" onClick={() => setDialog('status')}>
              {LEAD_DETAIL_TEXT.CHANGE_STATUS}
            </Button>
            <Button onClick={() => setDialog('edit')}>
              {LEAD_DETAIL_TEXT.EDIT}
            </Button>
          </>
        }
      />
      {detail.assignError && dialog === null ? (
        <ErrorNote text={detail.assignError} />
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={LEAD_DETAIL_TEXT.INFO}>
          <div className="mb-3 flex flex-wrap gap-1">
            <Chip
              label={LEAD_STATUS_LABELS[lead.status]}
              tone={LEAD_STATUS_TONES[lead.status]}
            />
            <Chip label={LEAD_QUALITY_LABELS[lead.quality]} tone="neutral" />
            {lead.isReturning ? (
              <Chip label={LEADS_TEXT.RETURNING} tone="info" />
            ) : null}
          </div>
          <dl>
            <InfoRow
              label={LEAD_DETAIL_TEXT.CONTACT}
              value={
                <Link
                  href={`/contacts/${lead.contactId}`}
                  className="inline-flex min-h-6 items-center hover:underline"
                >
                  {orNone(lead.contactName)}
                </Link>
              }
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.CHANNEL}
              value={LEAD_CHANNEL_LABELS[lead.channel]}
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.SOURCE}
              value={orNone(lead.source)}
            />
            {lead.campaignId ? (
              <InfoRow
                label={LEAD_DETAIL_TEXT.CAMPAIGN}
                value={orNone(detail.campaignName)}
              />
            ) : null}
            {utm ? <InfoRow label={LEAD_DETAIL_TEXT.UTM} value={utm} /> : null}
            {lead.referrerName ? (
              <InfoRow
                label={LEAD_DETAIL_TEXT.REFERRER}
                value={lead.referrerName}
              />
            ) : null}
            <InfoRow
              label={LEAD_DETAIL_TEXT.OWNER}
              value={orNone(lead.ownerName)}
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.ASSIGNED_AT}
              value={
                lead.assignedAt
                  ? formatDateTime(lead.assignedAt)
                  : LEAD_DETAIL_TEXT.NONE
              }
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.FIRST_RESPONSE}
              value={
                lead.firstResponseAt
                  ? formatDateTime(lead.firstResponseAt)
                  : LEAD_DETAIL_TEXT.NOT_YET
              }
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.SCORE}
              value={`${formatNumber(lead.score)} (${LEAD_DETAIL_TEXT.SCORE_NOTE(
                lead.manualScore === null
                  ? LEAD_DETAIL_TEXT.NONE
                  : formatNumber(lead.manualScore),
                formatNumber(lead.autoScore)
              )})`}
            />
            {lead.status === 'lost' ? (
              <InfoRow
                label={LEAD_DETAIL_TEXT.LOST_REASON}
                value={[lead.lostReason, lead.lostNote]
                  .filter(Boolean)
                  .join(' · ')}
              />
            ) : null}
          </dl>
          {!lead.firstResponseAt ? (
            <p className="mt-3 text-xs text-muted">
              {LEAD_DETAIL_TEXT.LOG_CALL_HINT}
            </p>
          ) : null}
        </Panel>
        <Panel title={LEAD_DETAIL_TEXT.NEEDS}>
          <dl>
            <InfoRow
              label={LEAD_DETAIL_TEXT.TOPIC}
              value={orNone(lead.topic)}
            />
            <InfoRow label={LEAD_DETAIL_TEXT.CITY} value={orNone(lead.city)} />
            <InfoRow
              label={LEAD_DETAIL_TEXT.BUDGET}
              value={
                lead.budget === null
                  ? LEAD_DETAIL_TEXT.NONE
                  : formatTomans(lead.budget)
              }
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.TIMEFRAME}
              value={
                lead.timeframe
                  ? LEAD_TIMEFRAME_LABELS[lead.timeframe]
                  : LEAD_DETAIL_TEXT.NONE
              }
            />
            <InfoRow
              label={LEAD_DETAIL_TEXT.READINESS}
              value={
                lead.readiness
                  ? LEAD_READINESS_LABELS[lead.readiness]
                  : LEAD_DETAIL_TEXT.NONE
              }
            />
          </dl>
          <h3 className="mt-3 text-sm font-bold">{LEAD_DETAIL_TEXT.NEED}</h3>
          <p className="text-sm whitespace-pre-line">{orNone(lead.need)}</p>
          <h3 className="mt-3 text-sm font-bold">
            {LEAD_DETAIL_TEXT.OBJECTIONS}
          </h3>
          {lead.objections.length ? (
            <ul className="mt-1 flex flex-wrap gap-1">
              {lead.objections.map(item => (
                <li key={item}>
                  <Chip label={item} tone="warn" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm">{LEAD_DETAIL_TEXT.NONE}</p>
          )}
        </Panel>
      </div>
      <LeadHistory entries={detail.history} />
      <Modal
        title={LEAD_DETAIL_TEXT.EDIT}
        isOpen={dialog === 'edit'}
        onClose={close}
      >
        <LeadEditForm
          lead={lead}
          isSaving={detail.isSaving}
          error={detail.saveError}
          onSubmit={values => detail.save(values, close)}
        />
      </Modal>
      <Modal
        title={LEAD_DETAIL_TEXT.CHANGE_STATUS}
        isOpen={dialog === 'status'}
        onClose={close}
      >
        <LeadStatusForm
          current={lead.status}
          reasonOptions={detail.reasonOptions}
          isSaving={detail.isChangingStatus}
          error={detail.statusError}
          onSubmit={input => detail.changeStatus(input, close)}
        />
      </Modal>
      <Modal
        title={LEAD_DETAIL_TEXT.ASSIGN}
        isOpen={dialog === 'assign'}
        onClose={close}
      >
        <LeadAssignForm
          currentUserId={lead.ownerUserId}
          users={detail.users}
          isSaving={detail.isAssigning}
          error={detail.assignError}
          onSubmit={input => detail.assignTo(input, close)}
        />
      </Modal>
    </div>
  );
}
