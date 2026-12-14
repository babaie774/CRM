import { Inject, Injectable } from '@nestjs/common';

import { CustomFieldEntity } from '../../domain/enum';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN,
  CustomFieldDefinitionRepositoryPort,
  CustomFieldValueRepositoryPort,
} from '../../domain/interface';
import { computeFields, isFieldShown } from '../../domain/util';
import { CustomFieldPortalPort, PublishedFieldValue } from '../port';

/** Published, active, currently shown contact fields, with their values. */
@Injectable()
export class CustomFieldPortalService implements CustomFieldPortalPort {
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
}
