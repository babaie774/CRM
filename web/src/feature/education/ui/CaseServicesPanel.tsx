'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  EDU_TEXT as TEXT,
  SERVICE_KIND_LABELS,
  SERVICE_STATUS_LABELS,
  SERVICE_STATUS_TONES,
  toOptions,
} from '../constants/education-text';
import type { MutationState } from '@/shared/hooks/mutation-state';
import type {
  AddServiceInput,
  CaseServiceEntry,
  ServiceKind,
  ServiceStatus,
  UsageRow,
} from '../hooks/types';
import { todayInputDate } from '@/shared/utils/format';

interface CaseServicesPanelProps {
  caseId: string;
  isOpen: boolean;
  services: CaseServiceEntry[];
  usage: UsageRow[];
  add: MutationState<AddServiceInput & { caseId: string }>;
}

function ServiceForm(props: {
  cancelled: CaseServiceEntry[];
  isSaving: boolean;
  error?: string;
  onSubmit: (input: AddServiceInput) => void;
}) {
  const [kind, setKind] = useState<ServiceKind>('session');
  const [status, setStatus] = useState<ServiceStatus>('delivered');
  const [day, setDay] = useState(todayInputDate());
  const [compensates, setCompensates] = useState('');
  const [note, setNote] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    props.onSubmit({
      kind,
      status,
      deliveredOn: day,
      compensatesId:
        status === 'compensation' && compensates ? compensates : undefined,
      note: note.trim() || undefined,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <SelectField
        label={TEXT.KIND}
        options={toOptions(SERVICE_KIND_LABELS)}
        value={kind}
        onChange={event => setKind(event.target.value as ServiceKind)}
      />
      <SelectField
        label={TEXT.STATUS}
        options={toOptions(SERVICE_STATUS_LABELS)}
        value={status}
        onChange={event => setStatus(event.target.value as ServiceStatus)}
      />
      {status === 'compensation' ? (
        <SelectField
          label={TEXT.COMPENSATES}
          placeholder={TEXT.NONE}
          options={props.cancelled.map(entry => ({
            value: entry.id,
            label: `${SERVICE_KIND_LABELS[entry.kind]} · ${formatDate(entry.deliveredOn)}`,
          }))}
          value={compensates}
          onChange={event => setCompensates(event.target.value)}
        />
      ) : null}
      <TextField
        label={TEXT.DATE}
        type="date"
        required
        value={day}
        onChange={event => setDay(event.target.value)}
      />
      <TextField
        label={TEXT.NOTE}
        value={note}
        onChange={event => setNote(event.target.value)}
      />
      <FormFooter
        label={TEXT.ADD_SERVICE}
        isSaving={props.isSaving}
        error={props.error}
      />
    </form>
  );
}

/** Sessions and follow-ups given, and what is left of each month's quota (22.08, 22.09). */
export function CaseServicesPanel(props: CaseServicesPanelProps) {
  const [isAdding, setIsAdding] = useState(false);
  const cancelled = props.services.filter(
    entry => entry.status === 'cancelled_by_center'
  );

  return (
    <Panel title={TEXT.SERVICES}>
      <div className="flex flex-col gap-4">
        {props.usage.length > 0 ? (
          <DataTable
            caption={TEXT.USAGE}
            heads={[
              TEXT.MONTH,
              TEXT.KIND,
              TEXT.PROMISED,
              TEXT.USED,
              TEXT.REMAINING,
              TEXT.EXPIRED,
            ]}
            rows={props.usage.map(row => ({
              key: `${row.month}-${row.kind}`,
              cells: [
                row.month,
                SERVICE_KIND_LABELS[row.kind],
                formatNumber(row.promised),
                formatNumber(row.used),
                formatNumber(row.remaining),
                formatNumber(row.expired),
              ],
            }))}
          />
        ) : null}
        {props.isOpen ? (
          <div>
            <Button variant="secondary" onClick={() => setIsAdding(true)}>
              {TEXT.ADD_SERVICE}
            </Button>
          </div>
        ) : null}
        {props.services.length === 0 ? (
          <EmptyState text={TEXT.SERVICES_EMPTY} />
        ) : null}
        {props.services.length > 0 ? (
          <DataTable
            caption={TEXT.SERVICES}
            heads={[TEXT.DATE, TEXT.KIND, TEXT.STATUS, TEXT.BY, TEXT.NOTE]}
            rows={props.services.map(entry => ({
              key: entry.id,
              cells: [
                formatDate(entry.deliveredOn),
                SERVICE_KIND_LABELS[entry.kind],
                <Chip
                  key="status"
                  label={SERVICE_STATUS_LABELS[entry.status]}
                  tone={SERVICE_STATUS_TONES[entry.status]}
                />,
                entry.userName ?? TEXT.NO_VALUE,
                entry.note ?? TEXT.NO_VALUE,
              ],
            }))}
          />
        ) : null}
      </div>
      <Modal
        title={TEXT.ADD_SERVICE}
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
      >
        <ServiceForm
          cancelled={cancelled}
          isSaving={props.add.isBusy}
          error={props.add.error}
          onSubmit={input =>
            props.add.run({ ...input, caseId: props.caseId }, () =>
              setIsAdding(false)
            )
          }
        />
      </Modal>
    </Panel>
  );
}
