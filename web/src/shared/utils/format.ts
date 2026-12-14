const RIALS_PER_TOMAN = 10;
const MILLION = 1_000_000;

const numberFormat = new Intl.NumberFormat('fa-IR');
const dateFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
const dateTimeFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatNumber = (value: number): string =>
  numberFormat.format(value);

/** The backend keeps rials; the panel shows and takes tomans. */
export const rialsToTomans = (rials: number): number =>
  Math.round(rials / RIALS_PER_TOMAN);

export const tomansToRials = (tomans: number): number =>
  Math.round(tomans * RIALS_PER_TOMAN);

export const formatTomans = (rials: number): string =>
  `${formatNumber(rialsToTomans(rials))} تومان`;

/** Short form for cards: «۸ میلیون تومان». */
export const formatTomansShort = (rials: number): string => {
  const tomans = rialsToTomans(rials);
  if (tomans < MILLION) return formatTomans(rials);
  const millions = Math.round((tomans / MILLION) * 10) / 10;
  return `${formatNumber(millions)} میلیون تومان`;
};

export const formatDate = (value: string | null): string =>
  value ? dateFormat.format(new Date(value)) : '—';

export const formatDateTime = (value: string | null): string =>
  value ? dateTimeFormat.format(new Date(value)) : '—';

/** YYYY-MM-DD of today in the browser's time zone, for date inputs. */
export const todayInputDate = (): string => daysAgoInputDate(0);

const MS_IN_DAY = 86_400_000;

/** YYYY-MM-DD of a day this many days before today, browser time zone. */
export const daysAgoInputDate = (days: number): string => {
  const now = new Date(Date.now() - days * MS_IN_DAY);
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
};

const weekdayFormat = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** «شنبه ۲۲ آذر», for day headings. */
export const formatWeekday = (value: Date): string =>
  weekdayFormat.format(value);

/** «۱۰:۳۰», 24-hour. */
export const formatTime = (value: string): string =>
  timeFormat.format(new Date(value));
