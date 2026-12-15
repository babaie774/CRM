export const APPOINTMENT_MESSAGES = {
  NOT_FOUND: 'نوبت پیدا نشد',
  CREATED: 'نوبت ثبت شد',
  UPDATED: 'نوبت به‌روز شد',
  DELETED: 'نوبت حذف شد',
  LOADED: 'نوبت دریافت شد',
  LIST_LOADED: 'فهرست نوبت‌ها دریافت شد',
  STATUS_CHANGED: 'وضعیت نوبت تغییر کرد',
  OVERLAP: 'این مسئول در این بازه نوبت دیگری دارد',
  END_BEFORE_START: 'پایان نوبت باید بعد از شروع آن باشد',
  TOO_LONG: 'نوبت نمی‌تواند بیش از یک روز باشد',
  RANGE_INVALID: 'بازه زمانی درست نیست',
  CLOSED: 'این نوبت بسته شده و قابل تغییر نیست',
  ATTENDANCE_TOO_EARLY: 'حضور یا غیبت را پس از شروع نوبت ثبت کنید',
  CONTACT_NOT_FOUND: 'مخاطب پیدا نشد',
  PROVIDER_INVALID: 'مسئول انتخاب‌شده عضو فعال سازمان نیست',
  BOOKED_TITLE: 'نوبت تازه برای شما ثبت شد',
  /** Default customer reminder; {{name}}, {{title}}, {{date}}, {{time}}. */
  PORTAL_SESSION_TITLE: 'نوبت نزدیک',
  REMINDER_SMS:
    '{{name}} عزیز، یادآوری نوبت «{{title}}» در تاریخ {{date}} ساعت {{time}}.',
} as const;
