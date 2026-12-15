import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CampaignCost } from '../../domain/entity';
import { CampaignCostRepositoryPort } from '../../domain/interface';

const ALIAS = 'cost';

@Injectable()
export class CampaignCostRepository implements CampaignCostRepositoryPort {
  private readonly scoped: TenantScopedRepository<CampaignCost>;

  constructor(
    @InjectRepository(CampaignCost) orm: Repository<CampaignCost>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findByCampaign(campaignId: string, limit: number): Promise<CampaignCost[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ campaignId }),
      order: { spentOn: 'DESC', createdAt: 'DESC' },
      take: limit,
    });
  }

  findById(id: string): Promise<CampaignCost | null> {
    return this.scoped.findById(id);
  }

  countByCampaign(campaignId: string): Promise<number> {
    return this.scoped.orm.count({
      where: this.scoped.scopedWhere({ campaignId }),
    });
  }

  async sumByCampaigns(campaignIds: string[]): Promise<Map<string, number>> {
    if (!campaignIds.length) return new Map();
    const rows = await this.scoped
      .scopedQuery(ALIAS)
      .select(`${ALIAS}.campaign_id`, 'campaignId')
      .addSelect(`COALESCE(SUM(${ALIAS}.amount), 0)`, 'spent')
      .andWhere(`${ALIAS}.campaign_id IN (:...campaignIds)`, { campaignIds })
      .groupBy(`${ALIAS}.campaign_id`)
      .getRawMany<{ campaignId: string; spent: string }>();
    return new Map(rows.map(row => [row.campaignId, Number(row.spent)]));
  }

  create(values: Partial<CampaignCost>): Promise<CampaignCost> {
    return this.scoped.create(values);
  }

  /** Cost rows are corrections, not records: removed for good. */
  async remove(id: string): Promise<void> {
    await this.scoped.orm.delete({ id, tenantId: this.scoped.tenantId() });
  }
}
