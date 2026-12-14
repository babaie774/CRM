'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import type { useCampaignDetail } from '../hooks/useCampaignDetail';
import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatTomans,
  todayInputDate,
} from '@/shared/utils/format';

import { CAMPAIGN_DETAIL_TEXT } from '../constants/campaigns-text';

interface CampaignCostsProps {
  detail: ReturnType<typeof useCampaignDetail>;
}

/** Spend entries of one campaign; managers add and remove them (04.04). */
export function CampaignCosts({ detail }: CampaignCostsProps) {
  const [amount, setAmount] = useState('');
  const [spentOn, setSpentOn] = useState(todayInputDate);
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    detail.addCost({ amountTomans: Number(amount), spentOn, note }, () => {
      setAmount('');
      setNote('');
    });
  };

  return (
    <Panel title={CAMPAIGN_DETAIL_TEXT.COSTS}>
      {detail.costs.length === 0 ? (
        <EmptyState text={CAMPAIGN_DETAIL_TEXT.COSTS_EMPTY} />
      ) : (
        <ul className="divide-y divide-line">
          {detail.costs.map(cost => (
            <li
              key={cost.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
            >
              <span className="flex flex-col">
                <span className="font-bold">{formatTomans(cost.amount)}</span>
                <span className="text-xs text-muted">
                  {[formatDate(cost.spentOn), cost.note]
                    .filter(Boolean)
                    .join(COMMON_TEXT.LIST_SEPARATOR)}
                </span>
              </span>
              {detail.isManager ? (
                <Button
                  variant="secondary"
                  isBusy={detail.removingCostId === cost.id}
                  aria-label={CAMPAIGN_DETAIL_TEXT.DELETE_COST(
                    formatTomans(cost.amount)
                  )}
                  onClick={() => detail.removeCost(cost.id)}
                >
                  {CAMPAIGN_DETAIL_TEXT.REMOVE}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {detail.isManager ? (
        <form
          onSubmit={submit}
          className="mt-3 grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2"
        >
          <TextField
            label={CAMPAIGN_DETAIL_TEXT.AMOUNT}
            inputMode="numeric"
            dir="ltr"
            required
            value={amount}
            onChange={event => setAmount(event.target.value.replace(/\D/g, ''))}
          />
          <TextField
            label={CAMPAIGN_DETAIL_TEXT.SPENT_ON}
            type="date"
            required
            value={spentOn}
            onChange={event => setSpentOn(event.target.value)}
          />
          <div className="sm:col-span-2">
            <TextField
              label={CAMPAIGN_DETAIL_TEXT.COST_NOTE}
              value={note}
              onChange={event => setNote(event.target.value)}
            />
          </div>
          {detail.costError ? (
            <p role="alert" className="text-sm text-danger sm:col-span-2">
              {detail.costError}
            </p>
          ) : null}
          <div className="flex justify-end sm:col-span-2">
            <Button type="submit" isBusy={detail.isAddingCost}>
              {CAMPAIGN_DETAIL_TEXT.ADD_COST}
            </Button>
          </div>
        </form>
      ) : null}
    </Panel>
  );
}
