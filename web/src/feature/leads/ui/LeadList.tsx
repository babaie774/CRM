'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDateTime, formatNumber } from '@/shared/utils/format';

import {
  LEAD_STATUS_LABELS,
  LEAD_STATUS_TONES,
  LEADS_TEXT,
} from '../constants/leads-text';
import { useLeadList } from '../hooks/useLeadList';

import { NewLeadForm } from './NewLeadForm';
import { TransferLeadsForm } from './TransferLeadsForm';

export function LeadList() {
  const list = useLeadList();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const items = list.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={LEADS_TEXT.TITLE}
        actions={
          <>
            {list.isManager ? (
              <Button
                variant="secondary"
                onClick={() => setIsTransferring(true)}
              >
                {LEADS_TEXT.TRANSFER}
              </Button>
            ) : null}
            <Button onClick={() => setIsCreating(true)}>
              {LEADS_TEXT.NEW}
            </Button>
          </>
        }
      />
      <section className="rounded-lg border border-line bg-surface">
        <div
          role="tablist"
          aria-label={LEADS_TEXT.VIEWS_LABEL}
          className="flex gap-1 overflow-x-auto border-b border-line px-2"
        >
          {list.tabs.map(tab => (
            <button
              key={tab.view}
              type="button"
              role="tab"
              aria-selected={list.view === tab.view}
              onClick={() => list.setView(tab.view)}
              className="min-h-11 border-b-2 border-transparent px-3 text-sm whitespace-nowrap text-muted focus-visible:outline-2 focus-visible:outline-accent aria-selected:border-sidebar aria-selected:font-bold aria-selected:text-ink"
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="flex flex-col gap-2 p-2">
          {list.hasMarketing ? (
            <div className="max-w-xs">
              <SelectField
                label={LEADS_TEXT.CAMPAIGN_FILTER}
                options={list.campaignOptions}
                placeholder={LEADS_TEXT.ALL_CAMPAIGNS}
                value={list.campaignId}
                onChange={event => list.setCampaign(event.target.value)}
              />
            </div>
          ) : null}
          {list.isLoading ? <LoadingRows /> : null}
          {list.hasError ? <ErrorNote text={LEADS_TEXT.LOAD_ERROR} /> : null}
          {list.result && items.length === 0 ? (
            <EmptyState text={LEADS_TEXT.EMPTY} />
          ) : null}
          <ul className="divide-y divide-line">
            {items.map(lead => (
              <li key={lead.id} className="px-2 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/leads/${lead.id}`}
                    className="inline-flex min-h-6 items-center text-sm font-bold hover:underline"
                  >
                    {lead.contactName ?? LEADS_TEXT.NO_OWNER}
                  </Link>
                  <span className="flex flex-wrap gap-1">
                    {lead.isReturning ? (
                      <Chip label={LEADS_TEXT.RETURNING} tone="info" />
                    ) : null}
                    <Chip
                      label={LEAD_STATUS_LABELS[lead.status]}
                      tone={LEAD_STATUS_TONES[lead.status]}
                    />
                    <Chip
                      label={LEADS_TEXT.SCORE(formatNumber(lead.score))}
                      tone="neutral"
                    />
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  <span>{lead.source ?? LEADS_TEXT.NO_SOURCE}</span>
                  {lead.topic ? <span>{lead.topic}</span> : null}
                  {lead.city ? <span>{lead.city}</span> : null}
                  <span>{lead.ownerName ?? LEADS_TEXT.NO_OWNER}</span>
                  <span>
                    {`${LEADS_TEXT.CREATED_AT}: ${formatDateTime(lead.createdAt)}`}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {list.result ? (
        <Pagination
          page={list.page}
          limit={list.result.limit}
          total={list.result.total}
          onChange={list.setPage}
        />
      ) : null}
      <Modal
        title={LEADS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <NewLeadForm
          contacts={list.contacts}
          campaignOptions={list.campaignOptions}
          hasMarketing={list.hasMarketing}
          isSaving={list.isCreating}
          error={list.createError}
          onSubmit={input =>
            list.createLead(input, id => router.push(`/leads/${id}`))
          }
        />
      </Modal>
      <Modal
        title={LEADS_TEXT.TRANSFER}
        isOpen={isTransferring}
        onClose={() => setIsTransferring(false)}
      >
        <TransferLeadsForm
          users={list.users}
          isSaving={list.isTransferring}
          error={list.transferError}
          moved={list.transferResult}
          onSubmit={list.transferLeads}
        />
      </Modal>
    </div>
  );
}
