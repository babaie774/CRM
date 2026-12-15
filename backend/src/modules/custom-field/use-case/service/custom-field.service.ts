import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  CUSTOM_FIELD_MAX_PER_ENTITY,
  CUSTOM_FIELD_MESSAGES,
} from '../../domain/constant';
import { CustomFieldDefinition } from '../../domain/entity';
import { CustomFieldEntity, CustomFieldType } from '../../domain/enum';
import {
  CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN,
  CustomFieldDefinitionRepositoryPort,
} from '../../domain/interface';
import { formulaVariables } from '../../domain/util';
import {
  CreateCustomFieldRequestDto,
  CustomFieldListQueryRequestDto,
  CustomFieldResponseDto,
  SaveCustomFieldLayoutRequestDto,
  UpdateCustomFieldRequestDto,
} from '../dto';

const OPTION_TYPES = [CustomFieldType.SELECT, CustomFieldType.MULTI_SELECT];

/** Field definitions per record type, managed in settings (11.01-11.12). */
@Injectable()
export class CustomFieldService {
  constructor(
    @Inject(CUSTOM_FIELD_DEFINITION_REPOSITORY_TOKEN)
    private readonly definitions: CustomFieldDefinitionRepositoryPort
  ) {}

  async findForEntity(
    query: CustomFieldListQueryRequestDto
  ): Promise<CustomFieldResponseDto[]> {
    const rows = await this.definitions.findForEntity(
      query.entityType,
      query.shouldIncludeArchived ?? false
    );
    return rows.map(row => CustomFieldResponseDto.fromEntity(row));
  }

  async create(
    input: CreateCustomFieldRequestDto
  ): Promise<CustomFieldResponseDto> {
    if (
      (await this.definitions.countForEntity(input.entityType)) >=
      CUSTOM_FIELD_MAX_PER_ENTITY
    ) {
      throw AppException.badRequest(CUSTOM_FIELD_MESSAGES.LIMIT);
    }
    if (await this.definitions.findByKey(input.entityType, input.key)) {
      throw AppException.conflict(CUSTOM_FIELD_MESSAGES.KEY_TAKEN);
    }
    const values = await this.prepare(
      input.entityType,
      input.key,
      input.type,
      input
    );
    const created = await this.definitions.create({
      ...values,
      entityType: input.entityType,
      key: input.key,
      type: input.type,
      sortOrder: await this.definitions.countForEntity(input.entityType),
    });
    return CustomFieldResponseDto.fromEntity(created);
  }

  async update(
    id: string,
    input: UpdateCustomFieldRequestDto
  ): Promise<CustomFieldResponseDto> {
    const field = await this.getById(id);
    Object.assign(
      field,
      await this.prepare(field.entityType, field.key, field.type, input)
    );
    return CustomFieldResponseDto.fromEntity(
      await this.definitions.save(field)
    );
  }

  /** Archive keeps the values; restore brings the field back (11.11). */
  async setArchived(
    id: string,
    isArchived: boolean
  ): Promise<CustomFieldResponseDto> {
    const field = await this.getById(id);
    field.isArchived = isArchived;
    return CustomFieldResponseDto.fromEntity(
      await this.definitions.save(field)
    );
  }

  /** Form layout: section and order of each field (11.09). */
  async saveLayout(
    input: SaveCustomFieldLayoutRequestDto
  ): Promise<CustomFieldResponseDto[]> {
    const fields = await this.definitions.findForEntity(input.entityType, true);
    const byId = new Map(fields.map(field => [field.id, field]));
    for (const item of input.items) {
      const field = byId.get(item.id);
      if (!field) throw AppException.notFound(CUSTOM_FIELD_MESSAGES.NOT_FOUND);
      field.section = item.section?.trim() || null;
      field.sortOrder = item.sortOrder;
    }
    await this.definitions.saveMany(fields);
    return this.findForEntity({
      entityType: input.entityType,
      shouldIncludeArchived: true,
    });
  }

  private async getById(id: string): Promise<CustomFieldDefinition> {
    const field = await this.definitions.findById(id);
    if (!field) throw AppException.notFound(CUSTOM_FIELD_MESSAGES.NOT_FOUND);
    return field;
  }

  private async prepare(
    entityType: CustomFieldEntity,
    key: string,
    type: CustomFieldType,
    input: UpdateCustomFieldRequestDto
  ): Promise<Partial<CustomFieldDefinition>> {
    const options = cleanOptions(type, input.options);
    const siblings = (
      await this.definitions.findForEntity(entityType, true)
    ).filter(field => field.key !== key);
    const isComputed = type === CustomFieldType.COMPUTED;
    const formula = isComputed ? (input.formula?.trim() ?? '') : '';
    if (isComputed) checkFormula(formula, siblings);
    const condition = checkCondition(input.condition, siblings);
    return {
      label: input.label.trim(),
      options,
      isRequired: !isComputed && !!input.isRequired,
      requiredStageIds: stageIdsOf(entityType, isComputed, input),
      isPortalVisible:
        entityType === CustomFieldEntity.CONTACT &&
        !REFERENCE_TYPES.includes(type) &&
        !!input.isPortalVisible,
      section: input.section?.trim() || null,
      helpText: input.helpText?.trim() || null,
      visibleRoles: Array.from(new Set(input.visibleRoles ?? [])),
      condition,
      formula: formula || null,
    };
  }
}

/** Deal stages that need this field before a deal enters them (11.08). */
const stageIdsOf = (
  entityType: CustomFieldEntity,
  isComputed: boolean,
  input: UpdateCustomFieldRequestDto
): string[] =>
  entityType === CustomFieldEntity.DEAL && !isComputed
    ? Array.from(new Set(input.requiredStageIds ?? []))
    : [];

/** References point at records the customer may not see: never published. */
const REFERENCE_TYPES = [
  CustomFieldType.CONTACT_REF,
  CustomFieldType.PRODUCT_REF,
];

/** Unique, trimmed options; required for select types, dropped otherwise. */
const cleanOptions = (
  type: CustomFieldType,
  raw: string[] | undefined
): string[] => {
  if (!OPTION_TYPES.includes(type)) return [];
  const options = Array.from(
    new Set((raw ?? []).map(option => option.trim()).filter(Boolean))
  );
  if (!options.length) {
    throw AppException.badRequest(CUSTOM_FIELD_MESSAGES.OPTIONS_REQUIRED);
  }
  return options;
};

/** A condition must point at another field of the same record type. */
const checkCondition = (
  condition: UpdateCustomFieldRequestDto['condition'],
  siblings: CustomFieldDefinition[]
): CustomFieldDefinition['condition'] => {
  if (!condition) return null;
  if (!siblings.some(field => field.key === condition.fieldKey)) {
    throw AppException.badRequest(CUSTOM_FIELD_MESSAGES.CONDITION_INVALID);
  }
  return { fieldKey: condition.fieldKey, equals: condition.equals };
};

/** A formula may use only number fields of the same record type. */
const checkFormula = (
  formula: string,
  siblings: CustomFieldDefinition[]
): void => {
  const variables = formula ? formulaVariables(formula) : null;
  const numberKeys = new Set(
    siblings
      .filter(field => field.type === CustomFieldType.NUMBER)
      .map(field => field.key)
  );
  if (!variables || variables.some(name => !numberKeys.has(name))) {
    throw AppException.badRequest(CUSTOM_FIELD_MESSAGES.FORMULA_INVALID);
  }
};
