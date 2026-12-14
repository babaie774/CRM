import { IndustryKey } from '@modules/base/setup/domain/interface';

export interface SetupTemplateSample {
  name: string;
  body: string;
}

/** SMS templates each ready-made setup adds; {{name}} is the contact's name. */
export const TEMPLATE_SAMPLES: Record<IndustryKey, SetupTemplateSample[]> = {
  [IndustryKey.CLINIC]: [
    {
      name: 'یادآوری نوبت کلینیک',
      body: '{{name}} عزیز، نوبت شما در کلینیک {{date}} ساعت {{time}} است. لطفاً ۱۰ دقیقه زودتر تشریف بیاورید.',
    },
    {
      name: 'پیگیری بعد از خدمت',
      body: '{{name}} عزیز، امیدواریم از خدمت امروز راضی باشید. اگر سؤالی دارید با ما تماس بگیرید.',
    },
    {
      name: 'یادآوری جلسه بعدی',
      body: '{{name}} عزیز، زمان جلسه بعدی درمان شما نزدیک است. برای رزرو نوبت با ما تماس بگیرید.',
    },
  ],
  [IndustryKey.SCHOOL]: [
    {
      name: 'یادآوری کلاس',
      body: '{{name}} عزیز، کلاس {{title}} {{date}} ساعت {{time}} برگزار می‌شود.',
    },
    {
      name: 'گزارش پیشرفت برای ولی',
      body: 'ولی گرامی، گزارش پیشرفت {{name}} در پنل آموزشگاه آماده است.',
    },
    {
      name: 'خوش‌آمد ثبت‌نام',
      body: '{{name}} عزیز، ثبت‌نام شما انجام شد. به آموزشگاه خوش آمدید.',
    },
  ],
  [IndustryKey.CALL_CENTER]: [
    {
      name: 'پیگیری بعد از تماس',
      body: '{{name}} عزیز، از گفت‌وگوی امروز سپاسگزاریم. همکاران ما به‌زودی دوباره با شما تماس می‌گیرند.',
    },
    {
      name: 'تماس بی‌پاسخ',
      body: '{{name}} عزیز، برای ارائه پیشنهاد ویژه با شما تماس گرفتیم. هر زمان مایل بودید با ما تماس بگیرید.',
    },
  ],
};
