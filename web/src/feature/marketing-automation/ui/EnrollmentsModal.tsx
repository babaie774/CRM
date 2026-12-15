'use client';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { Pagination } from '@/shared/components/base/Pagination';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import {
  ENROLLMENT_STATUS_LABELS,
  SEQUENCE_TEXT as TEXT,
  STOP_REASON_LABELS,
} from '../constants/automation-text';
import { useEnrollments } from '../hooks/useSequences';
import type { Sequence } from '../hooks/types';

const STATUS_TONES = {
  active: 'info',
  completed: 'good',
  stopped: 'neutral',
} as const;

function EnrollmentsBody({ sequence }: { sequence: Sequence }) {
  const people = useEnrollments(sequence.id);
  const items = people.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <SearchSelect
          label={TEXT.CONTACT}
          options={people.contact.options}
          selected={people.contact.selected}
          emptyText={TEXT.NO_CONTACT}
          onSearch={people.contact.setSearch}
          onSelect={people.contact.setSelected}
        />
        <div className="flex justify-end">
          <Button
            isBusy={people.isEnrolling}
            disabled={!people.contact.selected}
            onClick={people.enroll}
          >
            {TEXT.ENROLL}
          </Button>
        </div>
        {people.added ? (
          <p role="status" className="text-sm text-good">
            {TEXT.ENROLLED(people.added.added, people.added.skipped)}
          </p>
        ) : null}
        {people.enrollError ? (
          <p role="alert" className="text-sm text-danger">
            {people.enrollError}
          </p>
        ) : null}
      </div>
      {people.isLoading ? <LoadingRows /> : null}
      {people.result && items.length === 0 ? (
        <EmptyState text={TEXT.NO_ENROLLMENTS} />
      ) : null}
      {items.length > 0 ? (
        <DataTable
          caption={TEXT.ENROLL_TITLE(sequence.name)}
          heads={[TEXT.CONTACT, TEXT.STATUS, TEXT.NEXT_RUN, TEXT.STOP]}
          rows={items.map(person => ({
            key: person.id,
            cells: [
              person.contactName ?? '—',
              <span key="status" className="flex items-center gap-2">
                <Chip
                  label={ENROLLMENT_STATUS_LABELS[person.status]}
                  tone={STATUS_TONES[person.status]}
                />
                {person.stopReason
                  ? STOP_REASON_LABELS[person.stopReason]
                  : TEXT.STEP_AT(
                      Math.min(person.stepIndex + 1, sequence.steps.length),
                      sequence.steps.length
                    )}
              </span>,
              person.status === 'active'
                ? formatDateTime(person.nextRunAt)
                : '—',
              person.status === 'active' ? (
                <Button
                  key="stop"
                  variant="secondary"
                  isBusy={people.isStopping}
                  aria-label={`${TEXT.STOP} ${person.contactName ?? ''}`}
                  onClick={() => people.stop(person.id)}
                >
                  {TEXT.STOP}
                </Button>
              ) : (
                '—'
              ),
            ],
          }))}
        />
      ) : null}
      {people.result && people.result.total > people.result.limit ? (
        <Pagination
          page={people.page}
          limit={people.result.limit}
          total={people.result.total}
          onChange={people.setPage}
        />
      ) : null}
    </div>
  );
}

/** Who is in a sequence, with add and stop. */
export function EnrollmentsModal({
  sequence,
  onClose,
}: {
  sequence: Sequence | null;
  onClose: () => void;
}) {
  return (
    <Modal
      title={sequence ? TEXT.ENROLL_TITLE(sequence.name) : ''}
      isOpen={sequence !== null}
      onClose={onClose}
    >
      {sequence ? (
        <EnrollmentsBody key={sequence.id} sequence={sequence} />
      ) : null}
    </Modal>
  );
}
