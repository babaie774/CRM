'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatTomans } from '@/shared/utils/format';

import { EXT_TEXT as TEXT, listSeparator } from '../constants/ext-text';
import type { ApprovalFlowInfo } from '../hooks/types';
import { useFlowSettings } from '../hooks/useApprovals';

import { Hint } from './ext-ui';
import { FlowEditor } from './FlowEditor';
import { VersionsPanel } from './VersionsPanel';

/** Approval flows of the business (24.07). */
export function FlowsPage() {
  const page = useFlowSettings();
  const [editing, setEditing] = useState<ApprovalFlowInfo | 'new' | null>(null);
  const current = editing === 'new' ? null : editing;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.FLOWS_TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>{TEXT.NEW_FLOW}</Button>
          ) : null
        }
      />
      <Hint>{TEXT.FLOWS_HINT}</Hint>
      {!page.canEdit ? <Hint>{TEXT.READ_ONLY}</Hint> : null}
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && page.flows.length === 0 ? (
          <EmptyState text={TEXT.NO_FLOWS} />
        ) : null}
        {page.flows.length > 0 ? (
          <DataTable
            caption={TEXT.FLOWS_TITLE}
            heads={[TEXT.NAME, TEXT.STEPS, TEXT.AUTO_APPROVE, TEXT.STATE, '']}
            rows={page.flows.map(flow => ({
              key: flow.id,
              cells: [
                flow.name,
                flow.steps.map(step => step.label).join(listSeparator()),
                flow.autoApproveBelow
                  ? formatTomans(flow.autoApproveBelow)
                  : '—',
                <span key="state" className="flex flex-wrap gap-1">
                  <Chip
                    label={flow.isActive ? TEXT.ACTIVE : TEXT.INACTIVE}
                    tone={flow.isActive ? 'good' : 'neutral'}
                  />
                  {flow.packageKey ? (
                    <Chip label={TEXT.PACKAGE_ITEM} tone="info" />
                  ) : null}
                </span>,
                page.canEdit ? (
                  <Button
                    key="edit"
                    variant="ghost"
                    onClick={() => setEditing(flow)}
                  >
                    {TEXT.EDIT}
                  </Button>
                ) : (
                  ''
                ),
              ],
            }))}
          />
        ) : null}
      </section>
      <Modal
        title={current?.name ?? TEXT.NEW_FLOW}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <FlowEditor
          key={current ? `${current.id}-${current.version}` : 'new'}
          flow={current}
          save={page.save}
          onDone={() => setEditing(null)}
        />
        {current ? (
          <div className="mt-4">
            <VersionsPanel kind="approval_flow" refId={current.id} />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
