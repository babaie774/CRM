import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Repository } from 'typeorm';

import { LAST_DAY_INDEX } from '../../domain/constant';
import { PlanChangeRequest, StudyPlan } from '../../domain/entity';
import { ChangeRequestStatus, PlanStatus } from '../../domain/enum';
import { PlanFilter, StudyPlanRepositoryPort } from '../../domain/interface';

import { upsertRow } from './row-upsert.util';

const REQUEST_LIST_CAP = 100;
const VISIBLE =
  'p.status = :published AND (p.publish_at IS NULL OR p.publish_at <= :now)';

@Injectable()
export class StudyPlanRepository implements StudyPlanRepositoryPort {
  private readonly plans: TenantScopedRepository<StudyPlan>;
  private readonly requests: TenantScopedRepository<PlanChangeRequest>;

  constructor(
    @InjectRepository(StudyPlan) plans: Repository<StudyPlan>,
    @InjectRepository(PlanChangeRequest)
    requests: Repository<PlanChangeRequest>,
    context: RequestContextService
  ) {
    this.plans = new TenantScopedRepository(plans, context);
    this.requests = new TenantScopedRepository(requests, context);
  }

  async findPage(
    filter: PlanFilter,
    page: PageRequest
  ): Promise<Page<StudyPlan>> {
    if (filter.contactIds?.length === 0) {
      return { items: [], total: 0, page: page.page, limit: page.limit };
    }
    const where: FindOptionsWhere<StudyPlan> = {};
    if (filter.status) where.status = filter.status;
    if (filter.contactId) where.contactId = filter.contactId;
    else if (filter.contactIds) where.contactId = In(filter.contactIds);
    return this.plans.findPage(where, page, {
      weekStart: 'DESC',
      version: 'DESC',
    });
  }

  findById(id: string): Promise<StudyPlan | null> {
    return this.plans.findById(id);
  }

  listVisible(contactId: string, now: Date, limit: number) {
    return this.plans
      .scopedQuery('p')
      .andWhere('p.contact_id = :contactId', { contactId })
      .andWhere(VISIBLE, { published: PlanStatus.PUBLISHED, now })
      .orderBy('p.weekStart', 'DESC')
      .take(limit)
      .getMany();
  }

  listVisibleSince(contactIds: string[], fromWeekStart: string, now: Date) {
    if (contactIds.length === 0) return Promise.resolve([]);
    return this.plans
      .scopedQuery('p')
      .andWhere('p.contact_id IN (:...ids)', { ids: contactIds })
      .andWhere(VISIBLE, { published: PlanStatus.PUBLISHED, now })
      .andWhere('p.week_start >= :fromWeekStart', { fromWeekStart })
      .getMany();
  }

  findVisibleForDay(contactId: string, day: string, now: Date) {
    return this.plans
      .scopedQuery('p')
      .andWhere('p.contact_id = :contactId', { contactId })
      .andWhere(VISIBLE, { published: PlanStatus.PUBLISHED, now })
      .andWhere('p.week_start <= :day', { day })
      .andWhere(`p.week_start + ${LAST_DAY_INDEX} >= :day::date`, { day })
      .orderBy('p.weekStart', 'DESC')
      .getOne();
  }

  create(values: Partial<StudyPlan>): Promise<StudyPlan> {
    return this.plans.create(values);
  }

  save(row: StudyPlan): Promise<StudyPlan> {
    return this.plans.save(row);
  }

  async supersede(row: StudyPlan): Promise<void> {
    await this.plans
      .scopedUpdate()
      .set({ status: PlanStatus.SUPERSEDED })
      .andWhere('contact_id = :contactId', { contactId: row.contactId })
      .andWhere('week_start = :weekStart', { weekStart: row.weekStart })
      .andWhere('status = :published', { published: PlanStatus.PUBLISHED })
      .andWhere('id <> :id', { id: row.id })
      .execute();
  }

  findRequests(filter: {
    status?: ChangeRequestStatus;
    contactIds?: string[];
    contactId?: string;
  }): Promise<PlanChangeRequest[]> {
    if (filter.contactIds?.length === 0) return Promise.resolve([]);
    const where: FindOptionsWhere<PlanChangeRequest> = {};
    if (filter.status) where.status = filter.status;
    if (filter.contactId) where.contactId = filter.contactId;
    else if (filter.contactIds) where.contactId = In(filter.contactIds);
    return this.requests.orm.find({
      where: this.requests.scopedWhere(where),
      order: { createdAt: 'DESC' },
      take: REQUEST_LIST_CAP,
    });
  }

  findRequest(id: string): Promise<PlanChangeRequest | null> {
    return this.requests.findById(id);
  }

  saveRequest(values: Partial<PlanChangeRequest>): Promise<PlanChangeRequest> {
    return upsertRow(this.requests, values);
  }

  async countOpenRequests(contactIds: string[]): Promise<Map<string, number>> {
    if (contactIds.length === 0) return new Map();
    const rows = await this.requests
      .scopedQuery('r')
      .select('r.contact_id', 'contactId')
      .addSelect('COUNT(*)', 'count')
      .andWhere('r.status = :open', { open: ChangeRequestStatus.OPEN })
      .andWhere('r.contact_id IN (:...ids)', { ids: contactIds })
      .groupBy('r.contact_id')
      .getRawMany<{ contactId: string; count: string }>();
    return new Map(rows.map(row => [row.contactId, Number(row.count)]));
  }
}
