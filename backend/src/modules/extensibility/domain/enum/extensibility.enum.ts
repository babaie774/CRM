export enum ObjectFieldType {
  TEXT = 'text',
  NUMBER = 'number',
  DATE = 'date',
  SELECT = 'select',
  BOOLEAN = 'boolean',
  CONTACT = 'contact',
}

/** The side of a relation: a contact or a record of a custom type. */
export const CONTACT_SIDE = 'contact';

export enum RelationCardinality {
  ONE_TO_ONE = 'one_to_one',
  ONE_TO_MANY = 'one_to_many',
  MANY_TO_MANY = 'many_to_many',
}

export enum ConfigKind {
  OBJECT_TYPE = 'object_type',
  RELATION_TYPE = 'relation_type',
  LAYOUT = 'layout',
  APPROVAL_FLOW = 'approval_flow',
  PORTAL_PAGE = 'portal_page',
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
}

export enum ApprovalDecision {
  APPROVE = 'approve',
  REJECT = 'reject',
}

export enum ResourceKind {
  PERSON = 'person',
  ROOM = 'room',
  EQUIPMENT = 'equipment',
}

export enum BookingStatus {
  BOOKED = 'booked',
  CANCELLED = 'cancelled',
}

export enum PortalBlockType {
  TEXT = 'text',
  RECORDS = 'records',
  REQUEST_FORM = 'request_form',
  FILES = 'files',
}
