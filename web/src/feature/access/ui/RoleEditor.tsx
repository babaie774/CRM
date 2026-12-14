'use client';

import type { FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';

import { ROLE_LABELS, ROLES_TEXT } from '../constants/access-text';
import type { RoleType } from '../hooks/types';
import type { RolesState } from '../hooks/useRoles';

import { HiddenFieldsPicker, RoleMatrix } from './RoleMatrix';

const BASE_ROLES: RoleType[] = ['MANAGER', 'AGENT'];

export function RoleEditor({ roles }: { roles: RolesState }) {
  const draft = roles.draft;
  const options = roles.options;
  if (!draft || !options) return null;
  const input = draft.input;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    roles.save.run();
  };

  return (
    <Panel title={draft.id ? input.name || ROLES_TEXT.EDIT : ROLES_TEXT.NEW}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label={ROLES_TEXT.NAME}
            required
            maxLength={80}
            value={input.name}
            onChange={event =>
              roles.change({ ...input, name: event.target.value })
            }
          />
          <SelectField
            label={ROLES_TEXT.BASE}
            options={BASE_ROLES.map(role => ({
              value: role,
              label: ROLE_LABELS[role] ?? role,
            }))}
            value={input.baseRole}
            onChange={event =>
              roles.change({
                ...input,
                baseRole: event.target.value as RoleType,
              })
            }
          />
        </div>
        <p className="text-xs text-muted">{ROLES_TEXT.BASE_HINT}</p>
        <TextAreaField
          label={ROLES_TEXT.DESCRIPTION}
          rows={2}
          maxLength={300}
          value={input.description ?? ''}
          onChange={event =>
            roles.change({ ...input, description: event.target.value })
          }
        />
        <h3 className="text-sm font-bold">{ROLES_TEXT.MATRIX}</h3>
        <RoleMatrix options={options} input={input} onChange={roles.change} />
        <h3 className="text-sm font-bold">{ROLES_TEXT.HIDDEN}</h3>
        <HiddenFieldsPicker
          options={options}
          input={input}
          onChange={roles.change}
        />
        <div className="flex justify-start">
          <Button variant="secondary" onClick={roles.close}>
            {ROLES_TEXT.CANCEL}
          </Button>
        </div>
        <FormFooter
          label={ROLES_TEXT.SAVE}
          isSaving={roles.save.isBusy}
          error={roles.save.error}
        />
      </form>
    </Panel>
  );
}
