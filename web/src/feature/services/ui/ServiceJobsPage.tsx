'use client';

import Link from 'next/link';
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
import { formatDate } from '@/shared/utils/format';

import {
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
  SERVICE_PATHS,
  SERVICES_TEXT as TEXT,
} from '../constants/services-text';
import { useServiceJobsPage } from '../hooks/useServiceJobs';

import { NewJobForm } from './NewJobForm';
import { Hint, linkClass, Tabs } from './services-ui';

const PAGE_LIMIT = 20;
const STATUS_OPTIONS = Object.entries(JOB_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

/** Services delivered step by step (25.16, 25.17). */
export function ServiceJobsPage() {
  const page = useServiceJobsPage();
  const [isCreating, setCreating] = useState(false);
  const items = page.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.JOBS_TITLE}
        actions={
          <Button onClick={() => setCreating(true)}>{TEXT.NEW_JOB}</Button>
        }
      />
      <Hint>{TEXT.JOBS_HINT}</Hint>
      {page.canSeeAll ? (
        <Tabs
          items={[
            ['mine', TEXT.MINE],
            ['all', TEXT.ALL],
          ]}
          value={page.scope}
          onChange={page.setScope}
        />
      ) : null}
      <div className="max-w-xs">
        <SelectField
          label={TEXT.STATUS}
          placeholder={TEXT.ALL}
          options={STATUS_OPTIONS}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.result && items.length === 0 ? (
        <EmptyState text={TEXT.NO_JOBS} />
      ) : null}
      {items.length > 0 ? (
        <div className="rounded-lg border border-line bg-surface">
          <DataTable
            caption={TEXT.JOBS_TITLE}
            heads={[
              TEXT.TITLE_FIELD,
              TEXT.CONTACT,
              TEXT.STEPS,
              TEXT.STATUS,
              TEXT.OWNER,
              TEXT.DUE,
            ]}
            rows={items.map(job => ({
              key: job.id,
              cells: [
                <Link
                  key="title"
                  href={SERVICE_PATHS.job(job.id)}
                  className={linkClass}
                >
                  {job.title}
                </Link>,
                job.contactName ?? '',
                TEXT.PROGRESS(job.stepsDone, job.steps.length),
                <Chip
                  key="status"
                  label={JOB_STATUS_LABELS[job.status]}
                  tone={JOB_STATUS_TONES[job.status]}
                />,
                job.ownerName ?? '',
                formatDate(job.dueAt),
              ],
            }))}
          />
        </div>
      ) : null}
      {page.result ? (
        <Pagination
          page={page.page}
          limit={PAGE_LIMIT}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
      <Modal
        title={TEXT.NEW_JOB}
        isOpen={isCreating}
        onClose={() => setCreating(false)}
      >
        <NewJobForm
          checklists={page.checklists}
          create={page.create}
          onDone={() => setCreating(false)}
        />
      </Modal>
    </div>
  );
}
