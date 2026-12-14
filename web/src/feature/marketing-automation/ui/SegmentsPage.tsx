'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState } from 'react';

import { EditableList } from '@/shared/components/base/EditableList';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  LIFECYCLE_LABELS,
  SEGMENT_FIELD_LABELS,
  SEGMENT_TEXT as TEXT,
} from '../constants/automation-text';
import { useSegments } from '../hooks/useSegments';
import type { SegmentCondition } from '../hooks/types';

import { SegmentForm } from './SegmentForm';

type Editing = { id: string | null } | null;

export function SegmentsPage() {
  const page = useSegments();
  const [editing, setEditing] = useState<Editing>(null);
  const close = () => {
    setEditing(null);
    page.preview.reset();
  };

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  const current = page.items.find(item => item.id === editing?.id) ?? null;
  const userName = (id: string) =>
    page.users.find(user => user.value === id)?.label ?? id;
  const describe = (condition: SegmentCondition) => {
    const value =
      condition.field === 'owner'
        ? userName(condition.value)
        : (LIFECYCLE_LABELS[condition.value] ?? condition.value);
    return `${SEGMENT_FIELD_LABELS[condition.field]}: ${value}`;
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <EditableList
        title={TEXT.LIST}
        emptyText={TEXT.EMPTY}
        rows={page.items.map(segment => ({
          id: segment.id,
          title: segment.name,
          details: `${TEXT.SIZE(formatNumber(segment.size))} · ${segment.conditions
            .map(describe)
            .join(COMMON_TEXT.LIST_SEPARATOR)}`,
          deleteMessage: TEXT.DELETE_CONFIRM(segment.name),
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
        <SegmentForm
          key={editing?.id ?? 'new'}
          initial={current}
          users={page.users}
          isSaving={page.isSaving}
          error={page.saveError}
          previewSize={page.preview.result?.size}
          isPreviewing={page.preview.isRunning}
          onPreview={page.preview.run}
          onSubmit={input => page.save({ ...input, id: current?.id }, close)}
        />
      </Modal>
    </div>
  );
}
