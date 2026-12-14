'use client';

import Link from 'next/link';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { StatCard } from '@/shared/components/base/StatCard';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber, formatTomansShort } from '@/shared/utils/format';

import { DASHBOARD_TEXT } from '../constants/dashboard-text';
import { useDashboard } from '../hooks/useDashboard';

import { TodayTasks } from './TodayTasks';
import { COMMON_TEXT } from '@/shared/constants/common-text';

export function DashboardHome() {
  const dashboard = useDashboard();
  const tasks = dashboard.taskSummary;
  const money = dashboard.invoiceSummary;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={DASHBOARD_TEXT.TITLE} />
      {dashboard.isLoading ? <LoadingRows /> : null}
      {dashboard.hasError ? (
        <ErrorNote text={DASHBOARD_TEXT.LOAD_ERROR} />
      ) : null}
      {tasks && tasks.overdueCount > 0 ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-danger-soft bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <span className="font-bold">
            {DASHBOARD_TEXT.OVERDUE_BAR(formatNumber(tasks.overdueCount))}
          </span>
          <Link
            href="/tasks?view=overdue"
            className="inline-flex min-h-6 items-center underline underline-offset-4"
          >
            {DASHBOARD_TEXT.OVERDUE_LINK}
          </Link>
        </div>
      ) : null}
      {tasks && money ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label={DASHBOARD_TEXT.TODAY_TASKS}
            value={formatNumber(tasks.todayCount)}
            note={DASHBOARD_TEXT.OPEN_TASKS_NOTE(formatNumber(tasks.openCount))}
          />
          <StatCard
            label={DASHBOARD_TEXT.ON_TIME}
            value={
              tasks.onTimeRatePercent === null
                ? DASHBOARD_TEXT.NO_ON_TIME
                : COMMON_TEXT.PERCENT(formatNumber(tasks.onTimeRatePercent))
            }
            note={DASHBOARD_TEXT.ON_TIME_NOTE}
          />
          <StatCard
            label={DASHBOARD_TEXT.OUTSTANDING}
            value={formatTomansShort(money.outstandingAmount)}
            note={DASHBOARD_TEXT.OVERDUE_INVOICES_NOTE(
              formatNumber(money.overdueCount),
              formatTomansShort(money.overdueAmount)
            )}
            isAlert={money.overdueCount > 0}
          />
          <StatCard
            label={DASHBOARD_TEXT.RECEIVED}
            value={formatTomansShort(money.receivedThisMonthAmount)}
            note={DASHBOARD_TEXT.OPEN_QUOTES_NOTE(
              formatNumber(money.openQuoteCount)
            )}
          />
        </div>
      ) : null}
      <TodayTasks
        tasks={dashboard.todayTasks}
        completingId={dashboard.completingId}
        onComplete={dashboard.completeTask}
      />
    </div>
  );
}
