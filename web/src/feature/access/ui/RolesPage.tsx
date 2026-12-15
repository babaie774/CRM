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

import { ROLE_LABELS, ROLES_TEXT } from '../constants/access-text';
import type { CustomRole } from '../hooks/types';
import { useRoles } from '../hooks/useRoles';

import { RoleEditor } from './RoleEditor';

export function RolesPage() {
  const roles = useRoles();
  const [toDelete, setToDelete] = useState<CustomRole | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={ROLES_TEXT.TITLE}
        actions={<Button onClick={roles.startNew}>{ROLES_TEXT.NEW}</Button>}
      />
      <p className="text-sm text-muted">{ROLES_TEXT.HINT}</p>
      {roles.isSaved ? (
        <p role="status" className="text-sm text-good">
          {ROLES_TEXT.SAVED}
        </p>
      ) : null}
      {roles.options?.presets.length ? (
        <Panel title={ROLES_TEXT.PRESETS}>
          <div className="flex flex-wrap gap-2">
            {roles.options.presets.map(preset => (
              <Button
                key={preset.key}
                variant="secondary"
                aria-label={ROLES_TEXT.PRESET_USE(preset.name)}
                onClick={() => roles.startFromPreset(preset.key)}
              >
                {preset.name}
              </Button>
            ))}
          </div>
        </Panel>
      ) : null}
      <RoleEditor roles={roles} />
      <Panel title={ROLES_TEXT.LIST}>
        {roles.isLoading ? <LoadingRows /> : null}
        {roles.hasError ? <ErrorNote text={ROLES_TEXT.LOAD_ERROR} /> : null}
        {!roles.isLoading && !roles.hasError && roles.roles.length === 0 ? (
          <EmptyState text={ROLES_TEXT.EMPTY} />
        ) : null}
        <ul className="divide-y divide-line">
          {roles.roles.map(role => (
            <li
              key={role.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="font-bold">{role.name}</p>
                <p className="text-xs text-muted">
                  {ROLE_LABELS[role.baseRole] ?? role.baseRole} ·{' '}
                  {ROLES_TEXT.USERS(formatNumber(role.userCount))}
                  {role.description ? ` · ${role.description}` : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  aria-label={`${ROLES_TEXT.EDIT} ${role.name}`}
                  onClick={() => roles.startEdit(role.id)}
                >
                  {ROLES_TEXT.EDIT}
                </Button>
                <Button
                  variant="danger"
                  aria-label={`${ROLES_TEXT.DELETE} ${role.name}`}
                  onClick={() => setToDelete(role)}
                >
                  {ROLES_TEXT.DELETE}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
      <ConfirmModal
        title={ROLES_TEXT.DELETE}
        message={toDelete ? ROLES_TEXT.DELETE_CONFIRM(toDelete.name) : ''}
        confirmLabel={ROLES_TEXT.DELETE}
        isOpen={Boolean(toDelete)}
        isBusy={roles.remove.isBusy}
        error={roles.remove.error}
        onClose={() => setToDelete(null)}
        onConfirm={() =>
          toDelete && roles.remove.run(toDelete.id, () => setToDelete(null))
        }
      />
    </div>
  );
}
