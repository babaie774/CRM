import { DocTemplateKind } from '../enum';

import { DOC_TEMPLATE_MESSAGES as M } from './document-template-messages.constants';

export interface FieldInfo {
  key: string;
  label: string;
}

const BUSINESS_FIELDS: FieldInfo[] = [
  { key: 'business.name', label: M.F_BUSINESS_NAME },
  { key: 'business.legal_name', label: M.F_LEGAL_NAME },
  { key: 'business.economic_code', label: M.F_ECONOMIC_CODE },
  { key: 'business.national_id', label: M.F_NATIONAL_ID },
  { key: 'business.phone', label: M.F_BUSINESS_PHONE },
  { key: 'business.address', label: M.F_BUSINESS_ADDRESS },
  { key: 'today', label: M.F_TODAY },
];

const CONTACT_FIELDS: FieldInfo[] = [
  { key: 'contact.name', label: M.F_CONTACT_NAME },
  { key: 'contact.phone', label: M.F_CONTACT_PHONE },
  { key: 'contact.national_id', label: M.F_CONTACT_NATIONAL_ID },
  { key: 'contact.email', label: M.F_CONTACT_EMAIL },
  { key: 'contact.city', label: M.F_CONTACT_CITY },
  { key: 'contact.address', label: M.F_CONTACT_ADDRESS },
];

const ITEMS_FIELD: FieldInfo = { key: 'items', label: M.F_ITEMS };

/** The fields each kind of template can use (25.01). */
export const DOC_FIELDS: Record<DocTemplateKind, FieldInfo[]> = {
  [DocTemplateKind.CONTACT]: [...BUSINESS_FIELDS, ...CONTACT_FIELDS],
  [DocTemplateKind.INVOICE]: [
    ...BUSINESS_FIELDS,
    ...CONTACT_FIELDS,
    { key: 'invoice.number', label: M.F_INVOICE_NUMBER },
    { key: 'invoice.kind', label: M.F_INVOICE_KIND },
    { key: 'invoice.issue_date', label: M.F_ISSUE_DATE },
    { key: 'invoice.due_date', label: M.F_DUE_DATE },
    { key: 'invoice.subtotal', label: M.F_SUBTOTAL },
    { key: 'invoice.discount', label: M.F_DISCOUNT },
    { key: 'invoice.tax', label: M.F_TAX },
    { key: 'invoice.total', label: M.F_TOTAL },
    { key: 'invoice.paid', label: M.F_PAID },
    { key: 'invoice.remaining', label: M.F_REMAINING },
    { key: 'invoice.notes', label: M.F_NOTES },
    ITEMS_FIELD,
  ],
  [DocTemplateKind.CONTRACT]: [
    ...BUSINESS_FIELDS,
    ...CONTACT_FIELDS,
    { key: 'contract.title', label: M.F_CONTRACT_TITLE },
    { key: 'contract.period', label: M.F_PERIOD },
    { key: 'contract.start_date', label: M.F_START_DATE },
    { key: 'contract.end_date', label: M.F_END_DATE },
    { key: 'contract.notes', label: M.F_NOTES },
    ITEMS_FIELD,
  ],
};

export const PERIOD_LABELS: Record<string, string> = {
  monthly: M.PERIOD_MONTHLY,
  quarterly: M.PERIOD_QUARTERLY,
  yearly: M.PERIOD_YEARLY,
};
