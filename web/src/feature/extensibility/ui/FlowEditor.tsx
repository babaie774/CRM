'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';
import { rialsToTomans, tomansToRials } from '@/shared/utils/format';

import {
  EXT_TEXT as TEXT,
  ROLE_LABELS,
  TENANT_ROLES,
} from '../constants/ext-text';
import type { ApprovalFlowInfo, RoleType } from '../hooks/types';

import { RowBox } from './ext-ui';

interface StepDraft {
  label: string;
  role: RoleType;
}

interface FlowBody {
  key: string;
  name: string;
  steps: StepDraft[];
  autoApproveBelow: number | null;
  isActive: boolean;
}

const ROLE_OPTIONS = TENANT_ROLES.map(role => ({
  value: role,
  label: ROLE_LABELS[role] ?? role,
}));

/** Name, ordered steps and the auto-approve amount of one flow. */
export function FlowEditor({
  flow,
  save,
  onDone,
}: {
  flow: ApprovalFlowInfo | null;
  save: MutationState<{ id?: string; body: FlowBody }>;
  onDone: () => void;
}) {
  const [steps, setSteps] = useState<StepDraft[]>(
    flow?.steps.map(step => ({
      label: step.label,
      role: step.role ?? 'MANAGER',
    })) ?? [{ label: '', role: 'MANAGER' }]
  );
  const [isActive, setActive] = useState(flow?.isActive ?? true);
  const update = (index: number, next: StepDraft) =>
    setSteps(current =>
      current.map((item, at) => (at === index ? next : item))
    );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const limit = String(form.get('autoApproveBelow') ?? '').trim();
    save.run(
      {
        id: flow?.id,
        body: {
          key: flow?.key ?? String(form.get('key') ?? '').trim(),
          name: String(form.get('name') ?? '').trim(),
          steps,
          autoApproveBelow: limit ? tomansToRials(Number(limit)) : null,
          isActive,
        },
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {!flow ? (
        <TextField
          name="key"
          label={TEXT.KEY}
          hint={TEXT.KEY_HINT}
          dir="ltr"
          required
        />
      ) : null}
      <TextField
        name="name"
        label={TEXT.NAME}
        required
        defaultValue={flow?.name ?? ''}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">{TEXT.STEPS}</legend>
        {steps.map((step, index) => (
          <RowBox
            key={index}
            removeLabel={TEXT.REMOVE}
            onRemove={
              steps.length > 1
                ? () =>
                    setSteps(current => current.filter((_, at) => at !== index))
                : undefined
            }
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <TextField
                label={`${TEXT.STEP_LABEL} ${index + 1}`}
                required
                value={step.label}
                onChange={event =>
                  update(index, { ...step, label: event.target.value })
                }
              />
              <SelectField
                label={TEXT.STEP_ROLE}
                options={ROLE_OPTIONS}
                value={step.role}
                onChange={event =>
                  update(index, {
                    ...step,
                    role: event.target.value as RoleType,
                  })
                }
              />
            </div>
          </RowBox>
        ))}
        <div>
          <Button
            variant="secondary"
            onClick={() =>
              setSteps(current => [...current, { label: '', role: 'OWNER' }])
            }
          >
            {TEXT.ADD_STEP}
          </Button>
        </div>
      </fieldset>
      <TextField
        name="autoApproveBelow"
        label={TEXT.AUTO_APPROVE}
        type="number"
        min={0}
        dir="ltr"
        defaultValue={
          flow?.autoApproveBelow ? rialsToTomans(flow.autoApproveBelow) : ''
        }
      />
      <CheckboxField
        label={TEXT.ACTIVE}
        checked={isActive}
        onChange={setActive}
      />
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
