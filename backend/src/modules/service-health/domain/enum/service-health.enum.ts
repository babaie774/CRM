/** The outside services a business depends on (16.10). */
export enum MonitoredService {
  SMS = 'sms',
  TELEPHONY = 'telephony',
  MESSENGER = 'messenger',
  WEBHOOK = 'webhook',
  ACCOUNTING = 'accounting',
}

export enum ServiceState {
  OK = 'ok',
  WARNING = 'warning',
  FAILING = 'failing',
  /** The business has not set this service up. */
  NOT_SET = 'not_set',
}
