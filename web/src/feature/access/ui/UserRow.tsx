'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { formatDateTime } from '@/shared/utils/format';

import { ROLE_LABELS, USERS_TEXT } from '../constants/access-text';
import type { RoleType, TenantUser } from '../hooks/types';
import type { UsersState } from '../hooks/useUsers';

const SELECT_CLASS =
  'min-h-9 rounded-md border border-line bg-surface px-2 text-sm focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60';
const CELL_CLASS = 'px-4 py-2';
const PASSWORD_MIN = 8;
const EDITABLE_ROLES: RoleType[] = ['MANAGER', 'AGENT'];

export function UserRow({
  user,
  state,
}: {
  user: TenantUser;
  state: UsersState;
}) {
  const [isResetOpen, setIsResetOpen] = useState(false);
  const isOwner = user.role === 'OWNER';
  const update = (body: Parameters<UsersState['update']['run']>[0]['body']) =>
    state.update.run({ id: user.id, body });

  return (
    <tr>
      <td className={CELL_CLASS}>
        <p className="font-bold">{user.fullName}</p>
        <p className="text-xs text-muted" dir="ltr">
          {user.phone}
        </p>
      </td>
      <td className={CELL_CLASS}>
        {isOwner ? (
          ROLE_LABELS.OWNER
        ) : (
          <select
            aria-label={USERS_TEXT.ROLE_OF(user.fullName)}
            className={SELECT_CLASS}
            value={user.role}
            onChange={event => update({ role: event.target.value as RoleType })}
          >
            {EDITABLE_ROLES.map(role => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        )}
      </td>
      <td className={CELL_CLASS}>
        <select
          aria-label={USERS_TEXT.CUSTOM_ROLE_OF(user.fullName)}
          className={SELECT_CLASS}
          value={state.customRoleOf(user.id)}
          disabled={isOwner}
          onChange={event =>
            state.assign.run({
              userId: user.id,
              roleId: event.target.value || null,
            })
          }
        >
          <option value="">{USERS_TEXT.BUILT_IN}</option>
          {state.customRoles.map(role => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </td>
      <td className={CELL_CLASS}>
        <select
          aria-label={USERS_TEXT.TEAM_OF(user.fullName)}
          className={SELECT_CLASS}
          value={user.teamId ?? ''}
          onChange={event => update({ teamId: event.target.value || null })}
        >
          <option value="">{USERS_TEXT.NO_TEAM}</option>
          {state.teams.map(team => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </td>
      <td className={`${CELL_CLASS} whitespace-nowrap`}>
        {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : USERS_TEXT.NEVER}
      </td>
      <td className={CELL_CLASS}>
        <div className="flex justify-end gap-2">
          {isOwner ? null : (
            <Button
              variant="secondary"
              aria-label={
                user.isActive
                  ? USERS_TEXT.DEACTIVATE(user.fullName)
                  : USERS_TEXT.ACTIVATE(user.fullName)
              }
              onClick={() => update({ isActive: !user.isActive })}
            >
              {user.isActive ? USERS_TEXT.ACTIVE : USERS_TEXT.INACTIVE}
            </Button>
          )}
          <Button
            variant="secondary"
            aria-label={USERS_TEXT.RESET_OF(user.fullName)}
            onClick={() => setIsResetOpen(true)}
          >
            {USERS_TEXT.RESET}
          </Button>
        </div>
        <ResetPasswordModal
          user={user}
          state={state}
          isOpen={isResetOpen}
          onClose={() => setIsResetOpen(false)}
        />
      </td>
    </tr>
  );
}

function ResetPasswordModal({
  user,
  state,
  isOpen,
  onClose,
}: {
  user: TenantUser;
  state: UsersState;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [password, setPassword] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.resetPassword.run({ id: user.id, password }, () => {
      setPassword('');
      onClose();
    });
  };
  return (
    <Modal
      title={USERS_TEXT.RESET_OF(user.fullName)}
      isOpen={isOpen}
      onClose={onClose}
    >
      <form onSubmit={submit} className="flex flex-col gap-3">
        <TextField
          label={USERS_TEXT.NEW_PASSWORD}
          type="password"
          dir="ltr"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN}
          value={password}
          onChange={event => setPassword(event.target.value)}
        />
        <FormFooter
          label={USERS_TEXT.RESET}
          isSaving={state.resetPassword.isBusy}
          error={state.resetPassword.error}
        />
      </form>
    </Modal>
  );
}
