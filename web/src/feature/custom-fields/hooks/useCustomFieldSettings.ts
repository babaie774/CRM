'use client';

import {
  useArchiveCustomFieldMutation,
  useCustomFieldsQuery,
  useMoveCustomFieldsMutation,
  usePipelinesQuery,
  useSaveCustomFieldMutation,
  type CreateCustomFieldInput,
  type CustomField,
  type CustomFieldEntity,
  type SaveCustomFieldInput,
} from '@/api';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { ENTITY_LABELS } from '../constants/custom-fields-text';

const isEntity = (value: string): value is CustomFieldEntity =>
  value in ENTITY_LABELS;

export function useCustomFieldSettings() {
  const url = useUrlState();
  const param = url.get('entity');
  const entityType: CustomFieldEntity = isEntity(param) ? param : 'contact';
  const query = useCustomFieldsQuery(entityType);
  /** Deal fields can be required from some pipeline stages on (11.08). */
  const pipelines = usePipelinesQuery(entityType === 'deal');
  const stages =
    entityType === 'deal'
      ? (pipelines.data ?? []).flatMap(pipeline =>
          pipeline.stages.map(stage => ({
            value: stage.id,
            label: `${pipeline.name} · ${stage.name}`,
          }))
        )
      : [];
  const save = useSaveCustomFieldMutation();
  const archive = useArchiveCustomFieldMutation();
  const move = useMoveCustomFieldsMutation();
  const fields = [...(query.data ?? [])].sort(
    (a, b) => a.sortOrder - b.sortOrder
  );

  const swap = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= fields.length) return;
    const order = [...fields];
    [order[index], order[target]] = [order[target], order[index]];
    move.mutate({
      entityType,
      items: order.map((field, sortOrder) => ({
        id: field.id,
        sortOrder,
        section: field.section,
      })),
    });
  };

  return {
    entityType,
    setEntityType: (value: string) => url.set({ entity: value }),
    fields,
    stages,
    isLoading: query.isPending,
    hasError: query.isError,
    isSaving: save.isPending,
    saveError: save.error?.message,
    create: (
      input: Omit<CreateCustomFieldInput, 'entityType'>,
      onDone: () => void
    ) =>
      save.mutate({ changes: { ...input, entityType } }, { onSuccess: onDone }),
    update: (id: string, changes: SaveCustomFieldInput, onDone: () => void) =>
      save.mutate({ id, changes }, { onSuccess: onDone }),
    actionError: archive.error?.message ?? move.error?.message,
    isMoving: move.isPending,
    moveUp: (index: number) => swap(index, -1),
    moveDown: (index: number) => swap(index, 1),
    toggleArchive: (field: CustomField) =>
      archive.mutate({ id: field.id, isArchived: !field.isArchived }),
  };
}
