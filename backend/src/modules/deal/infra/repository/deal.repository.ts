import { AccessSection } from '@modules/base/auth/domain/enum';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Deal, DealHistory, PipelineStage } from '../../domain/entity';
import { DealSortField, DealStatus } from '../../domain/enum';
import {
  DealListFilter,
  DealRepositoryPort,
  StageTotals,
} from '../../domain/interface';

const SORT_COLUMNS: Record<DealSortField, string> = {
  [DealSortField.CREATED_AT]: 'deal.createdAt',
  [DealSortField.VALUE]: 'deal.value',
  [DealSortField.EXPECTED_CLOSE_DATE]: 'deal.expectedCloseDate',
  [DealSortField.STAGE_ENTERED_AT]: 'deal.stageEnteredAt',
  [DealSortField.TITLE]: 'deal.title',
};

@Injectable()
export class DealRepository implements DealRepositoryPort {
  private readonly scoped: TenantScopedRepository<Deal>;

  constructor(
    @InjectRepository(Deal) private readonly orm: Repository<Deal>,
    @InjectRepository(DealHistory)
    private readonly history: Repository<DealHistory>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context, {
      ownerField: 'ownerUserId',
      section: AccessSection.DEALS,
    });
  }

  async findPage(
    filter: DealListFilter,
    page: PageRequest
  ): Promise<Page<Deal>> {
    const query = this.scoped.scopedQuery('deal');
    if (filter.pipelineId)
      query.andWhere('deal.pipelineId = :pipelineId', {
        pipelineId: filter.pipelineId,
      });
    if (filter.stageId)
      query.andWhere('deal.stageId = :stageId', { stageId: filter.stageId });
    if (filter.status)
      query.andWhere('deal.status = :status', { status: filter.status });
    if (filter.contactId)
      query.andWhere('deal.contactId = :contactId', {
        contactId: filter.contactId,
      });
    if (filter.ownerUserId)
      query.andWhere('deal.ownerUserId = :ownerUserId', {
        ownerUserId: filter.ownerUserId,
      });
    if (filter.search)
      query.andWhere('deal.title ILIKE :search', {
        search: `%${filter.search}%`,
      });
    if (filter.closeFrom)
      query.andWhere('deal.expectedCloseDate >= :closeFrom', {
        closeFrom: filter.closeFrom,
      });
    if (filter.closeTo)
      query.andWhere('deal.expectedCloseDate <= :closeTo', {
        closeTo: filter.closeTo,
      });
    if (filter.isStale) {
      query
        .innerJoin(
          PipelineStage,
          'stage',
          'stage.id = deal.stageId AND stage.tenantId = deal.tenantId'
        )
        .andWhere('deal.status = :openStatus', { openStatus: DealStatus.OPEN })
        .andWhere('stage.staleDays IS NOT NULL')
        .andWhere(
          "GREATEST(deal.stageEnteredAt, deal.lastActivityAt) <= now() - stage.staleDays * interval '1 day'"
        );
    }
    const sortColumn = SORT_COLUMNS[filter.sortBy ?? DealSortField.CREATED_AT];
    const [items, total] = await query
      .orderBy(sortColumn, filter.sortDirection ?? 'DESC', 'NULLS LAST')
      .addOrderBy('deal.id', 'ASC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  findOpenInStage(stageId: string, limit: number): Promise<Deal[]> {
    return this.orm.find({
      where: this.scoped.scopedWhere({ stageId, status: DealStatus.OPEN }),
      order: { stageEnteredAt: 'DESC' },
      take: limit,
    });
  }

  async totalsByStage(pipelineId: string): Promise<StageTotals[]> {
    const rows = await this.scoped
      .scopedQuery('deal')
      .select('deal.stageId', 'stageId')
      .addSelect('COUNT(*)', 'count')
      .addSelect('COALESCE(SUM(deal.value), 0)', 'value')
      .andWhere('deal.pipelineId = :pipelineId', { pipelineId })
      .andWhere('deal.status = :status', { status: DealStatus.OPEN })
      .groupBy('deal.stageId')
      .getRawMany<{ stageId: string; count: string; value: string }>();
    return rows.map(row => ({
      stageId: row.stageId,
      count: Number(row.count),
      value: Number(row.value),
    }));
  }

  countOpenInStages(stageIds: string[]): Promise<number> {
    if (!stageIds.length) return Promise.resolve(0);
    return this.orm.count({
      where: {
        tenantId: this.scoped.tenantId(),
        stageId: In(stageIds),
        status: DealStatus.OPEN,
      },
    });
  }

  findById(id: string): Promise<Deal | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<Deal>): Promise<Deal> {
    return this.scoped.create(values);
  }

  save(deal: Deal): Promise<Deal> {
    return this.scoped.save(deal);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  async addHistory(row: Partial<DealHistory>): Promise<void> {
    await this.history.insert({ ...row, tenantId: this.scoped.tenantId() });
  }

  findHistory(dealId: string, limit: number): Promise<DealHistory[]> {
    return this.history.find({
      where: { tenantId: this.scoped.tenantId(), dealId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async touch(id: string, at: Date): Promise<void> {
    await this.orm.update(
      { tenantId: this.scoped.tenantId(), id },
      { lastActivityAt: at }
    );
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }
}
