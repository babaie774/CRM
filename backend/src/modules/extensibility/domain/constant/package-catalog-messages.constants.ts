import { RoleType } from '@modules/base/auth/domain/enum';

import { ObjectField, ObjectState, PortalBlock } from '../entity';
import { ObjectFieldType, PortalBlockType } from '../enum';

export interface PackageObjectSeed {
  key: string;
  name: string;
  fields: ObjectField[];
  states: ObjectState[];
  initialState: string;
  /** Fields a staff member sees in the short layout (24.03). */
  summaryFields: string[];
}

export interface PackageFlowSeed {
  key: string;
  name: string;
  steps: { label: string; role: RoleType }[];
}

export interface PackagePageSeed {
  key: string;
  title: string;
  blocks: PortalBlock[];
}

/**
 * What an add-on package brings when a business installs it (24.04) and
 * what it needs to work (24.09). Bump version when the content changes.
 */
export interface PackageManifest {
  key: string;
  name: string;
  version: string;
  /** Range of CORE_API_VERSION this package works with. */
  coreRange: string;
  dependsOn: { key: string; range: string }[];
  objects: PackageObjectSeed[];
  flows: PackageFlowSeed[];
  pages: PackagePageSeed[];
}

const field = (
  key: string,
  label: string,
  type: ObjectFieldType,
  extra: Partial<ObjectField> = {}
): ObjectField => ({
  key,
  label,
  type,
  options: [],
  isRequired: false,
  isPortalVisible: true,
  ...extra,
});

/** The two steps of the marketing discount chain (24.07). */
const SUPERVISOR = RoleType.MANAGER;
const FINANCE_MANAGER = RoleType.OWNER;

const block = (
  type: PortalBlockType,
  title: string,
  extra: Partial<PortalBlock> = {}
): PortalBlock => ({ type, title, text: null, typeKey: null, ...extra });

export const PACKAGE_CATALOG: PackageManifest[] = [
  {
    key: 'marketing',
    name: 'افزونه بازاریابی',
    version: '1.2.0',
    coreRange: '>=1.4 <2',
    dependsOn: [],
    objects: [],
    flows: [
      {
        key: 'discount_approval',
        name: 'تأیید تخفیف ویژه',
        steps: [
          { label: 'سرپرست فروش', role: SUPERVISOR },
          { label: 'مدیر مالی', role: FINANCE_MANAGER },
        ],
      },
    ],
    pages: [],
  },
  {
    key: 'education',
    name: 'افزونه آموزش و مشاوره',
    version: '1.1.0',
    coreRange: '>=1.5 <2',
    dependsOn: [],
    objects: [
      {
        key: 'class_group',
        name: 'کلاس',
        fields: [
          field('grade', 'پایه', ObjectFieldType.SELECT, {
            options: ['دهم', 'یازدهم', 'دوازدهم'],
            isRequired: true,
          }),
          field('teacher', 'مدرس', ObjectFieldType.TEXT),
          field('starts_on', 'تاریخ شروع', ObjectFieldType.DATE),
          field('capacity', 'ظرفیت', ObjectFieldType.NUMBER, {
            isPortalVisible: false,
          }),
        ],
        states: [
          { key: 'planned', label: 'برنامه‌ریزی', next: ['running'] },
          { key: 'running', label: 'در حال برگزاری', next: ['finished'] },
          { key: 'finished', label: 'پایان یافته', next: [] },
        ],
        initialState: 'planned',
        summaryFields: ['grade', 'starts_on'],
      },
    ],
    flows: [],
    pages: [
      {
        key: 'my_classes',
        title: 'کلاس‌های من',
        blocks: [
          block(PortalBlockType.TEXT, 'راهنما', {
            text: 'کلاس‌هایی که در آن‌ها ثبت‌نام کرده‌اید در این صفحه دیده می‌شوند.',
          }),
          block(PortalBlockType.RECORDS, 'کلاس‌ها', { typeKey: 'class_group' }),
          block(PortalBlockType.FILES, 'فایل‌ها'),
        ],
      },
    ],
  },
  {
    key: 'clinic',
    name: 'افزونه مطب و کلینیک',
    version: '1.1.0',
    coreRange: '>=1.5 <2',
    dependsOn: [],
    objects: [
      {
        key: 'device',
        name: 'دستگاه',
        fields: [
          field('serial', 'شماره سریال', ObjectFieldType.TEXT, {
            isRequired: true,
            isPortalVisible: false,
          }),
          field('room', 'اتاق', ObjectFieldType.TEXT, {
            isPortalVisible: false,
          }),
          field('service_due', 'سرویس بعدی', ObjectFieldType.DATE, {
            isPortalVisible: false,
          }),
        ],
        states: [
          { key: 'active', label: 'فعال', next: ['repair', 'retired'] },
          { key: 'repair', label: 'در تعمیر', next: ['active', 'retired'] },
          { key: 'retired', label: 'از رده خارج', next: [] },
        ],
        initialState: 'active',
        summaryFields: ['serial', 'room'],
      },
      {
        key: 'intake_form',
        name: 'فرم پذیرش',
        fields: [
          field('reason', 'علت مراجعه', ObjectFieldType.TEXT, {
            isRequired: true,
          }),
          field('allergies', 'حساسیت دارویی', ObjectFieldType.TEXT),
          field('is_first_visit', 'مراجعه اول', ObjectFieldType.BOOLEAN),
        ],
        states: [
          { key: 'sent', label: 'ارسال شده', next: ['reviewed'] },
          { key: 'reviewed', label: 'بررسی شد', next: [] },
        ],
        initialState: 'sent',
        summaryFields: ['reason'],
      },
    ],
    flows: [],
    pages: [
      {
        key: 'before_visit',
        title: 'پیش از ویزیت',
        blocks: [
          block(PortalBlockType.TEXT, 'راهنما', {
            text: 'لطفاً پیش از نوبت، فرم پذیرش را پر کنید.',
          }),
          block(PortalBlockType.REQUEST_FORM, 'فرم پذیرش', {
            typeKey: 'intake_form',
          }),
          block(PortalBlockType.RECORDS, 'فرم‌های فرستاده‌شده', {
            typeKey: 'intake_form',
          }),
        ],
      },
    ],
  },
];
