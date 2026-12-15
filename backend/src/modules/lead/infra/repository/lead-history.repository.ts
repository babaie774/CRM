import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadHistory } from '../../domain/entity';
import { LeadHistoryRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadHistoryRepository implements LeadHistoryRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadHistory>;

  constructor(
    @InjectRepository(LeadHistory) orm: Repository<LeadHistory>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async add(values: Partial<LeadHistory>): Promise<void> {
    await this.scoped.create(values);
  }

  findByLead(leadId: string, limit: number): Promise<LeadHistory[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ leadId }),
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
