import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadRoutingRule } from '../../domain/entity';
import { LeadRoutingRuleRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadRoutingRuleRepository implements LeadRoutingRuleRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadRoutingRule>;

  constructor(
    @InjectRepository(LeadRoutingRule) orm: Repository<LeadRoutingRule>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<LeadRoutingRule[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { priority: 'ASC', createdAt: 'ASC' },
    });
  }

  findById(id: string): Promise<LeadRoutingRule | null> {
    return this.scoped.findById(id);
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<LeadRoutingRule>): Promise<LeadRoutingRule> {
    return this.scoped.create(values);
  }

  save(rule: LeadRoutingRule): Promise<LeadRoutingRule> {
    return this.scoped.save(rule);
  }

  async setCursor(id: string, userId: string): Promise<void> {
    await this.scoped.orm.update(
      { id, tenantId: this.scoped.tenantId() },
      { lastUserId: userId }
    );
  }

  async remove(id: string): Promise<void> {
    await this.scoped.orm.delete({ id, tenantId: this.scoped.tenantId() });
  }
}
