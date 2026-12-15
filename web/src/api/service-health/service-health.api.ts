import { apiGet } from '../http/request';
import { useTenantQuery } from '../shared/tenant-query';

export type MonitoredService =
  'sms' | 'telephony' | 'messenger' | 'webhook' | 'accounting';
export type ServiceState = 'ok' | 'warning' | 'failing' | 'not_set';

export interface MonitoredServiceStatus {
  service: MonitoredService;
  state: ServiceState;
  total: number;
  failed: number;
  lastError: string | null;
  lastFailedAt: string | null;
  lastOkAt: string | null;
}

export interface ServiceHealthReport {
  checkedAt: string;
  windowHours: number;
  services: MonitoredServiceStatus[];
}

const STATUS_REFRESH_MS = 60_000;

/** SMS, phone system, messengers, webhooks and accounting, last day (16.10). */
export const useServiceStatusQuery = () =>
  useTenantQuery(
    ['service-health'],
    () => apiGet<ServiceHealthReport>('/service-health'),
    { refetchInterval: STATUS_REFRESH_MS }
  );
