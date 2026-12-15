'use client';

import { useState } from 'react';

import type { CustomField } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import {
  CUSTOM_FIELDS_TEXT,
  ENTITY_LABELS,
  TYPE_LABELS,
} from '../constants/custom-fields-text';
import { useCustomFieldSettings } from '../hooks/useCustomFieldSettings';

import { CustomFieldForm, type CustomFieldFormValues } from './CustomFieldForm';

const ENTITY_OPTIONS = Object.entries(ENTITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const HEAD_CLASS = 'px-4 py-2 text-start whitespace-nowrap';

export function CustomFieldSettings() {
  const settings = useCustomFieldSettings();
  const [editing, setEditing] = useState<CustomField | 'new' | null>(null);
  const current = editing === 'new' ? undefined : (editing ?? undefined);

  const onSave = (values: CustomFieldFormValues) => {
    const done = () => setEditing(null);
    const { key, type, ...changes } = values;
    if (current) settings.update(current.id, changes, done);
    else settings.create({ key, type, ...changes }, done);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={CUSTOM_FIELDS_TEXT.SETTINGS_TITLE}
        actions={
          <Button onClick={() => setEditing('new')}>
            {CUSTOM_FIELDS_TEXT.NEW_FIELD}
          </Button>
        }
      />
      <div className="max-w-xs">
        <SelectField
          label={CUSTOM_FIELDS_TEXT.RECORD_TYPE}
          options={ENTITY_OPTIONS}
          value={settings.entityType}
          onChange={event => settings.setEntityType(event.target.value)}
        />
      </div>
      {settings.actionError ? <ErrorNote text={settings.actionError} /> : null}
      <section
        aria-label={CUSTOM_FIELDS_TEXT.SETTINGS_TITLE}
        className="overflow-x-auto rounded-lg border border-line bg-surface"
      >
        {settings.isLoading ? <LoadingRows /> : null}
        {settings.hasError ? (
          <ErrorNote text={CUSTOM_FIELDS_TEXT.LOAD_ERROR} />
        ) : null}
        {!settings.isLoading && settings.fields.length === 0 ? (
          <EmptyState text={CUSTOM_FIELDS_TEXT.NO_FIELDS} />
        ) : null}
        {settings.fields.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-page text-muted">
              <tr>
                <th scope="col" className={HEAD_CLASS}>
                  {CUSTOM_FIELDS_TEXT.LABEL}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {CUSTOM_FIELDS_TEXT.TYPE}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  {CUSTOM_FIELDS_TEXT.SECTION}
                </th>
                <th scope="col" className={HEAD_CLASS}>
                  <span className="sr-only">
                    {CUSTOM_FIELDS_TEXT.EDIT_FIELD}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {settings.fields.map((field, index) => (
                <tr
                  key={field.id}
                  className={field.isArchived ? 'text-muted' : ''}
                >
                  <td className="px-4 py-2">
                    <p className="font-bold whitespace-nowrap">{field.label}</p>
                    <p className="text-xs text-muted" dir="ltr">
                      {field.key}
                    </p>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {TYPE_LABELS[field.type]}{' '}
                    {field.isArchived ? (
                      <Chip label={CUSTOM_FIELDS_TEXT.ARCHIVED} />
                    ) : null}
                    {field.isPortalVisible ? (
                      <Chip label={CUSTOM_FIELDS_TEXT.IN_PORTAL} tone="info" />
                    ) : null}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {field.section ?? CUSTOM_FIELDS_TEXT.GENERAL_SECTION}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        aria-label={CUSTOM_FIELDS_TEXT.MOVE_UP(field.label)}
                        disabled={index === 0 || settings.isMoving}
                        onClick={() => settings.moveUp(index)}
                      >
                        ↑
                      </Button>
                      <Button
                        variant="ghost"
                        aria-label={CUSTOM_FIELDS_TEXT.MOVE_DOWN(field.label)}
                        disabled={
                          index === settings.fields.length - 1 ||
                          settings.isMoving
                        }
                        onClick={() => settings.moveDown(index)}
                      >
                        ↓
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setEditing(field)}
                      >
                        {CUSTOM_FIELDS_TEXT.EDIT_FIELD}
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => settings.toggleArchive(field)}
                      >
                        {field.isArchived
                          ? CUSTOM_FIELDS_TEXT.RESTORE
                          : CUSTOM_FIELDS_TEXT.ARCHIVE}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
      <Modal
        title={
          current ? CUSTOM_FIELDS_TEXT.EDIT_FIELD : CUSTOM_FIELDS_TEXT.NEW_FIELD
        }
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
      >
        <CustomFieldForm
          field={current}
          canPublish={settings.entityType === 'contact'}
          others={settings.fields.filter(field => field.id !== current?.id)}
          stages={settings.stages}
          isSaving={settings.isSaving}
          error={settings.saveError}
          onSave={onSave}
        />
      </Modal>
    </div>
  );
}
