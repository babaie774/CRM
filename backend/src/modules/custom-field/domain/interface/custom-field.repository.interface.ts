import { CustomFieldDefinition, CustomFieldValue } from '../entity';
import { CustomFieldEntity } from '../enum';

export interface CustomFieldDefinitionRepositoryPort {
  /** By section and sort order; archived ones only when asked. */
  findForEntity(
    entityType: CustomFieldEntity,
    shouldIncludeArchived: boolean
  ): Promise<CustomFieldDefinition[]>;
  countForEntity(entityType: CustomFieldEntity): Promise<number>;
  findByKey(
    entityType: CustomFieldEntity,
    key: string
  ): Promise<CustomFieldDefinition | null>;
  findById(id: string): Promise<CustomFieldDefinition | null>;
  create(
    values: Partial<CustomFieldDefinition>
  ): Promise<CustomFieldDefinition>;
  save(definition: CustomFieldDefinition): Promise<CustomFieldDefinition>;
  saveMany(definitions: CustomFieldDefinition[]): Promise<void>;
}

export const CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN = Symbol(
  'CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN'
);

export interface CustomFieldValueRepositoryPort {
  find(
    entityType: CustomFieldEntity,
    entityId: string
  ): Promise<CustomFieldValue | null>;
  upsert(
    entityType: CustomFieldEntity,
    entityId: string,
    values: CustomFieldValue['values']
  ): Promise<void>;
  /** Contact merge: the source's values move only when the target has none. */
  moveIfTargetEmpty(
    entityType: CustomFieldEntity,
    fromId: string,
    toId: string
  ): Promise<void>;
}

export const CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN = Symbol(
  'CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN'
);
