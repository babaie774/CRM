/** Records that can carry custom fields (section 11). */
export enum CustomFieldEntity {
  CONTACT = 'contact',
  DEAL = 'deal',
  TICKET = 'ticket',
  INVOICE = 'invoice',
  ORDER = 'order',
}

export enum CustomFieldType {
  TEXT = 'text',
  LONG_TEXT = 'long_text',
  NUMBER = 'number',
  DATE = 'date',
  DATETIME = 'datetime',
  BOOLEAN = 'boolean',
  SELECT = 'select',
  MULTI_SELECT = 'multi_select',
  /** Points to a contact of the tenant (11.05). */
  CONTACT_REF = 'contact_ref',
  /** Points to a product of the catalog (11.05). */
  PRODUCT_REF = 'product_ref',
  /** Read-only, computed from number fields by a formula (11.06). */
  COMPUTED = 'computed',
}
