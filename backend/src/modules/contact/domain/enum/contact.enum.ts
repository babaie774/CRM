export enum ContactType {
  PERSON = 'person',
  ORGANIZATION = 'organization',
}

/** Where the contact is in the customer life cycle (sections 02 and 04, core part). */
export enum LifecycleStage {
  LEAD = 'lead',
  PROSPECT = 'prospect',
  CUSTOMER = 'customer',
  INACTIVE = 'inactive',
}

export enum ContactBulkAction {
  ASSIGN_OWNER = 'assign_owner',
  ADD_TAG = 'add_tag',
  REMOVE_TAG = 'remove_tag',
  SET_STAGE = 'set_stage',
  DELETE = 'delete',
}
