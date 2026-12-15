'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';

import { ROLE_LABELS, USERS_TEXT } from '../constants/access-text';
import type { RoleType } from '../hooks/types';
import type { UsersState } from '../hooks/useUsers';

const PASSWORD_MIN = 8;
const NEW_USER = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  role: 'AGENT' as RoleType,
  teamId: '',
};

export function NewUserForm({ state }: { state: UsersState }) {
  const [form, setForm] = useState(NEW_USER);
  const [isDone, setIsDone] = useState(false);
  const set = (patch: Partial<typeof NEW_USER>) => {
    setIsDone(false);
    setForm(current => ({ ...current, ...patch }));
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.create.run(
      {
        fullName: form.fullName,
        phone: form.phone,
        password: form.password,
        role: form.role,
        ...(form.email ? { email: form.email } : {}),
        ...(form.teamId ? { teamId: form.teamId } : {}),
      },
      () => {
        setForm(NEW_USER);
        setIsDone(true);
      }
    );
  };

  return (
    <Panel title={USERS_TEXT.NEW_USER}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <TextField
            label={USERS_TEXT.NAME}
            required
            value={form.fullName}
            onChange={event => set({ fullName: event.target.value })}
          />
          <TextField
            label={USERS_TEXT.PHONE}
            required
            dir="ltr"
            inputMode="tel"
            pattern="09[0-9]{9}"
            value={form.phone}
            onChange={event => set({ phone: event.target.value })}
          />
          <TextField
            label={USERS_TEXT.EMAIL}
            type="email"
            dir="ltr"
            value={form.email}
            onChange={event => set({ email: event.target.value })}
          />
          <TextField
            label={USERS_TEXT.PASSWORD}
            type="password"
            dir="ltr"
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN}
            value={form.password}
            onChange={event => set({ password: event.target.value })}
          />
          <SelectField
            label={USERS_TEXT.ROLE}
            options={(['MANAGER', 'AGENT'] as RoleType[]).map(role => ({
              value: role,
              label: ROLE_LABELS[role] ?? role,
            }))}
            value={form.role}
            onChange={event => set({ role: event.target.value as RoleType })}
          />
          <SelectField
            label={USERS_TEXT.TEAM}
            options={[
              { value: '', label: USERS_TEXT.NO_TEAM },
              ...state.teams.map(team => ({
                value: team.id,
                label: team.name,
              })),
            ]}
            value={form.teamId}
            onChange={event => set({ teamId: event.target.value })}
          />
        </div>
        {isDone ? (
          <p role="status" className="text-sm text-good">
            {USERS_TEXT.CREATED}
          </p>
        ) : null}
        <FormFooter
          label={USERS_TEXT.CREATE}
          isSaving={state.create.isBusy}
          error={state.create.error}
        />
      </form>
    </Panel>
  );
}

/** Work groups such as a branch sales team or an evening shift (12.02). */
export function TeamsPanel({
  state,
  leaders,
}: {
  state: UsersState;
  leaders: { value: string; label: string }[];
}) {
  const [name, setName] = useState('');
  const [leaderUserId, setLeaderUserId] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.saveTeam.run({ name, leaderUserId: leaderUserId || null }, () => {
      setName('');
      setLeaderUserId('');
    });
  };
  const nameOf = (id: string | null) =>
    leaders.find(item => item.value === id)?.label ?? USERS_TEXT.NO_LEADER;

  return (
    <Panel title={USERS_TEXT.TEAMS}>
      {state.teams.length === 0 ? (
        <EmptyState text={USERS_TEXT.NO_TEAMS} />
      ) : (
        <ul className="mb-4 divide-y divide-line">
          {state.teams.map(team => (
            <li
              key={team.id}
              className="flex items-center justify-between gap-3 py-2"
            >
              <span>
                <span className="font-bold">{team.name}</span>
                <span className="text-xs text-muted">
                  {' '}
                  · {nameOf(team.leaderUserId)}
                </span>
              </span>
              <Button
                variant="danger"
                aria-label={USERS_TEXT.DELETE_TEAM(team.name)}
                isBusy={state.deleteTeam.isBusy}
                onClick={() => state.deleteTeam.run(team.id)}
              >
                ×
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={USERS_TEXT.TEAM_NAME}
          required
          value={name}
          onChange={event => setName(event.target.value)}
        />
        <SelectField
          label={USERS_TEXT.TEAM_LEADER}
          options={[{ value: '', label: USERS_TEXT.NO_LEADER }, ...leaders]}
          value={leaderUserId}
          onChange={event => setLeaderUserId(event.target.value)}
        />
        <div className="sm:col-span-2">
          <FormFooter
            label={USERS_TEXT.ADD_TEAM}
            isSaving={state.saveTeam.isBusy}
            error={state.saveTeam.error ?? state.deleteTeam.error}
          />
        </div>
      </form>
    </Panel>
  );
}
