import { FormFieldType } from '../../domain/enum';

export interface SetupServiceSample {
  name: string;
  department: string;
  durationMinutes: number;
  price: number;
  depositAmount: number;
  followUpDays: number | null;
  consentText: string | null;
  formFields: {
    key: string;
    label: string;
    type: FormFieldType;
    options?: string[];
  }[];
}

const AREA = {
  key: 'area',
  label: 'ناحیه درمان',
  type: FormFieldType.TEXT,
};

/** Services of the beauty clinic setup (23.01): type, booking, consent, follow-up. */
export const CLINIC_SERVICE_SAMPLES: SetupServiceSample[] = [
  {
    name: 'پاکسازی پوست',
    department: 'پوست',
    durationMinutes: 60,
    price: 1_200_000,
    depositAmount: 0,
    followUpDays: 30,
    consentText: null,
    formFields: [
      {
        key: 'skin',
        label: 'وضعیت پوست',
        type: FormFieldType.CHOICE,
        options: ['خشک', 'چرب', 'مختلط', 'حساس'],
      },
    ],
  },
  {
    name: 'لیزر موهای زائد',
    department: 'لیزر',
    durationMinutes: 30,
    price: 1_500_000,
    depositAmount: 300_000,
    followUpDays: 45,
    consentText:
      'از خطرات احتمالی لیزر (قرمزی، سوزش و تغییر رنگ موقت پوست) آگاه شدم و با انجام آن موافقم.',
    formFields: [
      AREA,
      { key: 'shots', label: 'تعداد شات', type: FormFieldType.NUMBER },
    ],
  },
  {
    name: 'بوتاکس',
    department: 'تزریقات',
    durationMinutes: 30,
    price: 6_000_000,
    depositAmount: 1_000_000,
    followUpDays: 14,
    consentText:
      'از عوارض احتمالی تزریق (کبودی، افتادگی موقت و حساسیت) آگاه شدم و با انجام آن موافقم.',
    formFields: [
      AREA,
      { key: 'units', label: 'واحد تزریق‌شده', type: FormFieldType.NUMBER },
    ],
  },
  {
    name: 'فیلر',
    department: 'تزریقات',
    durationMinutes: 45,
    price: 8_000_000,
    depositAmount: 1_500_000,
    followUpDays: 14,
    consentText:
      'از عوارض احتمالی تزریق فیلر (تورم، کبودی و عدم تقارن موقت) آگاه شدم و با انجام آن موافقم.',
    formFields: [
      AREA,
      { key: 'cc', label: 'حجم (سی‌سی)', type: FormFieldType.NUMBER },
    ],
  },
];
