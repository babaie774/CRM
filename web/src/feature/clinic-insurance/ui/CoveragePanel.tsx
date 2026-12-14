'use client';

import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDate, formatDateTime } from '@/shared/utils/format';

import {
  COVERAGE_LABELS,
  COVERAGE_TONES,
  INSURER_LABELS,
  CLINIC_INSURANCE_TEXT as TEXT,
} from '../constants/clinic-insurance-text';
import type { InsuranceCheck } from '../hooks/types';
import { useCoverage } from '../hooks/useCoverage';

import { CoverageForm } from './CoverageForm';

const SHOWN = 5;

function CheckRow({ check }: { check: InsuranceCheck }) {
  const facts = [
    INSURER_LABELS[check.insurer],
    check.planName,
    check.coverPercent === null ? null : `${check.coverPercent}٪`,
    check.validUntil
      ? `${TEXT.VALID_UNTIL} ${formatDate(check.validUntil)}`
      : null,
    check.isManual ? TEXT.MANUAL_TAG : null,
  ].filter(Boolean);
  return (
    <li className="flex flex-col gap-1 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <Chip
          label={COVERAGE_LABELS[check.status]}
          tone={COVERAGE_TONES[check.status]}
        />
        <span className="text-xs text-muted">
          {formatDateTime(check.createdAt)}
        </span>
      </div>
      <span>{facts.join(COMMON_TEXT.LIST_SEPARATOR)}</span>
      {check.message ? (
        <span className="text-xs text-muted">{check.message}</span>
      ) : null}
    </li>
  );
}

/** Coverage of the patient at reception (28.14). */
export function CoveragePanel({
  contactId,
  visitId,
}: {
  contactId: string;
  visitId?: string;
}) {
  const coverage = useCoverage(contactId);
  return (
    <Panel title={TEXT.COVERAGE}>
      <div className="flex flex-col gap-3">
        {coverage.isLoading ? <LoadingRows /> : null}
        {coverage.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!coverage.isLoading && coverage.checks.length === 0 ? (
          <EmptyState text={TEXT.COVERAGE_EMPTY} />
        ) : null}
        <ul className="divide-y divide-line text-sm">
          {coverage.checks.slice(0, SHOWN).map(check => (
            <CheckRow key={check.id} check={check} />
          ))}
        </ul>
        {coverage.isLoading ? null : (
          <CoverageForm
            contactId={contactId}
            visitId={visitId}
            coverage={coverage}
          />
        )}
      </div>
    </Panel>
  );
}
