'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  EDU_PATHS,
  EDU_TEXT as TEXT,
  PLAN_STATUS_LABELS,
  PLAN_STATUS_TONES,
  toOptions,
} from '../constants/education-text';
import { usePlans } from '../hooks/usePlans';
import type { StudyPlan } from '../hooks/types';

import { linkClass } from './education-ui';
import { PlanRequestsPanel } from './PlanRequestsPanel';

const seenText = (plan: StudyPlan) => {
  if (plan.status !== 'published') return TEXT.NO_VALUE;
  if (plan.acknowledgedAt) return TEXT.ACKED;
  return plan.seenAt ? TEXT.SEEN : TEXT.NOT_SEEN;
};

export function PlansPage() {
  const page = usePlans();
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.PLANS_TITLE}
        actions={
          <Link
            href={`${EDU_PATHS.PLANS}/new`}
            className="rounded-md bg-sidebar px-4 py-2 text-sm text-sidebar-text hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-accent"
          >
            {TEXT.NEW_PLAN}
          </Link>
        }
      />
      <PlanRequestsPanel requests={page.requests} answer={page.answer} />
      <SelectField
        label={TEXT.STATUS}
        placeholder={TEXT.ALL}
        options={toOptions(PLAN_STATUS_LABELS)}
        value={page.filter.status ?? ''}
        onChange={event =>
          page.set({ status: event.target.value || undefined })
        }
      />
      <section className="relative overflow-x-auto rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.PLANS_LOAD_ERROR} /> : null}
        {page.result && items.length === 0 ? (
          <EmptyState text={TEXT.PLANS_EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.PLANS_TITLE}
            heads={[
              TEXT.STUDENT,
              TEXT.WEEK_START,
              TEXT.VERSION,
              TEXT.STATUS,
              TEXT.SEEN,
            ]}
            rows={items.map(plan => ({
              key: plan.id,
              cells: [
                <span key="who" className="flex flex-col">
                  <Link href={EDU_PATHS.planOf(plan.id)} className={linkClass}>
                    {plan.contactName ?? TEXT.NO_VALUE}
                  </Link>
                  <span className="text-xs text-muted">{plan.title}</span>
                </span>,
                formatDate(plan.weekStart),
                formatNumber(plan.version),
                <Chip
                  key="status"
                  label={PLAN_STATUS_LABELS[plan.status]}
                  tone={PLAN_STATUS_TONES[plan.status]}
                />,
                seenText(plan),
              ],
            }))}
          />
        ) : null}
      </section>
      {page.result ? (
        <Pagination
          page={page.filter.page}
          limit={page.result.limit}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
    </div>
  );
}
