/**
 * Column titles of the ready-made export files (26.11). They stay in Persian
 * in every language, because the accounting packages read them by name.
 */
export const INVOICE_LAYOUT_HEADERS = {
  sepidar: [
    'نوع سند',
    'شماره فاکتور',
    'تاریخ',
    'کد طرف حساب',
    'نام طرف حساب',
    'کد کالا',
    'شرح کالا',
    'واحد',
    'مقدار',
    'فی',
    'تخفیف',
    'مالیات و عوارض',
    'مبلغ کل',
    'کد حساب درآمد',
    'مرکز هزینه',
    'توضیحات',
  ],
  mahak: [
    'نوع',
    'شماره فاکتور',
    'تاریخ فاکتور',
    'کد طرف حساب',
    'نام طرف حساب',
    'تلفن',
    'کد کالا',
    'نام کالا',
    'تعداد',
    'قیمت واحد',
    'تخفیف',
    'مالیات',
    'جمع',
    'شرح',
  ],
};

export const VOUCHER_LAYOUT_HEADERS = [
  'شماره سند',
  'تاریخ سند',
  'ردیف',
  'کد حساب',
  'کد تفصیلی',
  'مرکز هزینه',
  'شرح',
  'بدهکار',
  'بستانکار',
];

export const LAYOUT_DOCUMENT_LABELS = {
  invoice: 'فاکتور فروش',
  credit_note: 'برگشت از فروش',
  receipt: 'دریافت',
  settlement: 'تسویه',
};

export const VOUCHER_LINE_TEXT = {
  RECEIVABLE: (number: string, name: string) =>
    `فاکتور فروش ${number} - ${name}`,
  REVENUE: (number: string) => `فروش طبق فاکتور ${number}`,
  TAX: (number: string) => `مالیات و عوارض فاکتور ${number}`,
  DISCOUNT: (number: string) => `تخفیف فاکتور ${number}`,
  RECEIPT: (number: string, name: string) => `دریافت ${number} - ${name}`,
  RETURN_PREFIX: 'برگشت: ',
};

/** Persian column titles accepted in settlement and balance uploads. */
export const IMPORT_HEADER_ALIASES: Record<string, string> = {
  'شماره مرجع': 'reference',
  'شماره پیگیری': 'reference',
  مبلغ: 'amount',
  'تاریخ پرداخت': 'paid_at',
  تاریخ: 'paid_at',
  'شماره فاکتور': 'invoice_number',
  'کد فاکتور': 'invoice_ref',
  مانده: 'balance',
};

/** Labels of the starting codes a preset saves (26.11). */
export const PRESET_MAPPING_LABELS = {
  revenue: 'فروش کالا و خدمات',
  receivable: 'حساب‌های دریافتنی تجاری',
  tax: 'مالیات بر ارزش افزوده فروش',
  discount: 'تخفیفات فروش',
  bank: 'موجودی نزد بانک‌ها',
};
