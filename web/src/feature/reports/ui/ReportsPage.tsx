'use client';

import type { ReportFigure } from '../hooks/types';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { StatCard } from '@/shared/components/base/StatCard';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber, formatTomansShort } from '@/shared/utils/format';

import { REPORTS_TEXT } from '../constants/reports-text';
import { useReports } from '../hooks/useReports';

type Formatter = (value: number) => string;

const describeChange = (figure: ReportFigure, format: Formatter): string => {
  const change =
    figure.changePercent === null
      ? REPORTS_TEXT.NO_CHANGE_BASE
      : figure.changePercent > 0
        ? REPORTS_TEXT.UP(formatNumber(figure.changePercent))
        : figure.changePercent < 0
          ? REPORTS_TEXT.DOWN(formatNumber(-figure.changePercent))
          : REPORTS_TEXT.SAME;
  return REPORTS_TEXT.COMPARED(format(figure.previous), change);
};

function FigureCard({
  label,
  figure,
  format = formatNumber,
}: {
  label: string;
  figure: ReportFigure | null;
  format?: Formatter;
}) {
  if (!figure) return null;
  return (
    <StatCard
      label={label}
      value={format(figure.current)}
      note={describeChange(figure, format)}
    />
  );
}

const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';

export function ReportsPage() {
  const report = useReports();
  const sales = report.sales;
  const calls = report.calls;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={REPORTS_TEXT.TITLE} />
      <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
        <TextField
          label={REPORTS_TEXT.FROM}
          type="date"
          dir="ltr"
          value={report.range.from}
          max={report.range.to}
          onChange={event => report.setRange({ from: event.target.value })}
        />
        <TextField
          label={REPORTS_TEXT.TO}
          type="date"
          dir="ltr"
          value={report.range.to}
          min={report.range.from}
          onChange={event => report.setRange({ to: event.target.value })}
        />
        {report.units.length ? (
          <SelectField
            label={REPORTS_TEXT.UNIT}
            options={[
              { value: '', label: REPORTS_TEXT.WHOLE_ORG },
              ...report.units,
            ]}
            value={report.range.unitId}
            onChange={event => report.setUnit(event.target.value)}
          />
        ) : null}
      </div>
      {report.hasError ? <ErrorNote text={REPORTS_TEXT.LOAD_ERROR} /> : null}
      {report.isLoading ? <LoadingRows /> : null}
      {report.canSeeSales && sales ? (
        <section
          aria-label={REPORTS_TEXT.SALES}
          className="flex flex-col gap-2"
        >
          <h2 className="text-base font-bold">{REPORTS_TEXT.SALES}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <FigureCard
              label={REPORTS_TEXT.NEW_CONTACTS}
              figure={sales.newContacts}
            />
            <FigureCard
              label={REPORTS_TEXT.QUALIFIED}
              figure={sales.qualifiedContacts}
            />
            <FigureCard
              label={REPORTS_TEXT.ORDERS}
              figure={sales.ordersConfirmed}
            />
            <FigureCard
              label={REPORTS_TEXT.ORDERS_AMOUNT}
              figure={sales.ordersAmount}
              format={formatTomansShort}
            />
            <FigureCard
              label={REPORTS_TEXT.INVOICES}
              figure={sales.invoicesIssued}
            />
            <FigureCard
              label={REPORTS_TEXT.INVOICED}
              figure={sales.invoicedAmount}
              format={formatTomansShort}
            />
            <FigureCard
              label={REPORTS_TEXT.COLLECTED}
              figure={sales.collectedAmount}
              format={formatTomansShort}
            />
            <FigureCard
              label={REPORTS_TEXT.DEALS_OPENED}
              figure={sales.dealsOpened}
            />
            <FigureCard
              label={REPORTS_TEXT.DEALS_WON}
              figure={sales.dealsWon}
            />
            <FigureCard
              label={REPORTS_TEXT.DEALS_WON_AMOUNT}
              figure={sales.dealsWonAmount}
              format={formatTomansShort}
            />
          </div>
        </section>
      ) : null}
      {calls ? (
        <section
          aria-label={REPORTS_TEXT.CALLS}
          className="flex flex-col gap-2"
        >
          <h2 className="text-base font-bold">{REPORTS_TEXT.CALLS}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard
              label={REPORTS_TEXT.TOTAL_CALLS}
              value={formatNumber(calls.totals.total)}
              note={REPORTS_TEXT.PREVIOUS(
                formatNumber(calls.previousTotals.total)
              )}
            />
            <StatCard
              label={REPORTS_TEXT.INBOUND}
              value={formatNumber(calls.totals.inbound)}
            />
            <StatCard
              label={REPORTS_TEXT.OUTBOUND}
              value={formatNumber(calls.totals.outbound)}
            />
            <StatCard
              label={REPORTS_TEXT.UNREACHED}
              value={formatNumber(calls.totals.unreached)}
              isAlert={calls.totals.unreached > 0}
            />
            <StatCard
              label={REPORTS_TEXT.MINUTES}
              value={formatNumber(calls.totals.totalMinutes)}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title={REPORTS_TEXT.BY_USER}>
              {calls.byUser.length === 0 ? (
                <EmptyState text={REPORTS_TEXT.NO_CALLS} />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-muted">
                      <tr>
                        <th scope="col" className={HEAD_CLASS}>
                          {REPORTS_TEXT.USER}
                        </th>
                        <th scope="col" className={HEAD_CLASS}>
                          {REPORTS_TEXT.TOTAL_CALLS}
                        </th>
                        <th scope="col" className={HEAD_CLASS}>
                          {REPORTS_TEXT.UNREACHED}
                        </th>
                        <th scope="col" className={HEAD_CLASS}>
                          {REPORTS_TEXT.MINUTES}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {calls.byUser.map(row => (
                        <tr key={row.userId}>
                          <td className="px-4 py-2 whitespace-nowrap">
                            {row.userName ?? REPORTS_TEXT.UNKNOWN_USER}
                          </td>
                          <td className="px-4 py-2">
                            {formatNumber(row.total)}
                          </td>
                          <td className="px-4 py-2">
                            {formatNumber(row.unreached)}
                          </td>
                          <td className="px-4 py-2">
                            {formatNumber(row.totalMinutes)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
            <Panel title={REPORTS_TEXT.BY_OUTCOME}>
              {calls.byOutcome.length === 0 ? (
                <EmptyState text={REPORTS_TEXT.NO_CALLS} />
              ) : (
                <ul className="divide-y divide-line text-sm">
                  {calls.byOutcome.map(row => (
                    <li
                      key={row.outcome ?? '-'}
                      className="flex justify-between py-2"
                    >
                      <span>{row.outcome ?? REPORTS_TEXT.NO_OUTCOME}</span>
                      <span className="font-bold">
                        {formatNumber(row.count)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </section>
      ) : null}
    </div>
  );
}
