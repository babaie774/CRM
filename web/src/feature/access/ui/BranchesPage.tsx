'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import { BRANCHES_TEXT, KIND_LABELS, labelOf } from '../constants/access-text';
import type { OrgUnit } from '../hooks/types';
import { useBranches } from '../hooks/useBranches';
import { toTreeRows } from '../utils/unit-tree';

import { MembersModal, UnitForm } from './UnitForms';

const INDENT_CLASSES = ['ps-0', 'ps-6', 'ps-12', 'ps-18', 'ps-24'];

export function BranchesPage() {
  const state = useBranches();
  const [membersOf, setMembersOf] = useState<OrgUnit | null>(null);
  const [toDelete, setToDelete] = useState<OrgUnit | null>(null);
  const rows = toTreeRows(state.units);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={BRANCHES_TEXT.TITLE} />
      <p className="text-sm text-muted">{BRANCHES_TEXT.HINT}</p>
      <UnitForm state={state} />
      <Panel title={BRANCHES_TEXT.TREE}>
        {state.isLoading ? <LoadingRows /> : null}
        {state.hasError ? <ErrorNote text={BRANCHES_TEXT.LOAD_ERROR} /> : null}
        {!state.isLoading && !state.hasError && rows.length === 0 ? (
          <EmptyState text={BRANCHES_TEXT.EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {rows.map(({ unit, depth }) => (
            <li
              key={unit.id}
              className={`flex flex-wrap items-center justify-between gap-3 py-2 ${INDENT_CLASSES[Math.min(depth, INDENT_CLASSES.length - 1)]}`}
            >
              <span>
                <span className="font-bold">{unit.name}</span>
                <span className="text-xs text-muted">
                  {' '}
                  · {labelOf(KIND_LABELS, unit.kind)} ·{' '}
                  {BRANCHES_TEXT.MEMBERS_COUNT(
                    formatNumber(unit.memberIds.length)
                  )}
                </span>
              </span>
              <span className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  aria-label={BRANCHES_TEXT.MEMBERS(unit.name)}
                  onClick={() => setMembersOf(unit)}
                >
                  {BRANCHES_TEXT.MEMBERS_COUNT(
                    formatNumber(unit.memberIds.length)
                  )}
                </Button>
                <Button
                  variant="secondary"
                  aria-label={BRANCHES_TEXT.EDIT(unit.name)}
                  onClick={() => state.startEdit(unit.id)}
                >
                  {BRANCHES_TEXT.EDIT_SHORT}
                </Button>
                <Button
                  variant="danger"
                  aria-label={BRANCHES_TEXT.DELETE(unit.name)}
                  onClick={() => setToDelete(unit)}
                >
                  ×
                </Button>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      {membersOf ? (
        <MembersModal
          key={membersOf.id}
          unit={membersOf}
          state={state}
          onClose={() => setMembersOf(null)}
        />
      ) : null}
      <ConfirmModal
        title={toDelete ? BRANCHES_TEXT.DELETE(toDelete.name) : ''}
        message={toDelete ? BRANCHES_TEXT.DELETE_CONFIRM(toDelete.name) : ''}
        confirmLabel={toDelete ? BRANCHES_TEXT.DELETE(toDelete.name) : ''}
        isOpen={Boolean(toDelete)}
        isBusy={state.remove.isBusy}
        error={state.remove.error}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete && state.remove.run(toDelete.id, () => setToDelete(null))
        }
      />
    </div>
  );
}
