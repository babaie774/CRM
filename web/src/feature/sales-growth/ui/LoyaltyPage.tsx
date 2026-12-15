'use client';

import type { ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  COMMON_TEXT,
  LOYALTY_REASON_LABELS,
  LOYALTY_TEXT as TEXT,
} from '../constants/sales-growth-text';
import { useLoyalty } from '../hooks/useLoyalty';
import type { LoyaltyAccount } from '../hooks/types';

import { LoyaltyAdjustForm } from './LoyaltyAdjustForm';

function AccountView({
  account,
  adjust,
}: {
  account: LoyaltyAccount;
  adjust: ReactNode;
}) {
  if (!account.isEnabled)
    return <p className="text-sm text-muted">{TEXT.OFF}</p>;
  return (
    <div className="flex flex-col gap-3">
      <p className="flex flex-wrap items-center gap-3 text-sm">
        <span className="text-lg font-bold">
          {formatNumber(account.points)} {TEXT.POINTS}
        </span>
        <Chip label={account.tier ?? TEXT.NO_TIER} tone="info" />
        {account.nextTier ? (
          <span className="text-muted">
            {TEXT.NEXT_TIER(
              account.nextTier.name,
              formatNumber(account.nextTier.minPoints - account.points)
            )}
          </span>
        ) : null}
      </p>
      {account.history.length === 0 ? (
        <EmptyState text={TEXT.NO_HISTORY} />
      ) : (
        <DataTable
          caption={TEXT.HISTORY}
          heads={[TEXT.DATE, TEXT.REASON, TEXT.POINTS, TEXT.NOTE]}
          rows={account.history.map(entry => ({
            key: entry.id,
            cells: [
              formatDate(entry.createdAt),
              LOYALTY_REASON_LABELS[entry.reason],
              <span key="points" dir="ltr">
                {formatNumber(entry.points)}
              </span>,
              entry.note ?? COMMON_TEXT.NO_VALUE,
            ],
          }))}
        />
      )}
      {adjust}
    </div>
  );
}

export function LoyaltyPage() {
  const page = useLoyalty();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <Panel title={TEXT.LOOKUP}>
        <div className="flex flex-col gap-4">
          <SearchSelect
            label={COMMON_TEXT.CONTACT}
            options={page.contact.options}
            selected={page.contact.selected}
            emptyText={COMMON_TEXT.NO_CONTACT}
            onSearch={page.contact.setSearch}
            onSelect={page.contact.setSelected}
          />
          {page.isAccountLoading ? <LoadingRows /> : null}
          {page.account ? (
            <AccountView
              account={page.account}
              adjust={
                page.isManager ? (
                  <section className="flex flex-col gap-2 border-t border-line pt-3">
                    <h3 className="text-sm font-bold">{TEXT.ADJUST}</h3>
                    <LoyaltyAdjustForm
                      isSaving={page.isAdjusting}
                      error={page.adjustError}
                      onSubmit={page.adjust}
                    />
                  </section>
                ) : null
              }
            />
          ) : null}
        </div>
      </Panel>
      {page.isManager ? (
        <Panel title={TEXT.TOP}>
          {page.isTopLoading ? <LoadingRows /> : null}
          {!page.isTopLoading && page.top.length === 0 ? (
            <EmptyState text={TEXT.EMPTY_TOP} />
          ) : null}
          {page.top.length > 0 ? (
            <DataTable
              caption={TEXT.TOP}
              heads={[COMMON_TEXT.CONTACT, TEXT.POINTS, TEXT.TIER]}
              rows={page.top.map(leader => ({
                key: leader.contactId,
                cells: [
                  <Button
                    key="name"
                    variant="ghost"
                    onClick={() =>
                      page.pick(leader.contactId, leader.contactName ?? '')
                    }
                  >
                    {leader.contactName ?? COMMON_TEXT.NO_VALUE}
                  </Button>,
                  formatNumber(leader.points),
                  leader.tier ?? TEXT.NO_TIER,
                ],
              }))}
            />
          ) : null}
        </Panel>
      ) : null}
    </div>
  );
}
