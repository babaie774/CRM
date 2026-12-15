import { IndustryKey } from '@modules/base/setup/domain/interface';

/** Tag on every sample contact, so it is easy to tell apart. */
export const SAMPLE_TAG = 'نمونه';

export interface SetupContactSample {
  name: string;
  /** 0999 numbers are never given to real subscribers. */
  phone: string;
  city: string;
  source: string;
}

export const CONTACT_SAMPLES: Record<IndustryKey, SetupContactSample[]> = {
  [IndustryKey.CLINIC]: [
    {
      name: 'مریم احمدی (نمونه)',
      phone: '09990000101',
      city: 'تهران',
      source: 'اینستاگرام',
    },
    {
      name: 'سارا رضایی (نمونه)',
      phone: '09990000102',
      city: 'تهران',
      source: 'معرفی دوستان',
    },
    {
      name: 'نگار محمدی (نمونه)',
      phone: '09990000103',
      city: 'کرج',
      source: 'گوگل',
    },
    {
      name: 'لیلا کریمی (نمونه)',
      phone: '09990000104',
      city: 'تهران',
      source: 'تماس مستقیم',
    },
    {
      name: 'الهام موسوی (نمونه)',
      phone: '09990000105',
      city: 'شیراز',
      source: 'اینستاگرام',
    },
  ],
  [IndustryKey.SCHOOL]: [
    {
      name: 'علی حسینی (نمونه)',
      phone: '09990000201',
      city: 'تهران',
      source: 'معرفی دوستان',
    },
    {
      name: 'زهرا نوری (نمونه)',
      phone: '09990000202',
      city: 'اصفهان',
      source: 'اینستاگرام',
    },
    {
      name: 'محمد جعفری (نمونه)',
      phone: '09990000203',
      city: 'تهران',
      source: 'تبلیغات',
    },
    {
      name: 'فاطمه صادقی (نمونه)',
      phone: '09990000204',
      city: 'مشهد',
      source: 'سایت',
    },
    {
      name: 'امیر قاسمی (نمونه)',
      phone: '09990000205',
      city: 'تهران',
      source: 'تماس مستقیم',
    },
  ],
  [IndustryKey.CALL_CENTER]: [
    {
      name: 'رضا کاظمی (نمونه)',
      phone: '09990000301',
      city: 'تهران',
      source: 'لیست تماس',
    },
    {
      name: 'حسین مرادی (نمونه)',
      phone: '09990000302',
      city: 'تبریز',
      source: 'لیست تماس',
    },
    {
      name: 'نرگس عباسی (نمونه)',
      phone: '09990000303',
      city: 'تهران',
      source: 'تبلیغات',
    },
    {
      name: 'مهدی رحیمی (نمونه)',
      phone: '09990000304',
      city: 'اهواز',
      source: 'سایت',
    },
    {
      name: 'پریسا یوسفی (نمونه)',
      phone: '09990000305',
      city: 'قم',
      source: 'لیست تماس',
    },
  ],
};
