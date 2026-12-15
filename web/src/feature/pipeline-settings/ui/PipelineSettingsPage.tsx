'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState } from 'react';

import { Chip } from '@/shared/components/base/Chip';
import { EditableList } from '@/shared/components/base/EditableList';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { PIPELINE_SETTINGS_TEXT as TEXT } from '../constants/pipeline-settings-text';
import { usePipelineSettings } from '../hooks/usePipelineSettings';

import { PipelineForm } from './PipelineForm';

type Editing = { id: string | null } | null;

export function PipelineSettingsPage() {
  const page = usePipelineSettings();
  const [editing, setEditing] = useState<Editing>(null);
  const close = () => setEditing(null);

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  const current =
    page.items.find(pipeline => pipeline.id === editing?.id) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <EditableList
        title={TEXT.LIST}
        emptyText={TEXT.EMPTY}
        rows={page.items.map(pipeline => ({
          id: pipeline.id,
          title: pipeline.name,
          badges: pipeline.isDefault ? (
            <Chip label={TEXT.DEFAULT} tone="info" />
          ) : null,
          details: TEXT.STAGE_COUNT(
            pipeline.stages.length,
            pipeline.stages
              .map(stage => stage.name)
              .join(COMMON_TEXT.LIST_SEPARATOR)
          ),
          deleteMessage: TEXT.DELETE_CONFIRM(pipeline.name),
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
        <PipelineForm
          key={editing?.id ?? 'new'}
          initial={current}
          isSaving={page.isSaving}
          error={page.saveError}
          onSubmit={input => page.save({ ...input, id: current?.id }, close)}
        />
      </Modal>
    </div>
  );
}
