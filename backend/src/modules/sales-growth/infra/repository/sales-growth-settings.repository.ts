import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SalesGrowthSettings } from '../../domain/entity';
import { SalesGrowthSettingsRepositoryPort } from '../../domain/interface';

@Injectable()
export class SalesGrowthSettingsRepository implements SalesGrowthSettingsRepositoryPort {
  private readonly scoped: TenantScopedRepository<SalesGrowthSettings>;

  constructor(
    @InjectRepository(SalesGrowthSettings)
    orm: Repository<SalesGrowthSettings>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<SalesGrowthSettings | null> {
    return this.scoped.orm.findOne({ where: this.scoped.scopedWhere() });
  }

  async upsert(
    values: Partial<SalesGrowthSettings>
  ): Promise<SalesGrowthSettings> {
    const current = await this.find();
    if (!current) return this.scoped.create(values);
    return this.scoped.save(Object.assign(current, values));
  }
}
