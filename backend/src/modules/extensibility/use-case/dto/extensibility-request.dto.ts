import {
  TENANT_ROLES,
  TENANT_WIDE_ROLES,
} from '@modules/base/auth/domain/constant';
import { RoleType } from '@modules/base/auth/domain/enum';
import { PageQueryRequestDto } from '@modules/base/repository/use-case/dto';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  EXT_BLOCKS_MAX,
  EXT_FIELDS_MAX,
  EXT_KEY_MAX_LENGTH,
  EXT_KEY_PATTERN,
  EXT_NAME_MAX_LENGTH,
  EXT_NOTE_MAX_LENGTH,
  EXT_OPTIONS_MAX,
  EXT_RESOURCES_PER_BOOKING_MAX,
  EXT_SECTIONS_MAX,
  EXT_STATES_MAX,
  EXT_STEPS_MAX,
  EXT_TEXT_MAX_LENGTH,
} from '../../domain/constant';
import {
  ApprovalDecision,
  ApprovalStatus,
  ConfigKind,
  ObjectFieldType,
  PortalBlockType,
  RelationCardinality,
  ResourceKind,
} from '../../domain/enum';

const TITLE_MAX_LENGTH = 160;
const SORT_MAX = 1000;

class KeyedRequestDto {
  @ApiProperty({ example: 'serial' })
  @IsString()
  @Matches(EXT_KEY_PATTERN)
  @MaxLength(EXT_KEY_MAX_LENGTH)
  key!: string;
}

export class ObjectFieldRequestDto extends KeyedRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  label!: string;

  @ApiProperty({ enum: ObjectFieldType })
  @IsEnum(ObjectFieldType)
  type!: ObjectFieldType;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(EXT_OPTIONS_MAX)
  @IsString({ each: true })
  @MaxLength(EXT_NAME_MAX_LENGTH, { each: true })
  options?: string[];

  @ApiPropertyOptional() @IsOptional() @IsBoolean() isRequired?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPortalVisible?: boolean;
}

export class ObjectStateRequestDto extends KeyedRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  label!: string;

  @ApiProperty({ type: [String], description: 'Keys it may move to.' })
  @IsArray()
  @ArrayMaxSize(EXT_STATES_MAX)
  @IsString({ each: true })
  next!: string[];
}

export class SaveObjectTypeRequestDto extends KeyedRequestDto {
  @ApiProperty({ example: 'Device' })
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ type: [ObjectFieldRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => ObjectFieldRequestDto)
  @ArrayMaxSize(EXT_FIELDS_MAX)
  fields!: ObjectFieldRequestDto[];

  @ApiProperty({ type: [ObjectStateRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => ObjectStateRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(EXT_STATES_MAX)
  states!: ObjectStateRequestDto[];

  @ApiProperty() @IsString() initialState!: string;

  @ApiPropertyOptional({ enum: TENANT_ROLES, isArray: true })
  @IsOptional()
  @IsIn(TENANT_ROLES, { each: true })
  viewRoles?: RoleType[];

  @ApiPropertyOptional({ enum: TENANT_ROLES, isArray: true })
  @IsOptional()
  @IsIn(TENANT_ROLES, { each: true })
  editRoles?: RoleType[];

  @ApiPropertyOptional() @IsOptional() @IsBoolean() isArchived?: boolean;
}

export class RecordQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional() @IsOptional() @IsString() state?: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(EXT_NAME_MAX_LENGTH)
  search?: string;
}

export class SaveRecordRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty({ description: 'Field key to value.' })
  @IsObject()
  data!: Record<string, unknown>;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  contactId?: string | null;
}

export class MoveRecordRequestDto {
  @ApiProperty() @IsString() @MaxLength(EXT_KEY_MAX_LENGTH) state!: string;
}

export class SaveRelationTypeRequestDto extends KeyedRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  label!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  inverseLabel!: string;

  @ApiProperty({ description: '"contact" or an object type key.' })
  @IsString()
  @MaxLength(EXT_KEY_MAX_LENGTH)
  fromSide!: string;

  @ApiProperty() @IsString() @MaxLength(EXT_KEY_MAX_LENGTH) toSide!: string;

  @ApiProperty({ enum: RelationCardinality })
  @IsEnum(RelationCardinality)
  cardinality!: RelationCardinality;
}

export class CreateLinkRequestDto {
  @ApiProperty() @IsUUID() relationTypeId!: string;
  @ApiProperty() @IsUUID() fromId!: string;
  @ApiProperty() @IsUUID() toId!: string;
}

export class LinkQueryRequestDto {
  @ApiProperty({ description: 'A record or contact id.' })
  @IsUUID()
  recordId!: string;
}

export class LayoutSectionRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  title!: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(EXT_FIELDS_MAX)
  @IsString({ each: true })
  fieldKeys!: string[];
}

export class SaveLayoutRequestDto {
  @ApiProperty({ type: [LayoutSectionRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => LayoutSectionRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(EXT_SECTIONS_MAX)
  sections!: LayoutSectionRequestDto[];

  @ApiProperty() @IsBoolean() isSummary!: boolean;
}

export class VersionQueryRequestDto {
  @ApiProperty({ enum: ConfigKind }) @IsEnum(ConfigKind) kind!: ConfigKind;
  @ApiProperty() @IsUUID() refId!: string;
}

export class ApprovalStepRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  label!: string;

  @ApiPropertyOptional({ enum: TENANT_WIDE_ROLES })
  @IsOptional()
  @IsIn(TENANT_WIDE_ROLES)
  role?: RoleType;

  @ApiPropertyOptional() @IsOptional() @IsUUID() userId?: string;
}

export class SaveApprovalFlowRequestDto extends KeyedRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ type: [ApprovalStepRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => ApprovalStepRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(EXT_STEPS_MAX)
  steps!: ApprovalStepRequestDto[];

  @ApiPropertyOptional({
    nullable: true,
    description: 'Rials; smaller requests are approved at once.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  autoApproveBelow?: number | null;

  @ApiProperty() @IsBoolean() isActive!: boolean;
}

export class CreateApprovalRequestDto {
  @ApiProperty({ example: 'discount_approval' })
  @IsString()
  @MaxLength(EXT_KEY_MAX_LENGTH)
  flowKey!: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiPropertyOptional({ description: 'Rials.' })
  @IsOptional()
  @IsInt()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(EXT_NOTE_MAX_LENGTH)
  note?: string;

  @ApiPropertyOptional({ example: 'discount_code' })
  @IsOptional()
  @IsString()
  @MaxLength(EXT_KEY_MAX_LENGTH)
  subjectKind?: string;

  @ApiPropertyOptional() @IsOptional() @IsUUID() subjectId?: string;
}

export const APPROVAL_SCOPES = ['waiting', 'mine', 'all'] as const;

export class ApprovalQueryRequestDto extends PageQueryRequestDto {
  @ApiPropertyOptional({ enum: ApprovalStatus })
  @IsOptional()
  @IsEnum(ApprovalStatus)
  status?: ApprovalStatus;

  @ApiPropertyOptional({
    enum: APPROVAL_SCOPES,
    description:
      'waiting = on my step now; mine = I asked; all = managers only.',
  })
  @IsOptional()
  @IsIn(APPROVAL_SCOPES)
  scope?: (typeof APPROVAL_SCOPES)[number];
}

export class DecideApprovalRequestDto {
  @ApiProperty({ enum: ApprovalDecision })
  @IsEnum(ApprovalDecision)
  decision!: ApprovalDecision;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(EXT_NOTE_MAX_LENGTH)
  note?: string;
}

export class SaveResourceRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: ResourceKind })
  @IsEnum(ResourceKind)
  kind!: ResourceKind;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsUUID()
  userId?: string | null;

  @ApiProperty() @IsBoolean() isActive!: boolean;
}

export class CreateBookingRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty() @IsDateString() startsAt!: string;
  @ApiProperty() @IsDateString() endsAt!: string;

  @ApiProperty({ type: [String] })
  @IsUUID('4', { each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(EXT_RESOURCES_PER_BOOKING_MAX)
  resourceIds!: string[];

  @ApiPropertyOptional() @IsOptional() @IsUUID() contactId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(EXT_NOTE_MAX_LENGTH)
  notes?: string;
}

export class BookingQueryRequestDto {
  @ApiProperty() @IsDateString() from!: string;
  @ApiProperty() @IsDateString() to!: string;
  @ApiPropertyOptional() @IsOptional() @IsUUID() resourceId?: string;
}

export class PortalBlockRequestDto {
  @ApiProperty({ enum: PortalBlockType })
  @IsEnum(PortalBlockType)
  type!: PortalBlockType;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(EXT_TEXT_MAX_LENGTH)
  text?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(EXT_KEY_MAX_LENGTH)
  typeKey?: string;
}

export class SavePortalPageRequestDto extends KeyedRequestDto {
  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(EXT_NAME_MAX_LENGTH)
  title!: string;

  @ApiProperty({ type: [PortalBlockRequestDto] })
  @ValidateNested({ each: true })
  @Type(() => PortalBlockRequestDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(EXT_BLOCKS_MAX)
  blocks!: PortalBlockRequestDto[];

  @ApiProperty() @IsInt() @Min(0) @Max(SORT_MAX) sortOrder!: number;
  @ApiProperty() @IsBoolean() isPublished!: boolean;
}

export class PortalRecordRequestDto {
  @ApiProperty({ description: 'Index of a REQUEST_FORM block on the page.' })
  @IsInt()
  @Min(0)
  @Max(EXT_BLOCKS_MAX)
  blockIndex!: number;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  @MaxLength(TITLE_MAX_LENGTH)
  title!: string;

  @ApiProperty() @IsObject() data!: Record<string, unknown>;
}
