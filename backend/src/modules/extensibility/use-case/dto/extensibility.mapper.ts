import {
  ApprovalFlow,
  ApprovalRequest,
  ConfigVersion,
  ObjectRecord,
  ObjectType,
  PortalPage,
  RelationType,
  ResourceBooking,
  SharedResource,
} from '../../domain/entity';

import {
  ApprovalFlowResponseDto,
  BookingResponseDto,
  ConfigVersionResponseDto,
  ObjectRecordResponseDto,
  ObjectTypeResponseDto,
  PortalPageResponseDto,
  RelationTypeResponseDto,
  ResourceResponseDto,
} from './extensibility-response.dto';

const amountOf = (value: string | null): number | null =>
  value === null ? null : Number(value);

export const toObjectType = (
  type: ObjectType,
  canEdit: boolean
): ObjectTypeResponseDto => ({
  id: type.id,
  key: type.key,
  name: type.name,
  fields: type.fields,
  states: type.states,
  initialState: type.initialState,
  viewRoles: type.viewRoles,
  editRoles: type.editRoles,
  packageKey: type.packageKey,
  version: type.version,
  isArchived: type.isArchived,
  canEdit,
});

export const toRecord = (
  record: ObjectRecord,
  contactName: string | null
): ObjectRecordResponseDto => ({
  id: record.id,
  typeId: record.typeId,
  title: record.title,
  data: record.data,
  state: record.state,
  contactId: record.contactId,
  contactName,
  isFromPortal: record.isFromPortal,
  createdAt: record.createdAt.toISOString(),
  updatedAt: record.updatedAt.toISOString(),
});

export const toRelationType = (row: RelationType): RelationTypeResponseDto => ({
  id: row.id,
  key: row.key,
  label: row.label,
  inverseLabel: row.inverseLabel,
  fromSide: row.fromSide,
  toSide: row.toSide,
  cardinality: row.cardinality,
  version: row.version,
});

export const toConfigVersion = (
  row: ConfigVersion
): ConfigVersionResponseDto => ({
  id: row.id,
  kind: row.kind,
  refId: row.refId,
  version: row.version,
  note: row.note,
  snapshot: row.snapshot,
  createdBy: row.createdBy,
  createdAt: row.createdAt.toISOString(),
});

export const toApprovalFlow = (row: ApprovalFlow): ApprovalFlowResponseDto => ({
  id: row.id,
  key: row.key,
  name: row.name,
  steps: row.steps,
  autoApproveBelow: amountOf(row.autoApproveBelow),
  isActive: row.isActive,
  packageKey: row.packageKey,
  version: row.version,
});

export const toApprovalRequest = (row: ApprovalRequest, isMyTurn: boolean) => ({
  id: row.id,
  flowKey: row.flowKey,
  title: row.title,
  subjectKind: row.subjectKind,
  subjectId: row.subjectId,
  amount: amountOf(row.amount),
  note: row.note,
  status: row.status,
  steps: row.steps,
  currentStep: row.currentStep,
  decisions: row.decisions,
  requestedBy: row.requestedBy,
  isMyTurn,
  createdAt: row.createdAt.toISOString(),
  decidedAt: row.decidedAt?.toISOString() ?? null,
});

export const toResource = (row: SharedResource): ResourceResponseDto => ({
  id: row.id,
  name: row.name,
  kind: row.kind,
  userId: row.userId,
  isActive: row.isActive,
});

export const toBooking = (row: ResourceBooking): BookingResponseDto => ({
  id: row.id,
  title: row.title,
  startsAt: row.startsAt.toISOString(),
  endsAt: row.endsAt.toISOString(),
  resourceIds: row.resourceIds,
  contactId: row.contactId,
  status: row.status,
  notes: row.notes,
  createdBy: row.createdBy,
});

export const toPortalPage = (row: PortalPage): PortalPageResponseDto => ({
  id: row.id,
  key: row.key,
  title: row.title,
  blocks: row.blocks,
  sortOrder: row.sortOrder,
  isPublished: row.isPublished,
  packageKey: row.packageKey,
  version: row.version,
});
