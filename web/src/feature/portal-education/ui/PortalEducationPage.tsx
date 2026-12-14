'use client';

import Link from 'next/link';

import { SelectField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, ErrorNote } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  PORTAL_EDU_PATHS,
  PORTAL_EDU_TEXT as TEXT,
  REQUEST_STATUS_LABELS,
  SERVICE_KIND_LABELS,
} from '../constants/portal-education-text';
import { usePortalEducation } from '../hooks/usePortalEducation';

import { PortalPlanCard } from './PortalPlanCard';
import { PortalReportForm } from './PortalReportForm';

/** The student's and parents' education page in the customer portal (21.04, 21.11, 21.12). */
export function PortalEducationPage() {
  const page = usePortalEducation();
  const { student } = page;

  if (page.isLoading) {
    return (
      <p role="status" className="text-sm text-muted">
        {TEXT.LOADING}
      </p>
    );
  }
  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{TEXT.TITLE}</h1>
        <Link
          href={PORTAL_EDU_PATHS.HOME}
          className="inline-flex min-h-6 items-center text-sm text-info hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {TEXT.BACK}
        </Link>
      </div>
      {!student ? <EmptyState text={TEXT.NO_STUDENTS} /> : null}
      {page.students.length > 1 ? (
        <SelectField
          label={TEXT.STUDENT}
          options={page.students.map(item => ({
            value: item.contactId,
            label: item.name ?? TEXT.NO_VALUE,
          }))}
          value={student?.contactId ?? ''}
          onChange={event => page.pick(event.target.value)}
        />
      ) : null}
      {student?.canSeePlans ? (
        <Panel title={TEXT.PLANS}>
          <div className="flex flex-col gap-3">
            {page.plans.length === 0 ? (
              <EmptyState text={TEXT.NO_PLANS} />
            ) : null}
            {page.plans.map(plan => (
              <PortalPlanCard
                key={plan.id}
                plan={plan}
                isSelf={student.isSelf}
                isMarking={page.mark.isBusy}
                onMark={isAcknowledged =>
                  page.mark.run(plan.id, isAcknowledged)
                }
                ask={{
                  isBusy: page.askChange.isPending,
                  error: page.askChange.error?.message,
                  run: (text, onDone) =>
                    page.askChange.mutate(
                      { planId: plan.id, text },
                      { onSuccess: onDone }
                    ),
                }}
              />
            ))}
          </div>
        </Panel>
      ) : null}
      {student?.isSelf ? (
        <Panel title={TEXT.REPORT}>
          <PortalReportForm
            plans={page.plans}
            reports={page.reports}
            isSaving={page.saveReport.isPending}
            error={page.saveReport.error?.message}
            onSubmit={(input, onDone) =>
              page.saveReport.mutate(input, { onSuccess: onDone })
            }
          />
        </Panel>
      ) : null}
      {student?.canSeeReports ? (
        <Panel title={TEXT.HISTORY}>
          {page.reports.length === 0 ? (
            <EmptyState text={TEXT.NO_REPORTS} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.reports.map(report => (
              <li key={report.id} className="flex flex-col gap-1 py-2">
                <span className="font-bold">
                  {formatDate(report.reportDate)}
                </span>
                <span className="text-muted">
                  {TEXT.STUDY_LINE(
                    formatNumber(report.studyMinutes),
                    formatNumber(report.correctCount),
                    formatNumber(report.testCount)
                  )}
                </span>
                {report.feedback ? (
                  <span className="rounded-md bg-info-soft p-2 text-info">{`${TEXT.FEEDBACK}: ${report.feedback}`}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      {student?.canSeeProgress ? (
        <Panel title={TEXT.PROGRESS}>
          {page.progress.length === 0 ? (
            <EmptyState text={TEXT.NO_PROGRESS} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.progress.map(report => (
              <li key={report.id} className="flex flex-col gap-1 py-2">
                <span className="font-bold">{report.title}</span>
                <span className="text-xs text-muted">
                  {formatDate(report.publishedAt)}
                </span>
                <span className="whitespace-pre-line">{report.summary}</span>
                {report.recommendations ? (
                  <span className="text-muted">{`${TEXT.RECOMMENDATIONS}: ${report.recommendations}`}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      {student?.canSeeServices ? (
        <Panel title={TEXT.SERVICES}>
          {page.services.length === 0 ? (
            <EmptyState text={TEXT.NO_SERVICES} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.services.map(service => (
              <li
                key={`${service.title}-${service.startsOn}`}
                className="flex flex-col gap-1 py-2"
              >
                <span className="font-bold">{service.title}</span>
                {service.usage.map(row => (
                  <span key={`${row.month}-${row.kind}`} className="text-muted">
                    {`${row.month} · ${TEXT.MONTH_USAGE(SERVICE_KIND_LABELS[row.kind] ?? row.kind, formatNumber(row.used), formatNumber(row.promised))}`}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      {page.requests.length > 0 ? (
        <Panel title={TEXT.REQUESTS}>
          <ul className="divide-y divide-line text-sm">
            {page.requests.map(request => (
              <li key={request.id} className="flex flex-col gap-1 py-2">
                <span>{request.text}</span>
                <span className="text-xs text-muted">
                  {REQUEST_STATUS_LABELS[request.status] ?? request.status}
                </span>
                {request.answer ? (
                  <span className="text-info">{`${TEXT.ANSWER}: ${request.answer}`}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
