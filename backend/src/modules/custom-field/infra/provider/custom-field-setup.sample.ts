import { IndustryKey } from '@modules/base/setup/domain/interface';

import { CustomFieldType } from '../../domain/enum';

export interface SetupFieldSample {
  key: string;
  label: string;
  type: CustomFieldType;
  options?: string[];
  section: string;
  helpText?: string;
}

/** Contact fields each ready-made setup adds (11.10, 11.13, 23.01, 23.05). */
export const CONTACT_FIELD_SAMPLES: Record<IndustryKey, SetupFieldSample[]> = {
  [IndustryKey.CLINIC]: [
    {
      key: 'skin_type',
      label: 'نوع پوست',
      type: CustomFieldType.SELECT,
      options: ['خشک', 'چرب', 'مختلط', 'حساس'],
      section: 'پرونده زیبایی',
    },
    {
      key: 'medical_notes',
      label: 'حساسیت یا بیماری زمینه‌ای',
      type: CustomFieldType.LONG_TEXT,
      section: 'پرونده زیبایی',
      helpText: 'پیش از هر خدمت با مراجع چک شود.',
    },
    {
      key: 'interested_service',
      label: 'خدمت مورد علاقه',
      type: CustomFieldType.MULTI_SELECT,
      options: ['لیزر', 'بوتاکس', 'فیلر', 'پاکسازی پوست', 'مزوتراپی'],
      section: 'پرونده زیبایی',
    },
    {
      key: 'last_visit',
      label: 'تاریخ آخرین مراجعه',
      type: CustomFieldType.DATE,
      section: 'پرونده زیبایی',
    },
  ],
  [IndustryKey.SCHOOL]: [
    {
      key: 'grade',
      label: 'پایه تحصیلی',
      type: CustomFieldType.SELECT,
      options: [
        'هفتم',
        'هشتم',
        'نهم',
        'دهم',
        'یازدهم',
        'دوازدهم',
        'فارغ‌التحصیل',
      ],
      section: 'اطلاعات تحصیلی',
    },
    {
      key: 'major',
      label: 'رشته',
      type: CustomFieldType.SELECT,
      options: ['ریاضی', 'تجربی', 'انسانی', 'هنر', 'زبان'],
      section: 'اطلاعات تحصیلی',
    },
    {
      key: 'guardian_name',
      label: 'نام ولی',
      type: CustomFieldType.TEXT,
      section: 'اطلاعات تحصیلی',
    },
    {
      key: 'guardian_phone',
      label: 'شماره ولی',
      type: CustomFieldType.TEXT,
      section: 'اطلاعات تحصیلی',
    },
    {
      key: 'study_goal',
      label: 'هدف تحصیلی',
      type: CustomFieldType.TEXT,
      section: 'اطلاعات تحصیلی',
    },
  ],
  [IndustryKey.CALL_CENTER]: [
    {
      key: 'campaign_name',
      label: 'کمپین',
      type: CustomFieldType.TEXT,
      section: 'تماس',
    },
    {
      key: 'last_call_result',
      label: 'نتیجه آخرین تماس',
      type: CustomFieldType.SELECT,
      options: ['پاسخ نداد', 'علاقه‌مند', 'تماس بعد', 'عدم تمایل', 'فروش'],
      section: 'تماس',
    },
    {
      key: 'best_call_time',
      label: 'بهترین زمان تماس',
      type: CustomFieldType.SELECT,
      options: ['صبح', 'ظهر', 'عصر', 'شب'],
      section: 'تماس',
    },
  ],
};
