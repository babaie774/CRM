'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { EditableList } from '@/shared/components/base/EditableList';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import {
  ENTITY_LABELS,
  EVENT_LABELS,
  RULE_FIELD_LABELS,
  WORKFLOW_TEXT as TEXT,
} from '../constants/automation-text';
import { useActionOptions } from '../hooks/useOptionLists';
import { useWorkflows } from '../hooks/useWorkflows';

import { WorkflowForm } from './WorkflowForm';
import { WorkflowTestModal } from './WorkflowTestModal';

type Editing = { id: string | null } | null;

export function WorkflowsPage() {
  const page = useWorkflows();
  const options = useActionOptions();
  const [editing, setEditing] = useState<Editing>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const close = () => setEditing(null);
  const closeTest = () => {
    setTestingId(null);
    page.test.reset();
  };

  if (page.isLoading) return <LoadingRows />;
  if (page.hasError) return <ErrorNote text={TEXT.LOAD_ERROR} />;

  const current = page.items.find(item => item.id === editing?.id) ?? null;
  const testing = page.items.find(item => item.id === testingId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <EditableList
        title={TEXT.LIST}
        emptyText={TEXT.EMPTY}
        rows={page.items.map(workflow => ({
          id: workflow.id,
          title: workflow.name,
          badges: (
            <>
              {workflow.isActive ? null : (
                <Chip label={TEXT.INACTIVE} tone="neutral" />
              )}
              <Button
                variant="ghost"
                aria-label={`${TEXT.TEST} ${workflow.name}`}
                onClick={() => setTestingId(workflow.id)}
              >
                {TEXT.TEST}
              </Button>
            </>
          ),
          details: TEXT.SUMMARY(
            ENTITY_LABELS[workflow.entityType],
            EVENT_LABELS[workflow.event],
            workflow.actions.length,
            workflow.runCount
          ),
          deleteMessage: TEXT.DELETE_CONFIRM(workflow.name),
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
        <WorkflowForm
          key={editing?.id ?? 'new'}
          initial={current}
          options={options}
          isSaving={page.isSaving}
          error={page.saveError}
          onSubmit={input => page.save({ ...input, id: current?.id }, close)}
        />
      </Modal>
      <WorkflowTestModal
        key={testingId ?? 'none'}
        workflow={testing}
        result={page.test.result}
        isRunning={page.test.isRunning}
        error={page.test.error}
        fieldLabel={field =>
          (testing && RULE_FIELD_LABELS[testing.entityType][field]) ?? field
        }
        onRun={entityId => testing && page.test.run(testing.id, entityId)}
        onClose={closeTest}
      />
    </div>
  );
}
