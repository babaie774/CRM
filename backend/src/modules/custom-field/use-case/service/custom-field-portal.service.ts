import { Inject, Injectable } from '@nestjs/common';

import { CustomFieldEntity } from '../../domain/enum';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN,
  CustomFieldDefinitionRepositoryPort,
  CustomFieldValueRepositoryPort,
} from '../../domain/interface';
import { computeFields, isFieldShown } from '../../domain/util';
import {
  CustomFieldPortalPort,
  CustomFieldStagePort,
  PublishedFieldValue,
} from '../port';

const isEmpty = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

/**
 * Read-only views of custom values for other modules: published contact
 * fields for the portal (21.11) and deal fields a stage needs (11.08).
 */
@Injectable()
export class CustomFieldPortalService
  implements CustomFieldPortalPort, CustomFieldStagePort
{
  constructor(
    @Inject(CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN)
    private readonly definitions: CustomFieldDefinitionRepositoryPort,
    @Inject(CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN)
    private readonly values: CustomFieldValueRepositoryPort
  ) {}

  async publishedContactValues(
    contactId: string
  ): Promise<PublishedFieldValue[]> {
    const fields = await this.definitions.findForEntity(
      CustomFieldEntity.CONTACT,
      false
    );
    const stored =
      (await this.values.find(CustomFieldEntity.CONTACT, contactId))?.values ??
      {};
    const all = { ...stored, ...computeFields(fields, stored) };
    return fields
      .filter(field => field.isPortalVisible && isFieldShown(field, all))
      .map(field => ({
        key: field.key,
        label: field.label,
        type: field.type,
        value: all[field.key] ?? null,
      }));
  }

  async missingForStage(
    dealId: string | null,
    stageId: string
  ): Promise<string[]> {
    const fields = (
      await this.definitions.findForEntity(CustomFieldEntity.DEAL, false)
    ).filter(field => field.requiredStageIds.includes(stageId));
    if (!fields.length) return [];
    const stored = dealId
      ? ((await this.values.find(CustomFieldEntity.DEAL, dealId))?.values ?? {})
      : {};
    return fields
      .filter(field => isEmpty(stored[field.key]))
      .map(field => field.label);
  }
}
