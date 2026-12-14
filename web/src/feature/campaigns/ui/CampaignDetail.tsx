'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { StatCard } from '@/shared/components/base/StatCard';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber, formatTomans } from '@/shared/utils/format';

import {
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_DETAIL_TEXT,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_TONES,
  CAMPAIGNS_TEXT,
} from '../constants/campaigns-text';
import { useCampaignDetail } from '../hooks/useCampaignDetail';
import { toFormValues } from '../utils/campaign-form.utils';

import { CampaignCosts } from './CampaignCosts';
import { CampaignForm } from './CampaignForm';
import { COMMON_TEXT } from '@/shared/constants/common-text';

type Dialog = 'edit' | 'delete' | null;

const PERCENT = 100;

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 py-1 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="text-end">{value}</dd>
    </div>
  );
}

const moneyOrNone = (value: number | null) =>
  value === null ? CAMPAIGNS_TEXT.NO_DATA : formatTomans(value);

const percentOrNone = (rate: number | null) =>
  rate === null
    ? CAMPAIGNS_TEXT.NO_DATA
    : COMMON_TEXT.PERCENT(formatNumber(Math.round(rate * PERCENT)));

export function CampaignDetail({ id }: { id: string }) {
  const detail = useCampaignDetail(id);
  const router = useRouter();
  const [dialog, setDialog] = useState<Dialog>(null);
  const campaign = detail.campaign;
  const close = () => setDialog(null);

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !campaign)
    return <ErrorNote text={CAMPAIGN_DETAIL_TEXT.LOAD_ERROR} />;

  const period = [campaign.startsOn, campaign.endsOn]
    .map(date => (date ? formatDate(date) : CAMPAIGNS_TEXT.NO_DATA))
    .join(CAMPAIGN_DETAIL_TEXT.PERIOD_JOIN);

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/campaigns"
        className="inline-flex min-h-6 w-fit items-center text-sm text-muted hover:underline"
      >
        {CAMPAIGN_DETAIL_TEXT.BACK}
      </Link>
      <PageHeader
        title={campaign.name}
        actions={
          detail.isManager ? (
            <>
              <Button variant="secondary" onClick={() => setDialog('delete')}>
                {CAMPAIGN_DETAIL_TEXT.DELETE}
              </Button>
              <Button onClick={() => setDialog('edit')}>
                {CAMPAIGN_DETAIL_TEXT.EDIT}
              </Button>
            </>
          ) : null
        }
      />
      <section
        aria-label={CAMPAIGN_DETAIL_TEXT.FIGURES}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          label={CAMPAIGNS_TEXT.SPENT}
          value={formatTomans(campaign.spent)}
          note={
            campaign.budget === null
              ? CAMPAIGN_DETAIL_TEXT.NO_BUDGET
              : CAMPAIGN_DETAIL_TEXT.SPENT_NOTE(formatTomans(campaign.budget))
          }
          isAlert={campaign.budget !== null && campaign.spent > campaign.budget}
        />
        <StatCard
          label={CAMPAIGNS_TEXT.LEADS}
          value={formatNumber(campaign.leads)}
          note={CAMPAIGN_DETAIL_TEXT.LEADS_NOTE(
            formatNumber(campaign.validLeads)
          )}
        />
        <StatCard
          label={CAMPAIGNS_TEXT.CUSTOMERS}
          value={formatNumber(campaign.customers)}
          note={CAMPAIGN_DETAIL_TEXT.CUSTOMERS_NOTE(
            percentOrNone(campaign.conversionRate)
          )}
        />
        <StatCard
          label={CAMPAIGNS_TEXT.CPL}
          value={moneyOrNone(campaign.costPerLead)}
          note={`${CAMPAIGNS_TEXT.CAC}: ${moneyOrNone(campaign.costPerCustomer)}`}
        />
      </section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title={CAMPAIGN_DETAIL_TEXT.INFO}>
          <div className="mb-3">
            <Chip
              label={CAMPAIGN_STATUS_LABELS[campaign.status]}
              tone={CAMPAIGN_STATUS_TONES[campaign.status]}
            />
          </div>
          <dl>
            <InfoRow
              label={CAMPAIGNS_TEXT.CHANNEL}
              value={CAMPAIGN_CHANNEL_LABELS[campaign.channel]}
            />
            <InfoRow label={CAMPAIGN_DETAIL_TEXT.PERIOD} value={period} />
            <InfoRow
              label={CAMPAIGNS_TEXT.AUDIENCE}
              value={campaign.targetAudience ?? CAMPAIGNS_TEXT.NO_DATA}
            />
            <InfoRow
              label={CAMPAIGNS_TEXT.UTM}
              value={
                <span dir="ltr">
                  {campaign.utmCampaign ?? CAMPAIGNS_TEXT.NO_DATA}
                </span>
              }
            />
          </dl>
          {campaign.notes ? (
            <p className="mt-3 text-sm whitespace-pre-line">{campaign.notes}</p>
          ) : null}
          <Link
            href={`/leads?campaign=${campaign.id}`}
            className="mt-3 inline-flex min-h-6 items-center text-sm font-bold text-info hover:underline"
          >
            {CAMPAIGN_DETAIL_TEXT.VIEW_LEADS}
          </Link>
        </Panel>
        <CampaignCosts detail={detail} />
      </div>
      <Modal
        title={CAMPAIGN_DETAIL_TEXT.EDIT}
        isOpen={dialog === 'edit'}
        onClose={close}
      >
        <CampaignForm
          initial={toFormValues(campaign)}
          isSaving={detail.isSaving}
          error={detail.saveError}
          onSubmit={input => detail.save(input, close)}
        />
      </Modal>
      <ConfirmModal
        title={CAMPAIGN_DETAIL_TEXT.DELETE_TITLE}
        message={CAMPAIGN_DETAIL_TEXT.DELETE_MESSAGE(campaign.name)}
        confirmLabel={CAMPAIGN_DETAIL_TEXT.DELETE}
        isOpen={dialog === 'delete'}
        isBusy={detail.isDeleting}
        error={detail.deleteError}
        onConfirm={() => detail.remove(() => router.push('/campaigns'))}
        onClose={close}
      />
    </div>
  );
}
