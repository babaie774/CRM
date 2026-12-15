'use client';

import type { FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextField,
} from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { formatTomans } from '@/shared/utils/format';

import { FINANCE_TEXT as TEXT, PERIOD_LABELS } from '../constants/finance-text';
import type { Contract, ContractPeriod } from '../hooks/types';
import { useContractForm } from '../hooks/useContractForm';

import { ErrorLine, Hint } from './finance-ui';

const PERIOD_OPTIONS = Object.entries(PERIOD_LABELS).map(([value, label]) => ({
  value,
  label,
}));

interface ContractFormProps {
  initial: Contract | null;
  onSaved: (contract: Contract) => void;
}

export function ContractForm({ initial, onSaved }: ContractFormProps) {
  const form = useContractForm(initial, onSaved);
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Panel title={TEXT.CONTRACT}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <TextField
              label={TEXT.CONTRACT_TITLE}
              value={form.title}
              required
              maxLength={120}
              onChange={event => form.setTitle(event.target.value)}
            />
          </div>
          <SearchSelect
            label={TEXT.PAYER}
            options={form.payer.options}
            selected={form.payer.selected}
            emptyText={TEXT.CONTACT_EMPTY}
            onSearch={form.payer.setSearch}
            onSelect={form.payer.setSelected}
          />
          <div className="flex flex-col gap-1">
            <SearchSelect
              label={TEXT.SERVICE_CONTACT}
              options={form.service.options}
              selected={form.service.selected}
              emptyText={TEXT.CONTACT_EMPTY}
              onSearch={form.service.setSearch}
              onSelect={form.service.setSelected}
            />
            <Hint>{TEXT.SERVICE_HINT}</Hint>
          </div>
          <SelectField
            label={TEXT.PERIOD}
            options={PERIOD_OPTIONS}
            value={form.period}
            onChange={event =>
              form.setPeriod(event.target.value as ContractPeriod)
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label={TEXT.START_DATE}
              type="date"
              dir="ltr"
              required
              value={form.startDate}
              onChange={event => form.setStartDate(event.target.value)}
            />
            <TextField
              label={TEXT.END_DATE}
              type="date"
              dir="ltr"
              value={form.endDate}
              onChange={event => form.setEndDate(event.target.value)}
            />
          </div>
          <CheckboxField
            label={TEXT.AUTO_ISSUE}
            checked={form.isAutoIssue}
            onChange={form.setIsAutoIssue}
          />
          <CheckboxField
            label={TEXT.SEND_PAY_LINK}
            checked={form.isSendPayLink}
            onChange={form.setIsSendPayLink}
          />
        </div>
      </Panel>
      <Panel title={TEXT.LINES}>
        <div className="flex flex-col gap-3">
          {form.lines.map(line => (
            <div
              key={line.key}
              className="grid grid-cols-2 items-end gap-2 border-b border-line pb-3 sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]"
            >
              <div className="col-span-2 sm:col-span-1">
                <TextField
                  label={TEXT.LINE_DESCRIPTION}
                  value={line.description}
                  onChange={event =>
                    form.updateLine(line.key, 'description', event.target.value)
                  }
                />
              </div>
              <TextField
                label={TEXT.QUANTITY}
                inputMode="decimal"
                dir="ltr"
                value={line.quantity}
                onChange={event =>
                  form.updateLine(line.key, 'quantity', event.target.value)
                }
              />
              <TextField
                label={TEXT.UNIT_PRICE}
                inputMode="numeric"
                dir="ltr"
                value={line.unitPrice}
                onChange={event =>
                  form.updateLine(line.key, 'unitPrice', event.target.value)
                }
              />
              <TextField
                label={TEXT.DISCOUNT}
                inputMode="numeric"
                dir="ltr"
                value={line.discount}
                onChange={event =>
                  form.updateLine(line.key, 'discount', event.target.value)
                }
              />
              <TextField
                label={TEXT.TAX_RATE}
                inputMode="numeric"
                dir="ltr"
                value={line.taxRate}
                onChange={event =>
                  form.updateLine(line.key, 'taxRate', event.target.value)
                }
              />
              <Button
                variant="ghost"
                onClick={() => form.removeLine(line.key)}
                disabled={form.lines.length === 1}
              >
                {TEXT.REMOVE_LINE}
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="secondary" onClick={form.addLine}>
              {TEXT.ADD_LINE}
            </Button>
            <p className="text-sm">
              {TEXT.PERIOD_AMOUNT}:{' '}
              <strong>{formatTomans(form.previewAmount)}</strong>
            </p>
          </div>
        </div>
      </Panel>
      <TextField
        label={TEXT.NOTES}
        value={form.notes}
        maxLength={500}
        onChange={event => form.setNotes(event.target.value)}
      />
      <ErrorLine text={form.error} />
      <div className="flex justify-end">
        <Button type="submit" isBusy={form.isSaving} disabled={!form.canSubmit}>
          {TEXT.SAVE}
        </Button>
      </div>
    </form>
  );
}
