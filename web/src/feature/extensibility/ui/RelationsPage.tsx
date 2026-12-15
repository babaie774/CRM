'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { DataTable } from '@/shared/components/base/DataTable';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  CARDINALITY_LABELS,
  CONTACT_SIDE,
  EXT_TEXT as TEXT,
} from '../constants/ext-text';
import type { RelationCardinality, RelationTypeInfo } from '../hooks/types';
import { useRelationSettings } from '../hooks/useLinks';
import { useTypeList } from '../hooks/useTypeSettings';

import { Hint } from './ext-ui';
import { VersionsPanel } from './VersionsPanel';

const CARDINALITY_OPTIONS = Object.entries(CARDINALITY_LABELS).map(
  ([value, label]) => ({ value, label })
);

/** Relation types between record types and contacts (24.02). */
export function RelationsPage() {
  const page = useRelationSettings();
  const types = useTypeList();
  const [editing, setEditing] = useState<RelationTypeInfo | 'new' | null>(null);
  const current = editing === 'new' ? null : editing;
  const sideOptions = [
    { value: CONTACT_SIDE, label: TEXT.CONTACT_SIDE },
    ...types.types.map(type => ({ value: type.key, label: type.name })),
  ];
  const sideLabel = (side: string) =>
    sideOptions.find(option => option.value === side)?.label ?? side;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    page.save.run(
      {
        id: current?.id,
        body: {
          key: current?.key ?? text('key'),
          label: text('label'),
          inverseLabel: text('inverseLabel'),
          fromSide: current?.fromSide ?? text('fromSide'),
          toSide: current?.toSide ?? text('toSide'),
          cardinality: text('cardinality') as RelationCardinality,
        },
      },
      () => setEditing(null)
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.RELATIONS_TITLE}
        actions={
          page.canEdit ? (
            <Button onClick={() => setEditing('new')}>
              {TEXT.NEW_RELATION}
            </Button>
          ) : null
        }
      />
      <Hint>{TEXT.RELATIONS_HINT}</Hint>
      <section className="rounded-lg border border-line bg-surface">
        {page.isLoading ? <LoadingRows /> : null}
        {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
        {!page.isLoading && page.relations.length === 0 ? (
          <EmptyState text={TEXT.NO_RELATIONS} />
        ) : null}
        {page.relations.length > 0 ? (
          <DataTable
            caption={TEXT.RELATIONS_TITLE}
            heads={[
              TEXT.LABEL,
              TEXT.INVERSE_LABEL,
              TEXT.FROM_SIDE,
              TEXT.TO_SIDE,
              TEXT.CARDINALITY,
              '',
            ]}
            rows={page.relations.map(relation => ({
              key: relation.id,
              cells: [
                relation.label,
                relation.inverseLabel,
                sideLabel(relation.fromSide),
                sideLabel(relation.toSide),
                CARDINALITY_LABELS[relation.cardinality],
                page.canEdit ? (
                  <Button
                    key="edit"
                    variant="ghost"
                    onClick={() => setEditing(relation)}
                  >
                    {TEXT.EDIT}
                  </Button>
                ) : (
                  ''
                ),
              ],
            }))}
          />
        ) : null}
      </section>
      <Modal
        title={current ? current.label : TEXT.NEW_RELATION}
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <form
          key={current?.id ?? 'new'}
          onSubmit={submit}
          className="flex flex-col gap-3"
        >
          {!current ? (
            <>
              <TextField
                name="key"
                label={TEXT.KEY}
                hint={TEXT.KEY_HINT}
                dir="ltr"
                required
              />
              <SelectField
                name="fromSide"
                label={TEXT.FROM_SIDE}
                options={sideOptions}
                required
              />
              <SelectField
                name="toSide"
                label={TEXT.TO_SIDE}
                options={sideOptions}
                required
              />
            </>
          ) : null}
          <TextField
            name="label"
            label={TEXT.LABEL}
            required
            defaultValue={current?.label ?? ''}
          />
          <TextField
            name="inverseLabel"
            label={TEXT.INVERSE_LABEL}
            required
            defaultValue={current?.inverseLabel ?? ''}
          />
          <SelectField
            name="cardinality"
            label={TEXT.CARDINALITY}
            options={CARDINALITY_OPTIONS}
            defaultValue={current?.cardinality ?? 'many_to_many'}
          />
          <FormFooter
            label={TEXT.SAVE}
            isSaving={page.save.isBusy}
            error={page.save.error}
          />
        </form>
        {current ? (
          <div className="mt-4">
            <VersionsPanel kind="relation_type" refId={current.id} />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
