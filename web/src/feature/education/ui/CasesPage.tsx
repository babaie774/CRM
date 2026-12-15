'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  CASE_STATUS_LABELS,
  CASE_STATUS_TONES,
  CASE_TYPE_LABELS,
  EDU_PATHS,
  EDU_TEXT as TEXT,
  TIER_LABELS,
  toOptions,
} from '../constants/education-text';
import { useCases } from '../hooks/useCases';

import { CaseCreateForm } from './CaseCreateForm';
import { linkClass } from './education-ui';

export function CasesPage() {
  const page = useCases();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.CASES_TITLE}
        actions={
          page.isManager ? (
            <Button onClick={() => setIsCreating(true)}>{TEXT.NEW_CASE}</Button>
          ) : null
        }
      />
      <div className="flex flex-wrap items-end gap-3">
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={toOptions(CASE_STATUS_LABELS)}
          value={page.filter.status ?? ''}
          onChange={event =>
            page.set({ status: event.target.value || undefined })
          }
        />
        <SelectField
          label={TEXT.TYPE}
          placeholder={TEXT.ALL}
          options={toOptions(CASE_TYPE_LABELS)}
          value={page.filter.caseType ?? ''}
          onChange={event =>
            page.set({ type: event.target.value || undefined })
          }
        />
      </div>
      <section className="relative overflow-x-auto rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.CASES_LOAD_ERROR} /> : null}
        {page.result && items.length === 0 ? (
          <EmptyState text={TEXT.CASES_EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <DataTable
            caption={TEXT.CASES_TITLE}
            heads={[
              TEXT.STUDENT,
              TEXT.TYPE,
              TEXT.STATUS,
              TEXT.COUNSELOR,
              TEXT.PER_MONTH,
              TEXT.END,
            ]}
            rows={items.map(file => ({
              key: file.id,
              cells: [
                <span key="who" className="flex flex-col">
                  <Link href={EDU_PATHS.caseOf(file.id)} className={linkClass}>
                    {file.contactName ?? file.title}
                  </Link>
                  <span className="text-xs text-muted">{file.title}</span>
                </span>,
                `${CASE_TYPE_LABELS[file.caseType]} · ${TIER_LABELS[file.tier]}`,
                <Chip
                  key="status"
                  label={CASE_STATUS_LABELS[file.status]}
                  tone={CASE_STATUS_TONES[file.status]}
                />,
                file.counselorName ?? TEXT.NO_VALUE,
                TEXT.QUOTA(
                  formatNumber(file.sessionsPerMonth),
                  formatNumber(file.followUpsPerMonth)
                ),
                formatDate(file.endsOn),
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
      <Modal
        title={TEXT.NEW_CASE}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <CaseCreateForm
          users={page.users}
          intakeTemplates={page.intakeTemplates}
          isSaving={page.create.isBusy}
          error={page.create.error}
          onSubmit={input =>
            page.create.run(input, file =>
              router.push(EDU_PATHS.caseOf(file.id))
            )
          }
        />
      </Modal>
    </div>
  );
}
