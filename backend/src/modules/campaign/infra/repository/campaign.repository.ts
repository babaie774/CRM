import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, ILike, In, Repository } from 'typeorm';

import { Campaign } from '../../domain/entity';
import {
  CampaignListFilter,
  CampaignRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class CampaignRepository implements CampaignRepositoryPort {
  private readonly scoped: TenantScopedRepository<Campaign>;

  constructor(
    @InjectRepository(Campaign) orm: Repository<Campaign>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: CampaignListFilter,
    page: PageRequest
  ): Promise<Page<Campaign>> {
    const where: FindOptionsWhere<Campaign> = {};
    if (filter.status) where.status = filter.status;
    if (filter.channel) where.channel = filter.channel;
    if (filter.search) where.name = ILike(`%${filter.search}%`);
    return this.scoped.findPage(where, page, { createdAt: 'DESC' });
  }

  findById(id: string): Promise<Campaign | null> {
    return this.scoped.findById(id);
  }

  findByUtm(utmCampaign: string): Promise<Campaign | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ utmCampaign }),
    });
  }

  async findNames(ids: string[]): Promise<Map<string, string>> {
    if (!ids.length) return new Map();
    const rows = await this.scoped.orm.find({
      select: { id: true, name: true },
      where: this.scoped.scopedWhere({ id: In(ids) }),
    });
    return new Map(rows.map(row => [row.id, row.name]));
  }

  create(values: Partial<Campaign>): Promise<Campaign> {
    return this.scoped.create(values);
  }

  save(campaign: Campaign): Promise<Campaign> {
    return this.scoped.save(campaign);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
