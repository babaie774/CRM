'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';

import {
  ENTITY_LABELS,
  EVENT_LABELS,
  OPERATOR_LABELS,
  RULE_FIELD_LABELS,
  WORKFLOW_TEXT as TEXT,
} from '../constants/automation-text';
import type { ActionOptions } from '../hooks/useOptionLists';
import type {
  ConditionOperator,
  RuleCondition,
  RuleEntityType,
  RuleEvent,
  SaveWorkflowInput,
  Workflow,
} from '../hooks/types';

import { ActionListEditor, type EditableAction } from './ActionListEditor';
import { ConditionRows } from './ConditionRows';

interface WorkflowFormProps {
  initial: Workflow | null;
  options: ActionOptions;
  isSaving: boolean;
  error?: string;
  onSubmit: (input: SaveWorkflowInput) => void;
}

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));
const NO_VALUE = new Set<ConditionOperator>(['is_set', 'is_empty']);
const OPERATORS = toOptions(OPERATOR_LABELS);

export function WorkflowForm(props: WorkflowFormProps) {
  const initial = props.initial;
  const [name, setName] = useState(initial?.name ?? '');
  const [entityType, setEntityType] = useState<RuleEntityType>(
    initial?.entityType ?? 'lead'
  );
  const [event, setEvent] = useState<RuleEvent>(initial?.event ?? 'created');
  const [watchField, setWatchField] = useState(initial?.watchField ?? '');
  const [delay, setDelay] = useState(String(initial?.delayMinutes ?? 0));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [conditions, setConditions] = useState<RuleCondition[]>(
    initial?.conditions ?? []
  );
  const [actions, setActions] = useState<EditableAction[]>(
    initial?.actions ?? [{ type: 'create_task', text: '' }]
  );
  const [elseActions, setElseActions] = useState<EditableAction[]>(
    initial?.elseActions ?? []
  );

  const fields = toOptions(RULE_FIELD_LABELS[entityType]);
  const changeEntity = (next: RuleEntityType) => {
    setEntityType(next);
    setConditions([]);
    setWatchField('');
  };
  const updateCondition = (index: number, patch: Partial<RuleCondition>) =>
    setConditions(rows =>
      rows.map((row, at) => (at === index ? { ...row, ...patch } : row))
    );
  const submit = (formEvent: FormEvent) => {
    formEvent.preventDefault();
    props.onSubmit({
      name: name.trim(),
      entityType,
      event,
      watchField: event === 'updated' && watchField ? watchField : null,
      conditions,
      actions,
      elseActions,
      delayMinutes: Number(delay.replace(/\D/g, '')) || 0,
      isActive,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextField
        label={TEXT.NAME}
        value={name}
        required
        onChange={change => setName(change.target.value)}
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SelectField
          label={TEXT.ENTITY}
          options={toOptions(ENTITY_LABELS)}
          value={entityType}
          onChange={change =>
            changeEntity(change.target.value as RuleEntityType)
          }
        />
        <SelectField
          label={TEXT.EVENT}
          options={toOptions(EVENT_LABELS)}
          value={event}
          onChange={change => setEvent(change.target.value as RuleEvent)}
        />
        {event === 'updated' ? (
          <SelectField
            label={TEXT.WATCH_FIELD}
            placeholder={TEXT.ANY_FIELD}
            options={fields}
            value={watchField}
            onChange={change => setWatchField(change.target.value)}
          />
        ) : null}
        <TextField
          label={TEXT.DELAY}
          inputMode="numeric"
          dir="ltr"
          value={delay}
          onChange={change => setDelay(change.target.value)}
        />
      </div>
      <ConditionRows<RuleCondition>
        legend={TEXT.CONDITIONS}
        emptyText={TEXT.NO_CONDITIONS}
        addLabel={TEXT.ADD_CONDITION}
        removeLabel={TEXT.REMOVE_CONDITION}
        rows={conditions}
        fieldLabel={TEXT.FIELD}
        fieldOptions={fields}
        fieldOf={row => row.field}
        middle={(row, index) => (
          <SelectField
            label={`${TEXT.OPERATOR} ${index + 1}`}
            options={OPERATORS}
            value={row.operator}
            onChange={change =>
              updateCondition(index, {
                operator: change.target.value as ConditionOperator,
              })
            }
          />
        )}
        value={(row, index) =>
          NO_VALUE.has(row.operator) ? (
            <span />
          ) : (
            <TextField
              label={`${TEXT.VALUE} ${index + 1}`}
              value={row.value ?? ''}
              onChange={change =>
                updateCondition(index, { value: change.target.value })
              }
            />
          )
        }
        newRow={() => ({
          field: fields[0]?.value ?? '',
          operator: 'equals',
          value: '',
        })}
        onFieldChange={(index, field) => updateCondition(index, { field })}
        onChange={setConditions}
      />
      <ActionListEditor
        legend={TEXT.THEN}
        actions={actions}
        options={props.options}
        canAssign={entityType === 'lead'}
        onChange={setActions}
      />
      <ActionListEditor
        legend={TEXT.ELSE}
        actions={elseActions}
        options={props.options}
        canAssign={entityType === 'lead'}
        onChange={setElseActions}
      />
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={isActive}
        onChange={setIsActive}
      />
      <FormFooter
        label={TEXT.SAVE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}
