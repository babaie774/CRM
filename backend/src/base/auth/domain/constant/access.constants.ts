import { AccessAction, AccessSection } from '../enum/access.enum';

export const ACCESS_SECTION_KEY = 'accessSection';
export const ACCESS_ACTION_KEY = 'accessAction';

export const ACCESS_SECTIONS: readonly AccessSection[] =
  Object.values(AccessSection);
export const ACCESS_ACTIONS: readonly AccessAction[] =
  Object.values(AccessAction);

/** The action an HTTP method means when a route does not name one. */
export const ACTION_BY_METHOD: Readonly<Record<string, AccessAction>> = {
  GET: AccessAction.VIEW,
  HEAD: AccessAction.VIEW,
  POST: AccessAction.CREATE,
  PUT: AccessAction.EDIT,
  PATCH: AccessAction.EDIT,
  DELETE: AccessAction.DELETE,
};

/**
 * Response fields a custom role may hide, per section (12.05). Only these
 * keys can be hidden, so a role can never strip an id the panel needs.
 */
export const HIDEABLE_FIELDS: Readonly<
  Partial<Record<AccessSection, readonly string[]>>
> = {
  [AccessSection.CONTACTS]: [
    'phones',
    'primaryPhone',
    'emails',
    'nationalId',
    'address',
    'birthDate',
  ],
  [AccessSection.LEADS]: ['budget', 'contactPhone'],
  [AccessSection.DEALS]: ['amount'],
  [AccessSection.INVOICES]: [
    'subtotal',
    'discountTotal',
    'taxTotal',
    'total',
    'paidTotal',
  ],
  [AccessSection.ORDERS]: ['total'],
  [AccessSection.PRODUCTS]: ['unitPrice'],
  [AccessSection.CALLS]: ['customerNumber'],
};
