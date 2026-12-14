'use client';

import Link from 'next/link';

import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  CASE_STATUS_LABELS,
  CASE_STATUS_TONES,
  EDU_PATHS,
  EDU_TEXT as TEXT,
  PLAN_STATUS_LABELS,
  PLAN_STATUS_TONES,
} from '../constants/education-text';
import { useStudentRecord } from '../hooks/useStudentRecord';

import { linkClass } from './education-ui';
import { StudentExamsPanel } from './StudentExamsPanel';
import { StudentGuardiansPanel } from './StudentGuardiansPanel';
import { StudentProfilePanel } from './StudentProfilePanel';
import { StudentProgressPanel } from './StudentProgressPanel';

/** Everything about one student on one page (section 21). */
export function StudentRecordPage({ contactId }: { contactId: string }) {
  const page = useStudentRecord(contactId);

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError || !page.profile)
    return <ErrorNote text={TEXT.CASE_LOAD_ERROR} />;
  const name =
    page.cases[0]?.contactName ??
    page.plans[0]?.contactName ??
    TEXT.RECORD_TITLE;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={name}
        actions={
          <Link href={`/contacts/${contactId}`} className={linkClass}>
            {TEXT.CONTACT}
          </Link>
        }
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <StudentProfilePanel
          key={contactId}
          profile={page.profile}
          save={page.saveProfile}
        />
        <Panel title={TEXT.CASES_TITLE}>
          {page.cases.length === 0 ? (
            <EmptyState text={TEXT.CASES_EMPTY} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.cases.map(file => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <Link href={EDU_PATHS.caseOf(file.id)} className={linkClass}>
                  {file.title}
                </Link>
                <Chip
                  label={CASE_STATUS_LABELS[file.status]}
                  tone={CASE_STATUS_TONES[file.status]}
                />
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <StudentExamsPanel
        contactId={contactId}
        exams={page.exams}
        save={page.saveExam}
        remove={page.deleteExam}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={TEXT.RECORD_PLANS}>
          {page.plans.length === 0 ? (
            <EmptyState text={TEXT.PLANS_EMPTY} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.plans.map(plan => (
              <li
                key={plan.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <Link href={EDU_PATHS.planOf(plan.id)} className={linkClass}>
                  {`${plan.title} · ${TEXT.VERSION_OF(formatNumber(plan.version))}`}
                </Link>
                <Chip
                  label={PLAN_STATUS_LABELS[plan.status]}
                  tone={PLAN_STATUS_TONES[plan.status]}
                />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={TEXT.RECORD_REPORTS}>
          {page.reports.length === 0 ? (
            <EmptyState text={TEXT.REPORTS_EMPTY} />
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {page.reports.map(report => (
              <li
                key={report.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <span>{formatDate(report.reportDate)}</span>
                <span className="text-muted">{`${formatNumber(report.studyMinutes)} ${TEXT.MINUTES}`}</span>
              </li>
            ))}
          </ul>
          <Link
            href={`${EDU_PATHS.REPORTS}?contact=${contactId}`}
            className={`${linkClass} mt-2 inline-block text-sm`}
          >
            {TEXT.REPORTS_TITLE}
          </Link>
        </Panel>
      </div>
      <StudentGuardiansPanel
        contactId={contactId}
        guardians={page.guardians}
        add={page.addGuardian}
        access={page.guardianAccess}
        remove={page.removeGuardian}
      />
      <StudentProgressPanel
        contactId={contactId}
        reports={page.progress}
        save={page.saveProgress}
      />
    </div>
  );
}
