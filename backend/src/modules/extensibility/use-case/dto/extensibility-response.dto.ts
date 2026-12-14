import { RoleType } from '@modules/base/auth/domain/enum';

import { ApiProperty } from '@nestjs/swagger';

import {
  ApprovalDecisionEntry,
  ApprovalStep,
  LayoutSection,
  ObjectField,
  ObjectState,
  PortalBlock,
} from '../../domain/entity';
import {
  ApprovalStatus,
  BookingStatus,
  ConfigKind,
  RelationCardinality,
  ResourceKind,
} from '../../domain/enum';

export class ObjectTypeResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() key!: string;
  @ApiProperty() name!: string;
  @ApiProperty() fields!: ObjectField[];
  @ApiProperty() states!: ObjectState[];
  @ApiProperty() initialState!: string;
  @ApiProperty({ enum: RoleType, isArray: true }) viewRoles!: RoleType[];
  @ApiProperty({ enum: RoleType, isArray: true }) editRoles!: RoleType[];
  @ApiProperty({ nullable: true }) packageKey!: string | null;
  @ApiProperty() version!: number;
  @ApiProperty() isArchived!: boolean;
  @ApiProperty({
    description: 'Whether the caller may add and change records.',
  })
  canEdit!: boolean;
}

export class ObjectRecordResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() typeId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() data!: Record<string, string | number | boolean | null>;
  @ApiProperty() state!: string;
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ nullable: true }) contactName!: string | null;
  @ApiProperty() isFromPortal!: boolean;
  @ApiProperty() createdAt!: string;
  @ApiProperty() updatedAt!: string;
}

export class RelationTypeResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() key!: string;
  @ApiProperty() label!: string;
  @ApiProperty() inverseLabel!: string;
  @ApiProperty() fromSide!: string;
  @ApiProperty() toSide!: string;
  @ApiProperty({ enum: RelationCardinality }) cardinality!: RelationCardinality;
  @ApiProperty() version!: number;
}

export class RecordLinkResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() relationTypeId!: string;
  @ApiProperty({ description: 'Label read from the asked record.' })
  label!: string;
  @ApiProperty({ description: 'The other side of the link.' })
  otherId!: string;
  @ApiProperty() otherTitle!: string;
  @ApiProperty({ description: '"contact" or an object type key.' })
  otherSide!: string;
}

export class LayoutResponseDto {
  @ApiProperty({ nullable: true }) id!: string | null;
  @ApiProperty({ enum: RoleType }) role!: RoleType;
  @ApiProperty() sections!: LayoutSection[];
  @ApiProperty() isSummary!: boolean;
  @ApiProperty({ description: 'False when no layout is saved for the role.' })
  isSaved!: boolean;
  @ApiProperty() version!: number;
}

export class ConfigVersionResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ConfigKind }) kind!: ConfigKind;
  @ApiProperty() refId!: string;
  @ApiProperty() version!: number;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty() snapshot!: Record<string, unknown>;
  @ApiProperty({ nullable: true }) createdBy!: string | null;
  @ApiProperty() createdAt!: string;
}

export class ApprovalFlowResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() key!: string;
  @ApiProperty() name!: string;
  @ApiProperty() steps!: ApprovalStep[];
  @ApiProperty({ nullable: true }) autoApproveBelow!: number | null;
  @ApiProperty() isActive!: boolean;
  @ApiProperty({ nullable: true }) packageKey!: string | null;
  @ApiProperty() version!: number;
}

export class ApprovalRequestResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() flowKey!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) subjectKind!: string | null;
  @ApiProperty({ nullable: true }) subjectId!: string | null;
  @ApiProperty({ nullable: true }) amount!: number | null;
  @ApiProperty({ nullable: true }) note!: string | null;
  @ApiProperty({ enum: ApprovalStatus }) status!: ApprovalStatus;
  @ApiProperty() steps!: ApprovalStep[];
  @ApiProperty() currentStep!: number;
  @ApiProperty() decisions!: ApprovalDecisionEntry[];
  @ApiProperty() requestedBy!: string;
  @ApiProperty({ description: 'Whether the caller decides the current step.' })
  isMyTurn!: boolean;
  @ApiProperty() createdAt!: string;
  @ApiProperty({ nullable: true }) decidedAt!: string | null;
}

export class ResourceResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ enum: ResourceKind }) kind!: ResourceKind;
  @ApiProperty({ nullable: true }) userId!: string | null;
  @ApiProperty() isActive!: boolean;
}

export class BookingResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() title!: string;
  @ApiProperty() startsAt!: string;
  @ApiProperty() endsAt!: string;
  @ApiProperty() resourceIds!: string[];
  @ApiProperty({ nullable: true }) contactId!: string | null;
  @ApiProperty({ enum: BookingStatus }) status!: BookingStatus;
  @ApiProperty({ nullable: true }) notes!: string | null;
  @ApiProperty() createdBy!: string;
}

export class PortalPageResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() key!: string;
  @ApiProperty() title!: string;
  @ApiProperty() blocks!: PortalBlock[];
  @ApiProperty() sortOrder!: number;
  @ApiProperty() isPublished!: boolean;
  @ApiProperty({ nullable: true }) packageKey!: string | null;
  @ApiProperty() version!: number;
}

export class PortalPageSummaryResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() title!: string;
}

export class PortalBlockViewResponseDto {
  @ApiProperty() type!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ nullable: true }) text!: string | null;
  @ApiProperty({ nullable: true }) typeKey!: string | null;
  @ApiProperty({ description: 'Portal-visible fields of the type.' })
  fields!: ObjectField[];
  @ApiProperty({ description: 'State labels by key.' })
  states!: ObjectState[];
  @ApiProperty({ description: "The customer's own records (RECORDS)." })
  records!: ObjectRecordResponseDto[];
}

export class PortalPageViewResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ type: [PortalBlockViewResponseDto] })
  blocks!: PortalBlockViewResponseDto[];
}

export class PackageResponseDto {
  @ApiProperty() key!: string;
  @ApiProperty() name!: string;
  @ApiProperty() version!: string;
  @ApiProperty() coreRange!: string;
  @ApiProperty() coreVersion!: string;
  @ApiProperty() isLicensed!: boolean;
  @ApiProperty({ nullable: true }) installedVersion!: string | null;
  @ApiProperty({ nullable: true }) installedAt!: string | null;
  @ApiProperty({ description: 'Why it cannot install now; empty = it can.' })
  blockers!: string[];
  @ApiProperty({ description: 'What the install adds, by kind.' })
  contents!: Record<string, string[]>;
}
