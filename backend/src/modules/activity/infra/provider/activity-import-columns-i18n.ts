/** Column names of history rows in other CRMs' exports (16.07). */
export const ACTIVITY_IMPORT_ALIASES: Record<string, string[]> = {
  date: ['تاریخ', 'تاریخ فعالیت', 'تاریخ ثبت', 'تاریخ انجام', 'زمان', 'date'],
  type: ['نوع', 'نوع فعالیت', 'نوع پیگیری', 'type', 'activity type'],
  subject: ['موضوع', 'عنوان', 'عنوان فعالیت', 'subject', 'title'],
  body: ['شرح', 'توضیحات', 'متن', 'یادداشت', 'نتیجه', 'description', 'note'],
  durationMinutes: ['مدت', 'مدت تماس', 'مدت (دقیقه)', 'duration'],
};

/** Words in the type column that mean each kind of entry; the rest are notes. */
export const ACTIVITY_TYPE_WORDS: Record<string, string[]> = {
  call: ['تماس', 'تلفن', 'call'],
  meeting: ['جلسه', 'ملاقات', 'meeting'],
  sms: ['پیامک', 'sms'],
  email: ['ایمیل', 'email'],
};
