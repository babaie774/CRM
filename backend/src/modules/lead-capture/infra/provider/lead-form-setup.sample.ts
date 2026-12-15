import { IndustryKey } from '@modules/base/setup/domain/interface';

export interface SetupFormSample {
  name: string;
  title: string;
  description: string;
  source: string;
  successMessage: string;
}

/** The website form of each ready-made setup (11.10). */
export const FORM_SAMPLES: Record<IndustryKey, SetupFormSample> = {
  [IndustryKey.CLINIC]: {
    name: 'فرم درخواست مشاوره کلینیک',
    title: 'درخواست مشاوره رایگان',
    description:
      'شماره خود را بگذارید؛ همکاران ما برای تعیین نوبت مشاوره تماس می‌گیرند.',
    source: 'website',
    successMessage: 'درخواست شما ثبت شد. به‌زودی با شما تماس می‌گیریم.',
  },
  [IndustryKey.SCHOOL]: {
    name: 'فرم پیش‌ثبت‌نام آموزشگاه',
    title: 'پیش‌ثبت‌نام و مشاوره',
    description:
      'برای آگاهی از دوره‌ها و زمان کلاس‌ها اطلاعات خود را وارد کنید.',
    source: 'website',
    successMessage: 'پیش‌ثبت‌نام انجام شد. مشاوران ما با شما تماس می‌گیرند.',
  },
  [IndustryKey.CALL_CENTER]: {
    name: 'فرم درخواست تماس',
    title: 'درخواست تماس',
    description: 'شماره خود را بگذارید تا کارشناسان ما با شما تماس بگیرند.',
    source: 'website',
    successMessage: 'درخواست شما ثبت شد.',
  },
};
