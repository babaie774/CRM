import { MonitoredService } from '../enum';

/** Calls to one service in a window. */
export interface ServiceCounts {
  service: MonitoredService;
  isConfigured: boolean;
  total: number;
  failed: number;
  lastError: string | null;
  lastFailedAt: Date | null;
  lastOkAt: Date | null;
}

/** A business whose service failed in the alert window. */
export interface FailingService {
  tenantId: string;
  service: MonitoredService;
  failed: number;
  lastError: string | null;
}

export interface ServiceHealthRepositoryPort {
  counts(tenantId: string, since: Date): Promise<ServiceCounts[]>;
  /** Every business at once, for the worker's alert job. */
  failing(since: Date, minCount: number): Promise<FailingService[]>;
}

export const SERVICE_HEALTH_REPOSITORY_TOKEN = Symbol(
  'SERVICE_HEALTH_REPOSITORY_TOKEN'
);
export const SERVICE_HEALTH_STORE_PORT = Symbol('SERVICE_HEALTH_STORE_PORT');
