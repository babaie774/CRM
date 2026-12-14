'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import type { MutationState } from '@/shared/hooks/mutation-state';

import {
  CLINIC_TEXT as TEXT,
  ROLE_LABELS,
  toOptions,
} from '../constants/clinic-text';
import type { ClinicMember, ClinicRole } from '../hooks/types';

interface MembersPanelProps {
  members: ClinicMember[];
  users: SelectOption[];
  isManager: boolean;
  save: MutationState<{
    userId: string;
    role: ClinicRole;
    department: string | null;
    canSeeClinical: boolean;
  }>;
  remove: MutationState<string>;
}

/** Who is a doctor, nurse, receptionist or cashier, and who sees clinical data (28.08). */
export function MembersPanel(props: MembersPanelProps) {
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState<ClinicRole>('doctor');
  const [department, setDepartment] = useState('');
  const [canSee, setCanSee] = useState(true);

  const edit = (member: ClinicMember) => {
    setUserId(member.userId);
    setRole(member.role);
    setDepartment(member.department ?? '');
    setCanSee(member.canSeeClinical);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.save.run(
      {
        userId,
        role,
        department: department.trim() || null,
        canSeeClinical: canSee,
      },
      () => {
        setUserId('');
        setDepartment('');
      }
    );
  };

  return (
    <Panel title={TEXT.MEMBERS}>
      <div className="flex flex-col gap-4">
        {props.members.length === 0 ? (
          <EmptyState text={TEXT.MEMBERS_EMPTY} />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {props.members.map(member => (
              <li
                key={member.userId}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <span className="flex flex-col">
                  <strong>{member.userName ?? TEXT.NO_VALUE}</strong>
                  <span className="text-xs text-muted">
                    {ROLE_LABELS[member.role]}
                    {member.department
                      ? `${COMMON_TEXT.LIST_SEPARATOR}${member.department}`
                      : ''}
                    {COMMON_TEXT.LIST_SEPARATOR}
                    {member.canSeeClinical
                      ? TEXT.CLINICAL_YES
                      : TEXT.CLINICAL_NO}
                  </span>
                </span>
                {props.isManager ? (
                  <span className="flex gap-1">
                    <Button variant="ghost" onClick={() => edit(member)}>
                      {TEXT.EDIT}
                    </Button>
                    <Button
                      variant="ghost"
                      isBusy={props.remove.isBusy}
                      onClick={() => props.remove.run(member.userId)}
                    >
                      {TEXT.REMOVE}
                    </Button>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {props.isManager ? (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <SelectField
                label={TEXT.USER}
                required
                placeholder={TEXT.USER}
                options={props.users}
                value={userId}
                onChange={event => setUserId(event.target.value)}
              />
              <SelectField
                label={TEXT.ROLE}
                options={toOptions(ROLE_LABELS)}
                value={role}
                onChange={event => setRole(event.target.value as ClinicRole)}
              />
            </div>
            <TextField
              label={TEXT.DEPARTMENT}
              value={department}
              onChange={event => setDepartment(event.target.value)}
            />
            <CheckboxField
              label={TEXT.CAN_SEE_CLINICAL}
              checked={canSee}
              onChange={setCanSee}
            />
            <FormFooter
              label={TEXT.SAVE}
              isSaving={props.save.isBusy}
              error={props.save.error ?? props.remove.error}
            />
          </form>
        ) : null}
      </div>
    </Panel>
  );
}
