import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { DEFAULT_MISSING_REPORT_DAYS } from '../../domain/constant';
import { ServiceCase } from '../../domain/entity';
import { CaseStatus, CaseType } from '../../domain/enum';
import {
  AlertCandidate,
  CaseFilter,
  ServiceCaseRepositoryPort,
} from '../../domain/interface';

/**
 * Active education files with no daily report for the tenant's number of
 * days, counted from the last report or the file start, and no alert yet
 * for this silence.
 */
const ALERT_SQL = `
  SELECT c.tenant_id AS "tenantId", c.id AS "caseId", c.contact_id AS "contactId",
         COALESCE(c.assistant_user_id, c.counselor_user_id) AS "assigneeUserId",
         ($1::date - GREATEST(c.starts_on, COALESCE(r.last_day, c.starts_on)))::int AS "silentDays"
  FROM service_case c
  LEFT JOIN education_settings s
    ON s.tenant_id = c.tenant_id AND s.deleted_at IS NULL
  LEFT JOIN LATERAL (
    SELECT MAX(d.report_date) AS last_day FROM daily_report d
    WHERE d.tenant_id = c.tenant_id AND d.contact_id = c.contact_id
      AND d.deleted_at IS NULL
  ) r ON TRUE
  WHERE c.deleted_at IS NULL AND c.status = $2 AND c.case_type = $3
    AND $1::date - GREATEST(c.starts_on, COALESCE(r.last_day, c.starts_on))
        >= COALESCE(s.missing_report_days, $4)
    AND (c.last_alert_on IS NULL
         OR c.last_alert_on <= GREATEST(c.starts_on, COALESCE(r.last_day, c.starts_on)))
  ORDER BY c.tenant_id
  LIMIT $5`;

const TEAM_CLAUSE =
  '(c.counselor_user_id = :member OR c.assistant_user_id = :member OR c.supervisor_user_id = :member)';

@Injectable()
export class ServiceCaseRepository implements ServiceCaseRepositoryPort {
  private readonly scoped: TenantScopedRepository<ServiceCase>;

  constructor(
    @InjectRepository(ServiceCase) orm: Repository<ServiceCase>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async findPage(
    filter: CaseFilter,
    page: PageRequest
  ): Promise<Page<ServiceCase>> {
    const query = this.scoped.scopedQuery('c');
    if (filter.status) {
      query.andWhere('c.status = :status', { status: filter.status });
    }
    if (filter.caseType) {
      query.andWhere('c.case_type = :caseType', { caseType: filter.caseType });
    }
    if (filter.contactId) {
      query.andWhere('c.contact_id = :contactId', {
        contactId: filter.contactId,
      });
    }
    if (filter.memberUserId) {
      query.andWhere(TEAM_CLAUSE, { member: filter.memberUserId });
    }
    const [items, total] = await query
      .orderBy('c.createdAt', 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findById(id: string): Promise<ServiceCase | null> {
    return this.scoped.findById(id);
  }

  listActive(filter: {
    memberUserId?: string;
    limit: number;
  }): Promise<ServiceCase[]> {
    const query = this.scoped
      .scopedQuery('c')
      .andWhere('c.status = :status', { status: CaseStatus.ACTIVE });
    if (filter.memberUserId) {
      query.andWhere(TEAM_CLAUSE, { member: filter.memberUserId });
    }
    return query.orderBy('c.createdAt', 'DESC').take(filter.limit).getMany();
  }

  create(values: Partial<ServiceCase>): Promise<ServiceCase> {
    return this.scoped.create(values);
  }

  save(row: ServiceCase): Promise<ServiceCase> {
    return this.scoped.save(row);
  }

  findAlertCandidates(today: string, limit: number): Promise<AlertCandidate[]> {
    return this.scoped.orm.query(ALERT_SQL, [
      today,
      CaseStatus.ACTIVE,
      CaseType.EDUCATION,
      DEFAULT_MISSING_REPORT_DAYS,
      limit,
    ]);
  }

  async markAlerted(id: string, day: string): Promise<void> {
    await this.scoped
      .scopedUpdate()
      .set({ lastAlertOn: day })
      .andWhere('id = :id', { id })
      .execute();
  }
}
