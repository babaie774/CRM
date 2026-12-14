import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  PRODUCT_LOOKUP_PORT,
  ProductLookupPort,
} from '@modules/catalog/use-case/port';
import {
  CONTACT_MERGED_EVENT,
  ContactMergedEvent,
} from '@modules/contact/domain/event';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { CUSTOM_FIELD_MESSAGES } from '../../domain/constant';
import { CustomFieldDefinition, CustomFieldScalar } from '../../domain/entity';
import { CustomFieldEntity, CustomFieldType } from '../../domain/enum';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN,
  CustomFieldDefinitionRepositoryPort,
  CustomFieldValueRepositoryPort,
} from '../../domain/interface';
import {
  canRoleSeeField,
  computeFields,
  isFieldShown,
  normalizeFieldValue,
} from '../../domain/util';
import {
  CustomFieldRecordParamsRequestDto,
  CustomFieldResponseDto,
  CustomFieldValuesResponseDto,
  SaveCustomFieldValuesRequestDto,
} from '../dto';

type Values = Record<string, CustomFieldScalar>;

const isEmpty = (value: CustomFieldScalar | undefined): boolean =>
  value === null ||
  value === undefined ||
  (Array.isArray(value) && !value.length);

/** Reads and writes the custom values of one record, field by field rules (section 11). */
@Injectable()
export class CustomFieldValueService {
  constructor(
    @Inject(CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN)
    private readonly definitions: CustomFieldDefinitionRepositoryPort,
    @Inject(CUSTOM_FIELD_VALUE_REPOSITORY_TOKEN)
    private readonly values: CustomFieldValueRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(PRODUCT_LOOKUP_PORT) private readonly products: ProductLookupPort,
    private readonly context: RequestContextService
  ) {}

  async get(
    record: CustomFieldRecordParamsRequestDto
  ): Promise<CustomFieldValuesResponseDto> {
    await this.checkRecord(record);
    const fields = await this.visibleFields(record.entityType);
    const stored =
      (await this.values.find(record.entityType, record.entityId))?.values ??
      {};
    return this.describe(fields, stored);
  }

  async save(
    record: CustomFieldRecordParamsRequestDto,
    input: SaveCustomFieldValuesRequestDto
  ): Promise<CustomFieldValuesResponseDto> {
    await this.checkRecord(record);
    const fields = await this.visibleFields(record.entityType);
    const active = new Map(
      fields.filter(field => !field.isArchived).map(field => [field.key, field])
    );
    const stored =
      (await this.values.find(record.entityType, record.entityId))?.values ??
      {};
    const merged: Values = { ...stored };
    for (const [key, raw] of Object.entries(input.values)) {
      const field = active.get(key);
      const value = field ? normalizeFieldValue(field, raw) : undefined;
      if (!field || value === undefined) {
        throw AppException.badRequest(
          `${CUSTOM_FIELD_MESSAGES.VALUE_INVALID}: ${field?.label ?? key}`
        );
      }
      await this.checkReference(field, value);
      merged[key] = value;
    }
    for (const field of active.values()) {
      if (
        field.isRequired &&
        isFieldShown(field, merged) &&
        isEmpty(merged[field.key])
      ) {
        throw AppException.badRequest(
          `${CUSTOM_FIELD_MESSAGES.VALUE_REQUIRED}: ${field.label}`
        );
      }
    }
    await this.values.upsert(record.entityType, record.entityId, merged);
    return this.describe(fields, merged);
  }

  @OnEvent(CONTACT_MERGED_EVENT, { async: true, promisify: true })
  async onContactMerged(event: ContactMergedEvent): Promise<void> {
    await this.values.moveIfTargetEmpty(
      CustomFieldEntity.CONTACT,
      event.sourceId,
      event.targetId
    );
  }

  /** Fields the caller's role may see (11.12). */
  private async visibleFields(
    entityType: CustomFieldEntity
  ): Promise<CustomFieldDefinition[]> {
    const role = this.context.getActor().role;
    const fields = await this.definitions.findForEntity(entityType, true);
    return fields.filter(field => canRoleSeeField(field, role));
  }

  /** Active fields plus archived ones that still hold a value (11.11). */
  private describe(
    fields: CustomFieldDefinition[],
    stored: Values
  ): CustomFieldValuesResponseDto {
    const shown = fields.filter(
      field => !field.isArchived || !isEmpty(stored[field.key])
    );
    const keys = new Set(shown.map(field => field.key));
    const values: Values = Object.fromEntries(
      Object.entries(stored).filter(([key]) => keys.has(key))
    );
    return {
      fields: shown.map(field => CustomFieldResponseDto.fromEntity(field)),
      values: { ...values, ...computeFields(shown, stored) },
    };
  }

  private async checkRecord(
    record: CustomFieldRecordParamsRequestDto
  ): Promise<void> {
    if (
      record.entityType === CustomFieldEntity.CONTACT &&
      !(await this.contacts.exists(record.entityId))
    ) {
      throw AppException.notFound();
    }
  }

  private async checkReference(
    field: CustomFieldDefinition,
    value: CustomFieldScalar
  ): Promise<void> {
    if (typeof value !== 'string') return;
    const isMissing =
      (field.type === CustomFieldType.CONTACT_REF &&
        !(await this.contacts.exists(value))) ||
      (field.type === CustomFieldType.PRODUCT_REF &&
        !(await this.products.findSnapshots([value])).has(value));
    if (isMissing) {
      throw AppException.badRequest(
        `${CUSTOM_FIELD_MESSAGES.REFERENCE_NOT_FOUND}: ${field.label}`
      );
    }
  }
}
