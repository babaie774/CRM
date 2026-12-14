/** Column names of invoice rows in other CRMs' exports (16.07). */
export const INVOICE_IMPORT_ALIASES: Record<string, string[]> = {
  date: ['تاریخ', 'تاریخ فاکتور', 'تاریخ صدور', 'invoice date', 'date'],
  total: [
    'مبلغ کل',
    'جمع کل',
    'مبلغ نهایی',
    'مبلغ فاکتور',
    'مبلغ',
    'total',
    'amount',
  ],
  paidAmount: [
    'پرداخت شده',
    'مبلغ پرداخت‌شده',
    'مبلغ پرداختی',
    'دریافتی',
    'paid',
  ],
  number: ['شماره', 'شماره فاکتور', 'invoice number', 'number'],
  title: ['شرح', 'عنوان', 'کالا', 'شرح کالا', 'خدمت', 'description', 'title'],
  dueDate: ['سررسید', 'تاریخ سررسید', 'due date'],
};

export const invoiceImportNote = (number: string): string =>
  `شماره در سیستم قبلی: ${number}`;

export const INVOICE_IMPORT_ITEM = 'فاکتور منتقل‌شده از سیستم قبلی';
