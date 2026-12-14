import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadScoreRule } from '../../domain/entity';
import { LeadScoreRuleRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadScoreRuleRepository implements LeadScoreRuleRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadScoreRule>;

  constructor(
    @InjectRepository(LeadScoreRule) orm: Repository<LeadScoreRule>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<LeadScoreRule[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { createdAt: 'ASC' },
    });
  }

  findById(id: string): Promise<LeadScoreRule | null> {
    return this.scoped.findById(id);
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<LeadScoreRule>): Promise<LeadScoreRule> {
    return this.scoped.create(values);
  }

  save(rule: LeadScoreRule): Promise<LeadScoreRule> {
    return this.scoped.save(rule);
  }

  async remove(id: string): Promise<void> {
    await this.scoped.orm.delete({ id, tenantId: this.scoped.tenantId() });
  }
}
