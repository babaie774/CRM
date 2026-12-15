'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';

import {
  ACTION_LABELS,
  OPERATOR_LABELS,
  WORKFLOW_TEXT as TEXT,
} from '../constants/automation-text';
import type { Workflow, WorkflowTestResult } from '../hooks/types';

interface WorkflowTestModalProps {
  workflow: Workflow | null;
  result?: WorkflowTestResult;
  isRunning: boolean;
  error?: string;
  fieldLabel: (field: string) => string;
  onRun: (entityId: string) => void;
  onClose: () => void;
}

/** A dry run of one workflow on one record. */
export function WorkflowTestModal(props: WorkflowTestModalProps) {
  const [entityId, setEntityId] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onRun(entityId.trim());
  };
  const result = props.result;

  return (
    <Modal
      title={TEXT.TEST_TITLE}
      isOpen={props.workflow !== null}
      onClose={props.onClose}
    >
      <form onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-sm text-muted">{TEXT.TEST_HINT}</p>
        <TextField
          label={TEXT.RECORD_ID}
          dir="ltr"
          required
          value={entityId}
          onChange={event => setEntityId(event.target.value)}
        />
        {props.error ? (
          <p role="alert" className="text-sm text-danger">
            {props.error}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" isBusy={props.isRunning}>
            {TEXT.RUN_TEST}
          </Button>
        </div>
      </form>
      {result ? (
        <div role="status" className="mt-4 flex flex-col gap-2 text-sm">
          <ul className="flex flex-col gap-1">
            {result.conditions.map((condition, index) => (
              <li
                key={index}
                className={condition.passed ? 'text-good' : 'text-danger'}
              >
                {condition.passed ? '✓' : '✗'}{' '}
                {props.fieldLabel(condition.field)}{' '}
                {OPERATOR_LABELS[condition.operator]} {condition.expected ?? ''}{' '}
                ({TEXT.ACTUAL(condition.actual ?? '—')})
              </li>
            ))}
          </ul>
          <p className="font-bold">
            {result.passed ? TEXT.PASSED : TEXT.FAILED}
          </p>
          {result.actions.length === 0 ? (
            <p>{TEXT.NOTHING}</p>
          ) : (
            <ul className="list-inside list-disc">
              {result.actions.map((action, index) => (
                <li key={index}>
                  {ACTION_LABELS[action.type]}
                  {action.text ? `: ${action.text}` : ''}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </Modal>
  );
}
