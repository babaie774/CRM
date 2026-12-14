import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';

import { LeadRoutingSettings } from '../../domain/entity';
import { LeadRoutingSettingsRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadRoutingSettingsRepository implements LeadRoutingSettingsRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadRoutingSettings>;

  constructor(
    @InjectRepository(LeadRoutingSettings)
    private readonly orm: Repository<LeadRoutingSettings>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<LeadRoutingSettings | null> {
    return this.orm.findOne({ where: this.scoped.scopedWhere() });
  }

  async upsert(
    values: Partial<LeadRoutingSettings>
  ): Promise<LeadRoutingSettings> {
    const current = await this.find();
    if (!current) return this.scoped.create(values);
    return this.scoped.save(Object.assign(current, values));
  }

  findAllWithReclaim(): Promise<LeadRoutingSettings[]> {
    return this.orm.find({ where: { reclaimAfterHours: Not(IsNull()) } });
  }

  findAllWithReactivation(): Promise<LeadRoutingSettings[]> {
    return this.orm.find({ where: { reactivateAfterDays: Not(IsNull()) } });
  }
}
