/** Column names of deal rows in other CRMs' exports (16.07). */
export const DEAL_IMPORT_ALIASES: Record<string, string[]> = {
  title: [
    'عنوان فرصت',
    'نام فرصت',
    'فرصت',
    'عنوان معامله',
    'معامله',
    'عنوان',
    'title',
    'deal',
  ],
  value: [
    'مبلغ',
    'ارزش',
    'مبلغ فرصت',
    'مبلغ پیش‌بینی',
    'ارزش معامله',
    'amount',
    'value',
  ],
  stage: ['مرحله', 'مرحله فروش', 'مرحله فرصت', 'stage'],
  status: ['وضعیت', 'نتیجه', 'status'],
  closeDate: [
    'تاریخ بستن',
    'تاریخ پیش‌بینی بستن',
    'تاریخ بسته شدن',
    'close date',
  ],
  notes: ['توضیحات', 'یادداشت', 'شرح', 'description', 'notes'],
};

/** Words in the status column; anything else stays open. */
export const DEAL_WON_WORDS = ['موفق', 'برنده', 'برد', 'فروخته', 'won', 'win'];
export const DEAL_LOST_WORDS = [
  'ناموفق',
  'از دست',
  'باخت',
  'لغو',
  'شکست',
  'lost',
  'lose',
];
