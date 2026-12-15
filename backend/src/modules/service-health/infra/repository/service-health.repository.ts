import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { MonitoredService } from '../../domain/enum';
import {
  FailingService,
  ServiceCounts,
  ServiceHealthRepositoryPort,
} from '../../domain/interface';

interface CountsRow {
  is_configured: boolean;
  total: string | number | null;
  failed: string | number | null;
  last_error: string | null;
  last_failed_at: Date | null;
  last_ok_at: Date | null;
}

interface FailingRow {
  tenant_id: string;
  service: MonitoredService;
  failed: string | number;
  last_error: string | null;
}

/** $1 tenant, $2 since. Every query names its tenant_id. */
const COUNTS_SQL: Record<MonitoredService, string> = {
  [MonitoredService.SMS]: `
    SELECT true AS is_configured,
      count(*) AS total,
      count(*) FILTER (WHERE m.status = 'failed') AS failed,
      max(m.created_at) FILTER (WHERE m.status = 'failed') AS last_failed_at,
      max(m.created_at) FILTER (WHERE m.status = 'sent') AS last_ok_at,
      (SELECT e.error FROM message_log e
        WHERE e.tenant_id = $1 AND e.channel = 'sms' AND e.status = 'failed'
          AND e.created_at >= $2
        ORDER BY e.created_at DESC LIMIT 1) AS last_error
    FROM message_log m
    WHERE m.tenant_id = $1 AND m.channel = 'sms' AND m.deleted_at IS NULL
      AND m.status IN ('sent', 'failed') AND m.created_at >= $2`,
  [MonitoredService.TELEPHONY]: `
    SELECT EXISTS (SELECT 1 FROM call_center_settings s
        WHERE s.tenant_id = $1 AND s.dialer_url IS NOT NULL
          AND s.deleted_at IS NULL) AS is_configured,
      count(*) AS total,
      count(*) FILTER (WHERE c.status = 'failed') AS failed,
      max(c.started_at) FILTER (WHERE c.status = 'failed') AS last_failed_at,
      max(c.started_at) FILTER (WHERE c.status <> 'failed') AS last_ok_at,
      NULL AS last_error
    FROM call_record c
    WHERE c.tenant_id = $1 AND c.deleted_at IS NULL AND c.started_at >= $2`,
  [MonitoredService.MESSENGER]: `
    SELECT EXISTS (SELECT 1 FROM inbox_channel ch
        WHERE ch.tenant_id = $1 AND ch.kind <> 'website' AND ch.is_active
          AND ch.deleted_at IS NULL) AS is_configured,
      count(*) AS total,
      count(*) FILTER (WHERE m.status = 'failed') AS failed,
      max(m.created_at) FILTER (WHERE m.status = 'failed') AS last_failed_at,
      max(m.created_at) FILTER (WHERE m.status = 'sent') AS last_ok_at,
      (SELECT e.error FROM conversation_message e
        WHERE e.tenant_id = $1 AND e.status = 'failed' AND e.created_at >= $2
        ORDER BY e.created_at DESC LIMIT 1) AS last_error
    FROM conversation_message m
    WHERE m.tenant_id = $1 AND m.direction IN ('out', 'bot')
      AND m.status IN ('sent', 'failed') AND m.created_at >= $2`,
  [MonitoredService.WEBHOOK]: `
    SELECT EXISTS (SELECT 1 FROM webhook_endpoint w
        WHERE w.tenant_id = $1 AND w.is_active AND w.deleted_at IS NULL)
        AS is_configured,
      count(*) AS total,
      count(*) FILTER (WHERE d.status = 'failed') AS failed,
      max(d.updated_at) FILTER (WHERE d.status = 'failed') AS last_failed_at,
      max(d.updated_at) FILTER (WHERE d.status = 'succeeded') AS last_ok_at,
      (SELECT e.last_error FROM webhook_delivery e
        WHERE e.tenant_id = $1 AND e.status = 'failed' AND e.updated_at >= $2
        ORDER BY e.updated_at DESC LIMIT 1) AS last_error
    FROM webhook_delivery d
    WHERE d.tenant_id = $1 AND d.status IN ('succeeded', 'failed')
      AND d.updated_at >= $2`,
  [MonitoredService.ACCOUNTING]: `
    SELECT EXISTS (SELECT 1 FROM accounting_connection a
        WHERE a.tenant_id = $1 AND a.is_active AND a.deleted_at IS NULL)
        AS is_configured,
      count(*) AS total,
      count(*) FILTER (WHERE s.status = 'failed') AS failed,
      max(s.updated_at) FILTER (WHERE s.status = 'failed') AS last_failed_at,
      max(s.updated_at) FILTER (WHERE s.status IN ('sent', 'exported'))
        AS last_ok_at,
      (SELECT e.error FROM accounting_sync_item e
        WHERE e.tenant_id = $1 AND e.status = 'failed' AND e.updated_at >= $2
        ORDER BY e.updated_at DESC LIMIT 1) AS last_error
    FROM accounting_sync_item s
    WHERE s.tenant_id = $1 AND s.status IN ('sent', 'exported', 'failed')
      AND s.updated_at >= $2`,
};

/** $1 since, $2 the least failures. Every business, grouped by tenant_id. */
const FAILING_SQL = `
  SELECT f.tenant_id, f.service, f.failed, f.last_error FROM (
    SELECT tenant_id, 'sms' AS service, count(*) AS failed,
      (array_agg(error ORDER BY created_at DESC))[1] AS last_error
    FROM message_log
    WHERE channel = 'sms' AND status = 'failed' AND created_at >= $1
    GROUP BY tenant_id
    UNION ALL
    SELECT tenant_id, 'telephony', count(*), NULL
    FROM call_record
    WHERE status = 'failed' AND started_at >= $1
    GROUP BY tenant_id
    UNION ALL
    SELECT tenant_id, 'messenger', count(*),
      (array_agg(error ORDER BY created_at DESC))[1]
    FROM conversation_message
    WHERE status = 'failed' AND created_at >= $1
    GROUP BY tenant_id
    UNION ALL
    SELECT tenant_id, 'webhook', count(*),
      (array_agg(last_error ORDER BY updated_at DESC))[1]
    FROM webhook_delivery
    WHERE status = 'failed' AND updated_at >= $1
    GROUP BY tenant_id
    UNION ALL
    SELECT tenant_id, 'accounting', count(*),
      (array_agg(error ORDER BY updated_at DESC))[1]
    FROM accounting_sync_item
    WHERE status = 'failed' AND updated_at >= $1
    GROUP BY tenant_id
  ) f
  WHERE f.failed >= $2`;

const toNumber = (value: string | number | null): number => Number(value ?? 0);

/** Read-only counts over other modules' tables (16.10). */
@Injectable()
export class ServiceHealthRepository implements ServiceHealthRepositoryPort {
  constructor(@InjectDataSource() private readonly data: DataSource) {}

  async counts(tenantId: string, since: Date): Promise<ServiceCounts[]> {
    const services = Object.values(MonitoredService);
    const rows = await Promise.all(
      services.map(async service => {
        const [row] = await this.data.query<CountsRow[]>(COUNTS_SQL[service], [
          tenantId,
          since,
        ]);
        return { service, row };
      })
    );
    return rows.map(({ service, row }) => ({
      service,
      isConfigured: row.is_configured,
      total: toNumber(row.total),
      failed: toNumber(row.failed),
      lastError: row.last_error,
      lastFailedAt: row.last_failed_at,
      lastOkAt: row.last_ok_at,
    }));
  }

  async failing(since: Date, minCount: number): Promise<FailingService[]> {
    const rows = await this.data.query<FailingRow[]>(FAILING_SQL, [
      since,
      minCount,
    ]);
    return rows.map(row => ({
      tenantId: row.tenant_id,
      service: row.service,
      failed: toNumber(row.failed),
      lastError: row.last_error,
    }));
  }
}
