import { RoleType } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  CHURN_HIGH_IDLE_DAYS,
  CHURN_MEDIUM_IDLE_DAYS,
  TRIAL_REMINDER_DAYS,
} from '../../domain/constant';
import {
  ChurnRisk,
  OnboardingStep,
  SubscriptionStatus,
} from '../../domain/enum';
import {
  CustomerFilter,
  CustomerReaderPort,
  CustomerRow,
} from '../../domain/interface';

type Row = Record<string, string | null>;

const toNumber = (value: string | null | undefined): number =>
  Number(value ?? 0);

/** One row per tenant; $1 is the start of the Jalali month for the SMS count. */
const CUSTOMER_SQL = `
  WITH base AS (
    SELECT t.id AS tenant_id, t.name, t.slug, t.status AS tenant_status,
      t.contact_phone, t.created_at, t.max_users, t.max_storage_mb,
      t.max_sms_per_month, s.status AS subscription_status, p.name AS plan_name,
      COALESCE(s.current_period_end, s.trial_ends_at) AS ends_at,
      s.trial_ends_at, s.current_period_end,
      (SELECT COUNT(*) FROM app_user u
        WHERE u.tenant_id = t.id AND u.is_active AND u.deleted_at IS NULL) AS active_users,
      (SELECT MAX(u.last_login_at) FROM app_user u WHERE u.tenant_id = t.id) AS last_login_at,
      (SELECT COALESCE(SUM(a.size_bytes), 0) FROM attachment a WHERE a.tenant_id = t.id) AS storage_bytes,
      (SELECT COUNT(*) FROM message_log m
        WHERE m.tenant_id = t.id AND m.channel = 'sms'
          AND m.status IN ('queued', 'sending', 'sent') AND m.created_at >= $1) AS sms_this_month,
      (SELECT COUNT(*) FROM subscription_invoice i
        WHERE i.tenant_id = t.id AND i.status = 'open') AS open_invoices
    FROM tenant t
    LEFT JOIN subscription s ON s.tenant_id = t.id
    LEFT JOIN subscription_plan p ON p.id = s.plan_id
  ), rated AS (
    SELECT base.*,
      CASE
        WHEN subscription_status IN ('past_due', 'suspended') OR tenant_status = 'suspended'
          OR COALESCE(last_login_at, created_at) < now() - interval '${CHURN_HIGH_IDLE_DAYS} days'
          THEN 'high'
        WHEN COALESCE(last_login_at, created_at) < now() - interval '${CHURN_MEDIUM_IDLE_DAYS} days'
          OR (subscription_status = 'trial'
            AND trial_ends_at <= CURRENT_DATE + ${TRIAL_REMINDER_DAYS})
          THEN 'medium'
        ELSE 'low'
      END AS risk
    FROM base
  )
  SELECT * FROM rated`;

const toCustomer = (row: Row): CustomerRow => ({
  tenantId: row.tenant_id ?? '',
  name: row.name ?? '',
  slug: row.slug ?? '',
  tenantStatus: row.tenant_status ?? '',
  contactPhone: row.contact_phone,
  createdAt: new Date(row.created_at ?? 0),
  maxUsers: toNumber(row.max_users),
  maxStorageMb: toNumber(row.max_storage_mb),
  maxSmsPerMonth: toNumber(row.max_sms_per_month),
  subscriptionStatus: row.subscription_status as SubscriptionStatus | null,
  planName: row.plan_name,
  endsAt: row.ends_at,
  openInvoices: toNumber(row.open_invoices),
  activeUsers: toNumber(row.active_users),
  storageBytes: toNumber(row.storage_bytes),
  smsThisMonth: toNumber(row.sms_this_month),
  lastLoginAt: row.last_login_at ? new Date(row.last_login_at) : null,
  risk: (row.risk as ChurnRisk | null) ?? ChurnRisk.LOW,
});

/** Each step is done when its table has a row of the tenant (29.04). */
const STEP_SQL: Record<OnboardingStep, string> = {
  [OnboardingStep.SETUP_INSTALLED]:
    'SELECT 1 FROM setup_install WHERE tenant_id = $1 AND deleted_at IS NULL',
  [OnboardingStep.OWNER_LOGGED_IN]: `SELECT 1 FROM app_user WHERE tenant_id = $1 AND role = '${RoleType.OWNER}' AND last_login_at IS NOT NULL`,
  [OnboardingStep.TEAM_INVITED]: `SELECT 1 FROM app_user WHERE tenant_id = $1 AND role <> '${RoleType.OWNER}' AND deleted_at IS NULL`,
  [OnboardingStep.CONTACTS_ADDED]:
    'SELECT 1 FROM contact WHERE tenant_id = $1 AND deleted_at IS NULL',
  [OnboardingStep.TASK_CREATED]:
    'SELECT 1 FROM task WHERE tenant_id = $1 AND deleted_at IS NULL',
  [OnboardingStep.SMS_TEMPLATE]:
    'SELECT 1 FROM message_template WHERE tenant_id = $1 AND deleted_at IS NULL',
  [OnboardingStep.FIRST_INVOICE]:
    'SELECT 1 FROM invoice WHERE tenant_id = $1 AND deleted_at IS NULL',
};

@Injectable()
export class CustomerReader implements CustomerReaderPort {
  constructor(@InjectDataSource() private readonly data: DataSource) {}

  async findPage(
    filter: CustomerFilter,
    monthStart: Date,
    page: PageRequest
  ): Promise<Page<CustomerRow>> {
    const params: unknown[] = [monthStart];
    const conditions: string[] = [];
    if (filter.search) {
      params.push(`%${filter.search}%`);
      conditions.push(
        `(name ILIKE $${params.length} OR slug ILIKE $${params.length})`
      );
    }
    if (filter.status) {
      params.push(filter.status);
      conditions.push(`subscription_status = $${params.length}`);
    }
    if (filter.risk) {
      params.push(filter.risk);
      conditions.push(`risk = $${params.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [countRow] = await this.data.query<Row[]>(
      `SELECT COUNT(*) AS total FROM (${CUSTOMER_SQL} ${where}) counted`,
      params
    );
    params.push(page.limit, (page.page - 1) * page.limit);
    const rows = await this.data.query<Row[]>(
      `${CUSTOMER_SQL} ${where}
       ORDER BY CASE risk WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END, created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return {
      items: rows.map(toCustomer),
      total: toNumber(countRow?.total),
      page: page.page,
      limit: page.limit,
    };
  }

  async findOne(
    tenantId: string,
    monthStart: Date
  ): Promise<CustomerRow | null> {
    const rows = await this.data.query<Row[]>(
      `${CUSTOMER_SQL} WHERE tenant_id = $2`,
      [monthStart, tenantId]
    );
    return rows[0] ? toCustomer(rows[0]) : null;
  }

  async findDoneSteps(tenantId: string): Promise<OnboardingStep[]> {
    const steps = Object.keys(STEP_SQL) as OnboardingStep[];
    const found = await Promise.all(
      steps.map(async step => {
        const rows = await this.data.query<Row[]>(`${STEP_SQL[step]} LIMIT 1`, [
          tenantId,
        ]);
        return rows.length > 0;
      })
    );
    return steps.filter((_, index) => found[index]);
  }
}
