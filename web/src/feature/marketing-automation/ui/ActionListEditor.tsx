'use client';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';

import {
  ACTION_LABELS,
  ACTION_TEXT as TEXT,
} from '../constants/automation-text';
import type { ActionOptions } from '../hooks/useOptionLists';
import type { RuleAction, RuleActionType } from '../hooks/types';

export type EditableAction = RuleAction & { delayHours?: number };

interface ActionListEditorProps {
  legend: string;
  actions: EditableAction[];
  options: ActionOptions;
  /** Sequence steps carry a wait before each one. */
  hasDelay?: boolean;
  /** Lead workflows may hand the lead to someone. */
  canAssign?: boolean;
  onChange: (actions: EditableAction[]) => void;
}

const digits = (value: string) => value.replace(/\D/g, '');
const numberOrNull = (value: string) => {
  const clean = digits(value);
  return clean ? Number(clean) : null;
};

const typeOptions = (canAssign: boolean) =>
  (Object.keys(ACTION_LABELS) as RuleActionType[])
    .filter(type => canAssign || type !== 'assign_lead')
    .map(type => ({ value: type, label: ACTION_LABELS[type] }));

const NEEDS_TEXT = new Set<RuleActionType>(['create_task', 'notify']);
const NEEDS_USER = new Set<RuleActionType>([
  'create_task',
  'notify',
  'assign_lead',
]);

/** Rows of actions: a type plus only the fields that type uses. */
export function ActionListEditor(props: ActionListEditorProps) {
  const { actions, options } = props;
  const update = (index: number, patch: Partial<EditableAction>) =>
    props.onChange(
      actions.map((action, at) =>
        at === index ? { ...action, ...patch } : action
      )
    );
  const add = () =>
    props.onChange([
      ...actions,
      props.hasDelay
        ? { type: 'create_task', text: '', delayHours: 24 }
        : { type: 'create_task', text: '' },
    ]);

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-bold">{props.legend}</legend>
      {actions.map((action, index) => (
        <div
          key={index}
          className="grid grid-cols-1 gap-3 rounded-lg border border-line p-3 sm:grid-cols-2"
        >
          {props.hasDelay ? (
            <TextField
              label={`${TEXT.STEP(index + 1)}: ${TEXT.DELAY_HOURS}`}
              inputMode="numeric"
              dir="ltr"
              value={String(action.delayHours ?? 0)}
              onChange={event =>
                update(index, {
                  delayHours: numberOrNull(event.target.value) ?? 0,
                })
              }
            />
          ) : null}
          <SelectField
            label={`${TEXT.TYPE} ${index + 1}`}
            options={typeOptions(props.canAssign ?? false)}
            value={action.type}
            onChange={event =>
              update(index, { type: event.target.value as RuleActionType })
            }
          />
          {NEEDS_TEXT.has(action.type) ? (
            <TextField
              label={TEXT.TEXT}
              required
              value={action.text ?? ''}
              onChange={event => update(index, { text: event.target.value })}
            />
          ) : null}
          {NEEDS_USER.has(action.type) ? (
            <SelectField
              label={TEXT.USER}
              placeholder={
                action.type === 'assign_lead' ? TEXT.CHOOSE : TEXT.USER_DEFAULT
              }
              required={action.type === 'assign_lead'}
              options={options.users}
              value={action.userId ?? ''}
              onChange={event =>
                update(index, { userId: event.target.value || null })
              }
            />
          ) : null}
          {action.type === 'create_task' ? (
            <TextField
              label={TEXT.DUE_HOURS}
              inputMode="numeric"
              dir="ltr"
              value={action.dueInHours == null ? '' : String(action.dueInHours)}
              onChange={event =>
                update(index, { dueInHours: numberOrNull(event.target.value) })
              }
            />
          ) : null}
          {action.type === 'send_sms' ? (
            <SelectField
              label={TEXT.TEMPLATE}
              placeholder={TEXT.CHOOSE}
              required
              options={options.templates}
              value={action.templateId ?? ''}
              onChange={event =>
                update(index, { templateId: event.target.value || null })
              }
            />
          ) : null}
          {action.type === 'enroll_sequence' ? (
            <SelectField
              label={TEXT.SEQUENCE}
              placeholder={TEXT.CHOOSE}
              required
              options={options.sequences}
              value={action.sequenceId ?? ''}
              onChange={event =>
                update(index, { sequenceId: event.target.value || null })
              }
            />
          ) : null}
          <div className="flex items-end justify-end sm:col-span-2">
            <Button
              variant="secondary"
              onClick={() =>
                props.onChange(actions.filter((_, at) => at !== index))
              }
            >
              {TEXT.REMOVE}
            </Button>
          </div>
        </div>
      ))}
      <div>
        <Button variant="secondary" onClick={add}>
          {TEXT.ADD}
        </Button>
      </div>
    </fieldset>
  );
}
