import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';

import { AutomationRun } from '../../domain/entity';
import {
  AutomationRunFilter,
  AutomationRunRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class AutomationRunRepository implements AutomationRunRepositoryPort {
  private readonly scoped: TenantScopedRepository<AutomationRun>;

  constructor(
    @InjectRepository(AutomationRun) orm: Repository<AutomationRun>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: AutomationRunFilter,
    page: PageRequest
  ): Promise<Page<AutomationRun>> {
    const where: FindOptionsWhere<AutomationRun> = {};
    if (filter.status) where.status = filter.status;
    if (filter.handler) where.handler = filter.handler;
    if (filter.recordType) where.recordType = filter.recordType;
    if (filter.recordId) where.recordId = filter.recordId;
    return this.scoped.findPage(where, page, { createdAt: 'DESC' });
  }

  findById(id: string): Promise<AutomationRun | null> {
    return this.scoped.findById(id);
  }

  async countByStatus(): Promise<Record<string, number>> {
    const rows: { status: string; count: string }[] = await this.scoped
      .scopedQuery('run')
      .select('run.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('run.status')
      .getRawMany();
    return Object.fromEntries(rows.map(row => [row.status, Number(row.count)]));
  }

  save(run: AutomationRun): Promise<AutomationRun> {
    return this.scoped.save(run);
  }
}
