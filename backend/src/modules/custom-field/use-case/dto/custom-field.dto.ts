import { RoleType } from '@modules/base/auth/domain/enum';
import {
  EXAMPLE_CUSTOM_FIELD_LABEL,
  EXAMPLE_CUSTOM_FIELD_OPTIONS,
  EXAMPLE_CUSTOM_FIELD_SECTION,
  EXAMPLE_CUSTOM_FIELD_VALUES,
} from '@modules/base/swagger/domain/constant';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  CUSTOM_FIELD_FORMULA_MAX_LENGTH,
  CUSTOM_FIELD_HELP_MAX_LENGTH,
  CUSTOM_FIELD_KEY_MAX_LENGTH,
  CUSTOM_FIELD_KEY_PATTERN,
  CUSTOM_FIELD_LABEL_MAX_LENGTH,
  CUSTOM_FIELD_MAX_OPTIONS,
  CUSTOM_FIELD_MAX_PER_ENTITY,
  CUSTOM_FIELD_OPTION_MAX_LENGTH,
  CUSTOM_FIELD_SECTION_MAX_LENGTH,
} from '../../domain/constant';
import {
  CustomFieldCondition,
  CustomFieldDefinition,
  CustomFieldScalar,
} from '../../domain/entity';
import { CustomFieldEntity, CustomFieldType } from '../../domain/enum';

export class CustomFieldConditionRequestDto implements CustomFieldCondition {
  @ApiProperty({ example: 'customer_type' })
  @Matches(CUSTOM_FIELD_KEY_PATTERN)
  fieldKey!: string;

  @ApiProperty({ example: 'company' })
  @IsString()
  @MaxLength(CUSTOM_FIELD_OPTION_MAX_LENGTH)
  equals!: string;
}

/** Fields both create and update accept; key, type and record type are fixed after create. */
export class UpdateCustomFieldRequestDto {
  @ApiProperty({ example: EXAMPLE_CUSTOM_FIELD_LABEL })
  @IsString()
  @MinLength(1)
  @MaxLength(CUSTOM_FIELD_LABEL_MAX_LENGTH)
  label!: string;

  @ApiPropertyOptional({
    type: [String],
    example: EXAMPLE_CUSTOM_FIELD_OPTIONS,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CUSTOM_FIELD_MAX_OPTIONS)
  @IsString({ each: true })
  @MaxLength(CUSTOM_FIELD_OPTION_MAX_LENGTH, { each: true })
  options?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({
    type: [String],
    description:
      'Deal fields: pipeline stages that need this field filled (11.08).',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CUSTOM_FIELD_MAX_OPTIONS)
  @IsUUID('4', { each: true })
  requiredStageIds?: string[];

  @ApiPropertyOptional({
    description:
      'Shown read-only in the customer portal (21.11). Contact fields only.',
  })
  @IsOptional()
  @IsBoolean()
  isPortalVisible?: boolean;

  @ApiPropertyOptional({ example: EXAMPLE_CUSTOM_FIELD_SECTION })
  @IsOptional()
  @IsString()
  @MaxLength(CUSTOM_FIELD_SECTION_MAX_LENGTH)
  section?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(CUSTOM_FIELD_HELP_MAX_LENGTH)
  helpText?: string;

  @ApiPropertyOptional({
    enum: [RoleType.OWNER, RoleType.MANAGER, RoleType.AGENT],
    isArray: true,
    description: 'Empty = everyone (11.12).',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(RoleType, { each: true })
  visibleRoles?: RoleType[];

  @ApiPropertyOptional({ type: CustomFieldConditionRequestDto, nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => CustomFieldConditionRequestDto)
  condition?: CustomFieldConditionRequestDto | null;

  @ApiPropertyOptional({
    example: 'quantity * unit_price - discount',
    description: 'Computed fields only (11.06).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(CUSTOM_FIELD_FORMULA_MAX_LENGTH)
  formula?: string;
}

export class CreateCustomFieldRequestDto extends UpdateCustomFieldRequestDto {
  @ApiProperty({ enum: CustomFieldEntity })
  @IsEnum(CustomFieldEntity)
  entityType!: CustomFieldEntity;

  @ApiProperty({ example: 'school_name' })
  @Matches(CUSTOM_FIELD_KEY_PATTERN)
  @MaxLength(CUSTOM_FIELD_KEY_MAX_LENGTH)
  key!: string;

  @ApiProperty({ enum: CustomFieldType })
  @IsEnum(CustomFieldType)
  type!: CustomFieldType;
}

export class CustomFieldListQueryRequestDto {
  @ApiProperty({ enum: CustomFieldEntity })
  @IsEnum(CustomFieldEntity)
  entityType!: CustomFieldEntity;

  @ApiPropertyOptional({ description: 'Include archived fields (settings).' })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  shouldIncludeArchived?: boolean;
}

export class CustomFieldLayoutItemRequestDto {
  @ApiProperty()
  @IsUUID()
  id!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(CUSTOM_FIELD_SECTION_MAX_LENGTH)
  section?: string | null;

  @ApiProperty()
  @IsInt()
  @Min(0)
  sortOrder!: number;
}

export class SaveCustomFieldLayoutRequestDto {
  @ApiProperty({ enum: CustomFieldEntity })
  @IsEnum(CustomFieldEntity)
  entityType!: CustomFieldEntity;

  @ApiProperty({ type: [CustomFieldLayoutItemRequestDto] })
  @IsArray()
  @ArrayMaxSize(CUSTOM_FIELD_MAX_PER_ENTITY)
  @ValidateNested({ each: true })
  @Type(() => CustomFieldLayoutItemRequestDto)
  items!: CustomFieldLayoutItemRequestDto[];
}

export class CustomFieldRecordParamsRequestDto {
  @ApiProperty({ enum: CustomFieldEntity })
  @IsEnum(CustomFieldEntity)
  entityType!: CustomFieldEntity;

  @ApiProperty()
  @IsUUID()
  entityId!: string;
}

export class SaveCustomFieldValuesRequestDto {
  @ApiProperty({
    example: EXAMPLE_CUSTOM_FIELD_VALUES,
    description:
      'Field key -> value. Missing keys keep their value; null clears.',
  })
  @IsObject()
  values!: Record<string, unknown>;
}

export class CustomFieldResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: CustomFieldEntity }) entityType!: CustomFieldEntity;
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
  @ApiProperty({ enum: CustomFieldType }) type!: CustomFieldType;
  @ApiProperty({ type: [String] }) options!: string[];
  @ApiProperty() isRequired!: boolean;
  @ApiProperty({ type: [String] }) requiredStageIds!: string[];
  @ApiProperty() isPortalVisible!: boolean;
  @ApiProperty({ nullable: true }) section!: string | null;
  @ApiProperty() sortOrder!: number;
  @ApiProperty({ nullable: true }) helpText!: string | null;
  @ApiProperty({ enum: RoleType, isArray: true }) visibleRoles!: RoleType[];
  @ApiProperty({ type: CustomFieldConditionRequestDto, nullable: true })
  condition!: CustomFieldCondition | null;
  @ApiProperty({ nullable: true }) formula!: string | null;
  @ApiProperty() isArchived!: boolean;

  static fromEntity(field: CustomFieldDefinition): CustomFieldResponseDto {
    return {
      id: field.id,
      entityType: field.entityType,
      key: field.key,
      label: field.label,
      type: field.type,
      options: field.options,
      isRequired: field.isRequired,
      requiredStageIds: field.requiredStageIds,
      isPortalVisible: field.isPortalVisible,
      section: field.section,
      sortOrder: field.sortOrder,
      helpText: field.helpText,
      visibleRoles: field.visibleRoles,
      condition: field.condition,
      formula: field.formula,
      isArchived: field.isArchived,
    };
  }
}

export class CustomFieldValuesResponseDto {
  @ApiProperty({
    type: [CustomFieldResponseDto],
    description: 'Fields the caller may see, active and archived-with-value.',
  })
  fields!: CustomFieldResponseDto[];

  @ApiProperty({ description: 'Field key -> value, computed fields included.' })
  values!: Record<string, CustomFieldScalar>;
}
