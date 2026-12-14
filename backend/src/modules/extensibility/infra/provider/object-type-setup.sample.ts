import { ObjectFieldType } from '../../domain/enum';

/** The course record type of the school setup (23.05). */
export const COURSE_TYPE_SAMPLE = {
  key: 'course',
  name: 'دوره آموزشی',
  fields: [
    {
      key: 'teacher',
      label: 'مدرس',
      type: ObjectFieldType.TEXT,
      options: [],
      isRequired: true,
      isPortalVisible: true,
    },
    {
      key: 'level',
      label: 'سطح',
      type: ObjectFieldType.SELECT,
      options: ['مقدماتی', 'متوسط', 'پیشرفته'],
      isRequired: false,
      isPortalVisible: true,
    },
    {
      key: 'sessions',
      label: 'تعداد جلسات',
      type: ObjectFieldType.NUMBER,
      options: [],
      isRequired: false,
      isPortalVisible: true,
    },
    {
      key: 'tuition',
      label: 'شهریه (تومان)',
      type: ObjectFieldType.NUMBER,
      options: [],
      isRequired: false,
      isPortalVisible: false,
    },
    {
      key: 'starts_on',
      label: 'تاریخ شروع',
      type: ObjectFieldType.DATE,
      options: [],
      isRequired: false,
      isPortalVisible: true,
    },
  ],
  states: [
    { key: 'enrolling', label: 'در حال ثبت‌نام', next: ['running'] },
    { key: 'running', label: 'در حال برگزاری', next: ['finished'] },
    { key: 'finished', label: 'پایان‌یافته', next: [] },
  ],
  initialState: 'enrolling',
};
