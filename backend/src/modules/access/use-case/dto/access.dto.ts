import {
  AccessAction,
  AccessSection,
  DataScope,
  RoleType,
} from '@modules/base/auth/domain/enum';
import { SectionAccess } from '@modules/base/request-context/domain/interface';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ORG_UNIT_MEMBERS_MAX, OrgUnitKind } from '../../domain/constant';
import { CustomRole, OrgUnit } from '../../domain/entity';

const NAME_MAX_LENGTH = 80;
const DESCRIPTION_MAX_LENGTH = 300;

export class SaveCustomRoleRequestDto {
  @ApiProperty({ example: 'Branch supervisor' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsString()
  @MaxLength(DESCRIPTION_MAX_LENGTH)
  description?: string | null;

  @ApiProperty({
    enum: [RoleType.MANAGER, RoleType.AGENT],
    description:
      'The built-in role users sign in with: it decides the settings screens; the sections decide the records.',
  })
  @IsEnum(RoleType)
  baseRole!: RoleType;

  @ApiProperty({
    description:
      'Per section: allowed actions and data scope. A section left out is closed.',
    example: {
      contacts: { actions: ['view', 'create', 'edit'], scope: 'team' },
    },
  })
  @IsObject()
  sections!: Partial<Record<AccessSection, SectionAccess>>;

  @ApiPropertyOptional({
    description: 'Per section: fields this role may not see (12.05).',
    example: { contacts: ['phones', 'primaryPhone'] },
  })
  @IsOptional()
  @IsObject()
  hiddenFields?: Partial<Record<AccessSection, string[]>>;
}

export class AssignRoleRequestDto {
  @ApiProperty({
    nullable: true,
    type: String,
    description: 'Null = back to the built-in role.',
  })
  @IsOptional()
  @IsUUID()
  roleId!: string | null;
}

export class SaveOrgUnitRequestDto {
  @ApiProperty({ example: 'Tehran branch' })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_MAX_LENGTH)
  name!: string;

  @ApiProperty({ enum: OrgUnitKind })
  @IsEnum(OrgUnitKind)
  kind!: OrgUnitKind;

  @ApiPropertyOptional({ nullable: true, type: String })
  @IsOptional()
  @IsUUID()
  parentId?: string | null;
}

export class SetUnitMembersRequestDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMaxSize(ORG_UNIT_MEMBERS_MAX)
  @IsUUID('all', { each: true })
  userIds!: string[];
}

export class CustomRoleResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ nullable: true, type: String }) description!: string | null;
  @ApiProperty({ enum: RoleType }) baseRole!: RoleType;
  @ApiProperty() sections!: Partial<Record<AccessSection, SectionAccess>>;
  @ApiProperty() hiddenFields!: Partial<Record<AccessSection, string[]>>;
  @ApiProperty({ description: 'Users who work with this role.' })
  userCount!: number;

  static fromEntity(
    role: CustomRole,
    userCount: number
  ): CustomRoleResponseDto {
    return {
      id: role.id,
      name: role.name,
      description: role.description,
      baseRole: role.baseRole,
      sections: role.sections,
      hiddenFields: role.hiddenFields,
      userCount,
    };
  }
}

export class RolePresetResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: RoleType }) baseRole!: RoleType;
  @ApiProperty() sections!: Partial<Record<AccessSection, SectionAccess>>;
}

export class AccessOptionsResponseDto {
  @ApiProperty({ enum: AccessSection, isArray: true })
  sections!: AccessSection[];
  @ApiProperty({ enum: AccessAction, isArray: true })
  actions!: AccessAction[];
  @ApiProperty({ enum: DataScope, isArray: true })
  scopes!: DataScope[];
  @ApiProperty({ description: 'Fields each section can hide.' })
  hideableFields!: Partial<Record<AccessSection, readonly string[]>>;
  @ApiProperty({ type: [RolePresetResponseDto] })
  presets!: RolePresetResponseDto[];
}

export class RoleAssignmentResponseDto {
  @ApiProperty() userId!: string;
  @ApiProperty() roleId!: string;
}

export class OrgUnitResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: OrgUnitKind }) kind!: OrgUnitKind;
  @ApiProperty({ nullable: true, type: String }) parentId!: string | null;
  @ApiProperty({ type: [String] }) memberIds!: string[];

  static fromEntity(unit: OrgUnit, memberIds: string[]): OrgUnitResponseDto {
    return {
      id: unit.id,
      name: unit.name,
      kind: unit.kind,
      parentId: unit.parentId,
      memberIds,
    };
  }
}
