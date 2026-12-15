'use client';

import type { FormEvent } from 'react';

import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';

import { DEAL_LIST_TEXT, DEAL_TEXT as TEXT } from '../constants/deal-list-text';
import type { DealDetail } from '../hooks/types';
import { useDealForm } from '../hooks/useDealForm';

const TITLE_MAX = 160;
const NOTES_MAX = 4000;

interface DealEditorProps {
  initial: DealDetail | null;
  onSaved: (id: string) => void;
}

/** The full deal form: value, probability, competitors, notes, owner. */
export function DealEditor({ initial, onSaved }: DealEditorProps) {
  const form = useDealForm(initial, onSaved);
  const { fields, setField } = form;
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (form.canSubmit) form.submit();
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Panel title={TEXT.DETAILS}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label={TEXT.TITLE_FIELD}
            value={fields.title}
            required
            maxLength={TITLE_MAX}
            onChange={event => setField('title', event.target.value)}
          />
          <SearchSelect
            label={DEAL_LIST_TEXT.CONTACT}
            options={form.contact.options}
            selected={form.contact.selected}
            emptyText={TEXT.CONTACT_EMPTY}
            onSearch={form.contact.setSearch}
            onSelect={form.contact.setSelected}
          />
          <SelectField
            label={TEXT.PIPELINE_FIELD}
            placeholder={form.isNew ? TEXT.PIPELINE_DEFAULT : undefined}
            options={form.pipelines}
            value={fields.pipelineId}
            disabled={!form.isNew}
            onChange={event => setField('pipelineId', event.target.value)}
          />
          {form.isNew ? (
            <SelectField
              label={TEXT.STAGE_FIELD}
              placeholder={TEXT.STAGE_DEFAULT}
              options={form.stages}
              value={fields.stageId}
              onChange={event => setField('stageId', event.target.value)}
            />
          ) : null}
          <TextField
            label={TEXT.VALUE_FIELD}
            value={fields.value}
            inputMode="numeric"
            dir="ltr"
            onChange={event => setField('value', event.target.value)}
          />
          <TextField
            label={TEXT.PROBABILITY_FIELD}
            hint={TEXT.PROBABILITY_HINT}
            value={fields.probability}
            type="number"
            min={0}
            max={100}
            inputMode="numeric"
            dir="ltr"
            onChange={event => setField('probability', event.target.value)}
          />
          <TextField
            label={TEXT.CLOSE_DATE_FIELD}
            type="date"
            value={fields.closeDate}
            onChange={event => setField('closeDate', event.target.value)}
          />
          <SelectField
            label={TEXT.OWNER_FIELD}
            placeholder={TEXT.OWNER_SELF}
            options={form.owners}
            value={fields.ownerUserId}
            onChange={event => setField('ownerUserId', event.target.value)}
          />
          <div className="sm:col-span-2">
            <TextField
              label={TEXT.COMPETITORS_FIELD}
              hint={TEXT.COMPETITORS_HINT}
              value={fields.competitors}
              onChange={event => setField('competitors', event.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <TextAreaField
              label={TEXT.NOTES_FIELD}
              value={fields.notes}
              rows={3}
              maxLength={NOTES_MAX}
              onChange={event => setField('notes', event.target.value)}
            />
          </div>
        </div>
      </Panel>
      <FormFooter
        label={form.isNew ? TEXT.NEW : TEXT.SAVE}
        isSaving={form.isSaving}
        error={form.error}
      />
    </form>
  );
}
