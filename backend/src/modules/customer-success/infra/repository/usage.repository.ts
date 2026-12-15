import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  SectionUse,
  TenantActivity,
  UsageHit,
  UsageRepositoryPort,
  WeekUse,
} from '../../domain/interface';

interface CountRow {
  count: string;
}

const COLUMNS_PER_HIT = 5;

const toNumber = (value: string | number | null | undefined): number =>
  Number(value ?? 0);

const placeholders = (index: number): string => {
  const at = index * COLUMNS_PER_HIT;
  const slots = Array.from(
    { length: COLUMNS_PER_HIT },
    (_, offset) => `$${String(at + offset + 1)}`
  );
  slots[1] = `${slots[1] ?? ''}::date`;
  return `(${slots.join(', ')})`;
};

/**
 * Usage of every business for the vendor (29.05). Each query names its
 * tenant_id; activity() reads all live businesses on purpose.
 */
@Injectable()
export class UsageRepository implements UsageRepositoryPort {
  constructor(@InjectDataSource() private readonly data: DataSource) {}

  async addHits(hits: UsageHit[]): Promise<void> {
    if (!hits.length) return;
    const values = hits.flatMap(hit => [
      hit.tenantId,
      hit.day,
      hit.userId,
      hit.section,
      hit.requests,
    ]);
    await this.data.query(
      `INSERT INTO tenant_usage_day (tenant_id, day, user_id, section, requests)
       VALUES ${hits.map((_, index) => placeholders(index)).join(', ')}
       ON CONFLICT (tenant_id, day, user_id, section)
       DO UPDATE SET requests = tenant_usage_day.requests + EXCLUDED.requests`,
      values
    );
  }

  async activeUsers(
    tenantId: string,
    fromDay: string,
    toDay: string
  ): Promise<number> {
    const rows: CountRow[] = await this.data.query(
      `SELECT COUNT(DISTINCT user_id) AS count FROM tenant_usage_day
       WHERE tenant_id = $1 AND day >= $2::date AND day <= $3::date`,
      [tenantId, fromDay, toDay]
    );
    return toNumber(rows[0]?.count);
  }

  async weeks(tenantId: string, weeks: number): Promise<WeekUse[]> {
    const rows: { week_start: string; active_users: string }[] =
      await this.data.query(
        `SELECT to_char(date_trunc('week', day), 'YYYY-MM-DD') AS week_start,
                COUNT(DISTINCT user_id) AS active_users
         FROM tenant_usage_day
         WHERE tenant_id = $1 AND day >= current_date - ($2::int * 7)
         GROUP BY 1 ORDER BY 1`,
        [tenantId, weeks]
      );
    return rows.map(row => ({
      weekStart: row.week_start,
      activeUsers: toNumber(row.active_users),
    }));
  }

  async sections(tenantId: string, days: number): Promise<SectionUse[]> {
    const rows: { section: string; requests: string; users: string }[] =
      await this.data.query(
        `SELECT section, SUM(requests) AS requests, COUNT(DISTINCT user_id) AS users
         FROM tenant_usage_day
         WHERE tenant_id = $1 AND day >= current_date - $2::int
         GROUP BY section ORDER BY 2 DESC`,
        [tenantId, days]
      );
    return rows.map(row => ({
      section: row.section,
      requests: toNumber(row.requests),
      users: toNumber(row.users),
    }));
  }

  async activeUserCount(tenantId: string): Promise<number> {
    const rows: CountRow[] = await this.data.query(
      `SELECT COUNT(*) AS count FROM app_user
       WHERE tenant_id = $1 AND is_active AND deleted_at IS NULL`,
      [tenantId]
    );
    return toNumber(rows[0]?.count);
  }

  async activity(): Promise<TenantActivity[]> {
    const rows: {
      tenant_id: string;
      active_users: string;
      previous_active_users: string;
      last_active_day: string | null;
    }[] = await this.data.query(
      `SELECT t.id AS tenant_id,
              COUNT(DISTINCT u.user_id) FILTER (WHERE u.day > current_date - 7) AS active_users,
              COUNT(DISTINCT u.user_id) FILTER (
                WHERE u.day <= current_date - 7 AND u.day > current_date - 14
              ) AS previous_active_users,
              to_char(MAX(u.day), 'YYYY-MM-DD') AS last_active_day
       FROM tenant t
       LEFT JOIN tenant_usage_day u ON u.tenant_id = t.id AND u.day > current_date - 30
       WHERE t.status = 'active' AND t.created_at < now() - interval '7 days'
       GROUP BY t.id`
    );
    return rows.map(row => ({
      tenantId: row.tenant_id,
      activeUsers: toNumber(row.active_users),
      previousActiveUsers: toNumber(row.previous_active_users),
      lastActiveDay: row.last_active_day,
    }));
  }

  async staff(): Promise<{ id: string; fullName: string }[]> {
    const rows: { id: string; full_name: string }[] = await this.data.query(
      `SELECT id, full_name FROM platform_staff
       WHERE is_active ORDER BY full_name`
    );
    return rows.map(row => ({ id: row.id, fullName: row.full_name }));
  }
}
