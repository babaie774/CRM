import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { MarketingWorkflow } from '../../domain/entity';
import { RuleEntityType, RuleEvent } from '../../domain/enum';
import { WorkflowRepositoryPort } from '../../domain/interface';

import { TenantCrudRepository } from './tenant-crud.repository';

@Injectable()
export class WorkflowRepository
  extends TenantCrudRepository<MarketingWorkflow>
  implements WorkflowRepositoryPort
{
  constructor(
    @InjectRepository(MarketingWorkflow) orm: Repository<MarketingWorkflow>,
    context: RequestContextService
  ) {
    super(orm, context);
  }

  /** Called from an event listener, so the tenant is passed in. */
  findActiveFor(
    tenantId: string,
    entityType: RuleEntityType,
    event: RuleEvent
  ): Promise<MarketingWorkflow[]> {
    return this.scoped.orm.find({
      where: { tenantId, entityType, event, isActive: true },
    });
  }

  async recordRun(id: string): Promise<void> {
    await this.scoped
      .scopedUpdate()
      .set({ runCount: () => 'run_count + 1', lastRunAt: () => 'now()' })
      .andWhere('id = :id', { id })
      .execute();
  }
}
