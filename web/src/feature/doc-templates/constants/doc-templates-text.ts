import { localized } from '@/shared/i18n/localized';
import type { DocTemplateKind } from '../hooks/types';

export const DOC_TEMPLATE_PATHS = {
  settings: '/settings/document-templates',
  print: (templateId: string, recordId: string) =>
    `/print/doc/${templateId}/${recordId}`,
};

const KILOBYTE = 1024;
const LOGO_MAX_KILOBYTES = 220;
/** Base64 grows a file by a third; the server takes 300 KB of text. */
export const LOGO_MAX_BYTES = LOGO_MAX_KILOBYTES * KILOBYTE;

export const DOC_KINDS: DocTemplateKind[] = ['invoice', 'contract', 'contact'];

export const DOC_KIND_LABELS: Record<DocTemplateKind, string> = localized({
  invoice: 'فاکتور و پیش‌فاکتور',
  contract: 'قرارداد',
  contact: 'نامه به مشتری',
});

export const DOC_TEMPLATE_TEXT = localized({
  TITLE: 'قالب‌های سند',
  HINT: 'برای فاکتور، قرارداد یا نامه به مشتری قالب بسازید. فیلدها مثل {{contact.name}} موقع چاپ با اطلاعات همان رکورد پر می‌شوند. خطی که فقط {{items}} دارد، جدول ردیف‌ها را چاپ می‌کند.',
  NEW: 'قالب تازه',
  EDIT: 'ویرایش',
  REMOVE: 'حذف',
  REMOVE_CONFIRM: 'این قالب حذف شود؟',
  NAME: 'نام قالب',
  KIND: 'نوع سند',
  BODY: 'متن قالب',
  BODY_HINT: 'روی هر فیلد بزنید تا در جای مکان‌نما اضافه شود.',
  FIELDS: 'فیلدها',
  DEFAULT: 'قالب پیش‌فرض این نوع',
  DEFAULT_BADGE: 'پیش‌فرض',
  LOGO: 'لوگو',
  LOGO_HINT: 'PNG، JPG، WEBP یا SVG، حداکثر ۲۲۰ کیلوبایت.',
  LOGO_TOO_BIG: 'حجم لوگو بیشتر از ۲۲۰ کیلوبایت است.',
  LOGO_ALT: 'لوگوی کسب‌وکار',
  REMOVE_LOGO: 'حذف لوگو',
  SAVE: 'ذخیره',
  CANCEL: 'انصراف',
  EMPTY: 'هنوز قالبی نساخته‌اید.',
  LOAD_ERROR: 'بارگیری انجام نشد. دوباره امتحان کنید.',
  ONLY_MANAGERS: 'فقط مدیرها قالب می‌سازند یا ویرایش می‌کنند.',
  /* print */
  PRINT_PANEL: 'چاپ با قالب',
  PRINT_NONE: 'قالبی برای این نوع سند نیست.',
  PRINT_SETTINGS: 'ساخت قالب',
  PRINT_NOW: 'چاپ',
  BACK: 'بازگشت',
  RENDER_ERROR:
    'این سند آماده نشد. شاید رکورد حذف شده یا به شما سپرده نشده باشد.',
  ROW: 'ردیف',
} as const);
