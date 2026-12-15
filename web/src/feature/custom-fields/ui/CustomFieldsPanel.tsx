'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useState } from 'react';

import type {
  CustomField,
  CustomFieldEntity,
  CustomFieldScalar,
} from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatDate,
  formatDateTime,
  formatNumber,
} from '@/shared/utils/format';

import { CUSTOM_FIELDS_TEXT } from '../constants/custom-fields-text';
import { useCustomFieldValues } from '../hooks/useCustomFieldValues';
import { groupBySection, isFieldShown } from '../utils/field-values';

import { CustomFieldValuesForm } from './CustomFieldValuesForm';

const showValue = (
  field: CustomField,
  value: CustomFieldScalar | undefined
): string => {
  if (value === null || value === undefined || value === '')
    return CUSTOM_FIELDS_TEXT.EMPTY_VALUE;
  if (typeof value === 'boolean')
    return value ? CUSTOM_FIELDS_TEXT.YES : CUSTOM_FIELDS_TEXT.NO;
  if (Array.isArray(value)) return value.join(COMMON_TEXT.LIST_SEPARATOR);
  if (typeof value === 'number') return formatNumber(value);
  if (field.type === 'date') return formatDate(value);
  if (field.type === 'datetime') return formatDateTime(value);
  return value;
};

interface CustomFieldsPanelProps {
  entityType: CustomFieldEntity;
  entityId: string;
}

export function CustomFieldsPanel({
  entityType,
  entityId,
}: CustomFieldsPanelProps) {
  const data = useCustomFieldValues(entityType, entityId);
  const [isEditing, setIsEditing] = useState(false);
  const shown = data.fields.filter(field => isFieldShown(field, data.values));

  return (
    <Panel title={CUSTOM_FIELDS_TEXT.PANEL_TITLE}>
      {data.isLoading ? <LoadingRows /> : null}
      {data.hasError ? (
        <ErrorNote text={CUSTOM_FIELDS_TEXT.LOAD_ERROR} />
      ) : null}
      {!data.isLoading && !data.hasError && shown.length === 0 ? (
        <EmptyState text={CUSTOM_FIELDS_TEXT.NO_FIELDS} />
      ) : null}
      {groupBySection(shown, CUSTOM_FIELDS_TEXT.GENERAL_SECTION).map(group => (
        <div key={group.section} className="mb-3">
          <h3 className="mb-1 text-xs font-bold text-muted">{group.section}</h3>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            {group.fields.map(field => (
              <div key={field.id} className="contents">
                <dt className="whitespace-nowrap text-muted">{field.label}</dt>
                <dd className="min-w-0 break-words">
                  {showValue(field, data.values[field.key])}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      {shown.some(field => field.type !== 'computed') ? (
        <div className="flex justify-end">
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            {CUSTOM_FIELDS_TEXT.EDIT}
          </Button>
        </div>
      ) : null}
      <Modal
        title={CUSTOM_FIELDS_TEXT.EDIT}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
      >
        <CustomFieldValuesForm
          fields={data.fields}
          values={data.values}
          isSaving={data.isSaving}
          error={data.saveError}
          onSave={values => data.save(values, () => setIsEditing(false))}
        />
      </Modal>
    </Panel>
  );
}
