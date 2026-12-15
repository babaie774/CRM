import { MonitoredService } from '../enum';

export const SERVICE_HEALTH_MESSAGES = {
  HEALTH_LOADED: 'وضعیت سرویس‌ها دریافت شد',
  ALERT_TITLE: 'خطا در سرویس {service}',
  ALERT_BODY: '{count} خطا در یک ساعت گذشته. آخرین خطا: {error}',
  UNKNOWN_ERROR: 'بدون شرح',
} as const;

/** Names used in the alert sent to the business's managers. */
export const SERVICE_NAMES: Record<MonitoredService, string> = {
  [MonitoredService.SMS]: 'پیامک',
  [MonitoredService.TELEPHONY]: 'تلفن',
  [MonitoredService.MESSENGER]: 'پیام‌رسان‌ها',
  [MonitoredService.WEBHOOK]: 'وب‌هوک',
  [MonitoredService.ACCOUNTING]: 'حسابداری',
};
