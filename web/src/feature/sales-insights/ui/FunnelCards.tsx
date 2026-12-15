'use client';

import { StatCard } from '@/shared/components/base/StatCard';
import { formatNumber, formatTomansShort } from '@/shared/utils/format';

import { INSIGHTS_TEXT as TEXT } from '../constants/sales-insights-text';
import { percentOf } from '../utils/insight.utils';

interface FunnelCardsProps {
  funnel: {
    leads: {
      leads: number;
      responded: number;
      valid: number;
      converted: number;
    };
    deals: { opened: number; won: number; lost: number; wonAmount: number };
  };
}

export function FunnelCards({ funnel }: FunnelCardsProps) {
  const { leads, deals } = funnel;
  const ofLeads = (value: number) =>
    TEXT.OF_LEADS(formatNumber(percentOf(value, leads.leads)));
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label={TEXT.LEADS} value={formatNumber(leads.leads)} />
      <StatCard
        label={TEXT.RESPONDED}
        value={formatNumber(leads.responded)}
        note={ofLeads(leads.responded)}
      />
      <StatCard
        label={TEXT.VALID}
        value={formatNumber(leads.valid)}
        note={ofLeads(leads.valid)}
      />
      <StatCard
        label={TEXT.CONVERTED}
        value={formatNumber(leads.converted)}
        note={ofLeads(leads.converted)}
      />
      <StatCard label={TEXT.DEALS_OPENED} value={formatNumber(deals.opened)} />
      <StatCard
        label={TEXT.DEALS_WON}
        value={formatNumber(deals.won)}
        note={TEXT.OF_DEALS(
          formatNumber(percentOf(deals.won, deals.won + deals.lost))
        )}
      />
      <StatCard
        label={TEXT.WON_AMOUNT}
        value={formatTomansShort(deals.wonAmount)}
      />
    </div>
  );
}
