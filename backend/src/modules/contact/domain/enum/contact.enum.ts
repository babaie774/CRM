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

/** What the person is to the business; one person can be all of them (23.06). */
export enum ContactRole {
  CUSTOMER = 'customer',
  EMPLOYEE = 'employee',
  SUPPLIER = 'supplier',
  PARTNER = 'partner',
}

/** Messengers a contact can be reached on by their user name or ID (01.03). */
export enum MessengerApp {
  TELEGRAM = 'telegram',
  BALE = 'bale',
  EITAA = 'eitaa',
  RUBIKA = 'rubika',
  WHATSAPP = 'whatsapp',
  INSTAGRAM = 'instagram',
}

export enum ContactBulkAction {
  ASSIGN_OWNER = 'assign_owner',
  ADD_TAG = 'add_tag',
  REMOVE_TAG = 'remove_tag',
  SET_STAGE = 'set_stage',
  DELETE = 'delete',
}
