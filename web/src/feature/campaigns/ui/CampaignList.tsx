'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber, formatTomans } from '@/shared/utils/format';

import {
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_TONES,
  CAMPAIGNS_TEXT,
} from '../constants/campaigns-text';
import { useCampaignList } from '../hooks/useCampaignList';
import { EMPTY_CAMPAIGN } from '../utils/campaign-form.utils';

import { CampaignForm } from './CampaignForm';
import { ReferrersPanel } from './ReferrersPanel';

const STATUS_OPTIONS = Object.entries(CAMPAIGN_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

const HEADS = [
  CAMPAIGNS_TEXT.NAME,
  CAMPAIGNS_TEXT.CHANNEL,
  CAMPAIGNS_TEXT.STATUS,
  CAMPAIGNS_TEXT.SPENT,
  CAMPAIGNS_TEXT.LEADS,
  CAMPAIGNS_TEXT.CUSTOMERS,
  CAMPAIGNS_TEXT.CPL,
];

const moneyOrNone = (value: number | null) =>
  value === null ? CAMPAIGNS_TEXT.NO_DATA : formatTomans(value);

export function CampaignList() {
  const list = useCampaignList();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const items = list.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={CAMPAIGNS_TEXT.TITLE}
        actions={
          list.isManager ? (
            <Button onClick={() => setIsCreating(true)}>
              {CAMPAIGNS_TEXT.NEW}
            </Button>
          ) : null
        }
      />
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <TextField
            label={CAMPAIGNS_TEXT.SEARCH}
            type="search"
            defaultValue={list.search}
            onChange={event => list.setSearch(event.target.value)}
          />
        </div>
        <SelectField
          label={CAMPAIGNS_TEXT.STATUS_FILTER}
          options={STATUS_OPTIONS}
          placeholder={CAMPAIGNS_TEXT.ALL}
          value={list.status}
          onChange={event => list.setStatus(event.target.value)}
        />
      </div>
      <section className="relative overflow-x-auto rounded-lg border border-line bg-surface">
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={CAMPAIGNS_TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={CAMPAIGNS_TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-page text-muted">
              <tr>
                {HEADS.map(head => (
                  <th
                    key={head}
                    scope="col"
                    className="px-4 py-2 text-start whitespace-nowrap"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map(campaign => (
                <tr key={campaign.id} className="hover:bg-page">
                  <td className="px-4 py-2 font-bold whitespace-nowrap">
                    <Link
                      href={`/campaigns/${campaign.id}`}
                      className="inline-flex min-h-6 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {campaign.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {CAMPAIGN_CHANNEL_LABELS[campaign.channel]}
                  </td>
                  <td className="px-4 py-2">
                    <Chip
                      label={CAMPAIGN_STATUS_LABELS[campaign.status]}
                      tone={CAMPAIGN_STATUS_TONES[campaign.status]}
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {formatTomans(campaign.spent)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {formatNumber(campaign.leads)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {formatNumber(campaign.customers)}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {moneyOrNone(campaign.costPerLead)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
      <ReferrersPanel referrers={list.referrers} />
      <Modal
        title={CAMPAIGNS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <CampaignForm
          initial={EMPTY_CAMPAIGN}
          isSaving={list.isSaving}
          error={list.saveError}
          onSubmit={input =>
            list.create(input, id => router.push(`/campaigns/${id}`))
          }
        />
      </Modal>
    </div>
  );
}
