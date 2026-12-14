import { ImportField, ImportFieldKind } from '../interface';

/**
 * The customer of a deal, invoice or history row: found by phone, made
 * when new. Column names as other CRMs and hand-made files use them.
 */
export const CONTACT_LINK_FIELDS: ImportField[] = [
  {
    key: 'contactPhone',
    kind: ImportFieldKind.PHONE,
    isRequired: true,
    aliases: [
      'موبایل',
      'تلفن همراه',
      'شماره موبایل',
      'موبایل مشتری',
      'شماره مشتری',
      'شماره تماس',
      'تلفن',
      'mobile',
      'phone',
      'customer phone',
    ],
  },
  {
    key: 'contactName',
    kind: ImportFieldKind.TEXT,
    isRequired: false,
    aliases: [
      'نام مشتری',
      'مشتری',
      'نام مخاطب',
      'مخاطب',
      'نام و نام خانوادگی',
      'نام کامل',
      'طرف حساب',
      'customer',
      'contact',
      'name',
    ],
  },
];

/** Builds one field with its column names. */
export const importField = (
  key: string,
  kind: ImportFieldKind,
  aliases: string[],
  isRequired = false
): ImportField => ({ key, kind, isRequired, aliases });
