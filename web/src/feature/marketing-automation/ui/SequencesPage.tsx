'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { EditableList } from '@/shared/components/base/EditableList';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { SEQUENCE_TEXT as TEXT } from '../constants/automation-text';
import { useActionOptions } from '../hooks/useOptionLists';
import { useSequences } from '../hooks/useSequences';

import { EnrollmentsModal } from './EnrollmentsModal';
import { SequenceForm } from './SequenceForm';

type Editing = { id: string | null } | null;

export function SequencesPage() {
  const page = useSequences();
  const options = useActionOptions();
  const [editing, setEditing] = useState<Editing>(null);
  const [peopleId, setPeopleId] = useState<string | null>(null);
  const close = () => setEditing(null);

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  const current = page.items.find(item => item.id === editing?.id) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <EditableList
        title={TEXT.LIST}
        emptyText={TEXT.EMPTY}
        rows={page.items.map(sequence => ({
          id: sequence.id,
          title: sequence.name,
          badges: (
            <>
              {sequence.isActive ? null : (
                <Chip label={TEXT.INACTIVE} tone="neutral" />
              )}
              <Button
                variant="ghost"
                aria-label={`${TEXT.PEOPLE} ${sequence.name}`}
                onClick={() => setPeopleId(sequence.id)}
              >
                {TEXT.PEOPLE}
              </Button>
            </>
          ),
          details: TEXT.SUMMARY(
            sequence.steps.length,
            sequence.enrollments.active,
            sequence.enrollments.completed,
            sequence.enrollments.stopped
          ),
          deleteMessage: TEXT.DELETE_CONFIRM(sequence.name),
        }))}
        isDeleting={page.isDeleting}
        deleteError={page.deleteError}
        onAdd={() => setEditing({ id: null })}
        onEdit={id => setEditing({ id })}
        onDelete={page.remove}
      />
      <Modal
        title={current ? TEXT.EDIT : TEXT.NEW}
        isOpen={editing !== null}
        onClose={close}
      >
        <SequenceForm
          key={editing?.id ?? 'new'}
          initial={current}
          options={options}
          isSaving={page.isSaving}
          error={page.saveError}
          onSubmit={input => page.save({ ...input, id: current?.id }, close)}
        />
      </Modal>
      <EnrollmentsModal
        sequence={page.items.find(item => item.id === peopleId) ?? null}
        onClose={() => setPeopleId(null)}
      />
    </div>
  );
}
