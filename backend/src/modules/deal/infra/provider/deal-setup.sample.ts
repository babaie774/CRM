import { IndustryKey } from '@modules/base/setup/domain/interface';

export interface SetupPipelineSample {
  name: string;
  /** Stage names with their win chance (0–100). */
  stages: { name: string; probability: number }[];
  /** Sample deals: title, value in tomans, stage index. */
  deals: { title: string; value: number; stage: number }[];
}

/** The sales path of each ready-made setup (11.13). */
export const PIPELINE_SAMPLES: Record<IndustryKey, SetupPipelineSample> = {
  [IndustryKey.CLINIC]: {
    name: 'مسیر مراجعین کلینیک',
    stages: [
      { name: 'مشاوره اولیه', probability: 10 },
      { name: 'نوبت رزرو شد', probability: 40 },
      { name: 'مراجعه انجام شد', probability: 70 },
      { name: 'خدمت انجام شد', probability: 90 },
      { name: 'پیگیری بعد از خدمت', probability: 95 },
    ],
    deals: [
      { title: 'لیزر موهای زائد (نمونه)', value: 4_500_000, stage: 1 },
      { title: 'بوتاکس پیشانی (نمونه)', value: 6_000_000, stage: 0 },
      { title: 'پاکسازی پوست (نمونه)', value: 1_200_000, stage: 2 },
    ],
  },
  [IndustryKey.SCHOOL]: {
    name: 'مسیر ثبت‌نام آموزشگاه',
    stages: [
      { name: 'درخواست اطلاعات', probability: 10 },
      { name: 'جلسه مشاوره', probability: 30 },
      { name: 'آزمون تعیین سطح', probability: 50 },
      { name: 'ثبت‌نام', probability: 80 },
      { name: 'پرداخت شهریه', probability: 95 },
    ],
    deals: [
      { title: 'دوره جمع‌بندی کنکور (نمونه)', value: 18_000_000, stage: 1 },
      { title: 'کلاس زبان ترم یک (نمونه)', value: 3_500_000, stage: 3 },
      { title: 'مشاوره تحصیلی سالانه (نمونه)', value: 9_000_000, stage: 0 },
    ],
  },
  [IndustryKey.CALL_CENTER]: {
    name: 'مسیر فروش تلفنی',
    stages: [
      { name: 'لید جدید', probability: 5 },
      { name: 'تماس اول', probability: 20 },
      { name: 'علاقه‌مند', probability: 45 },
      { name: 'پیشنهاد قیمت', probability: 70 },
      { name: 'فروش', probability: 95 },
    ],
    deals: [
      { title: 'اشتراک سالانه (نمونه)', value: 2_400_000, stage: 2 },
      { title: 'بسته ویژه (نمونه)', value: 5_000_000, stage: 3 },
      { title: 'تمدید اشتراک (نمونه)', value: 1_800_000, stage: 1 },
    ],
  },
};
