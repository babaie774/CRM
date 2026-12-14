import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SalesTarget } from '../../domain/entity';
import { SalesTargetRepositoryPort } from '../../domain/interface';

@Injectable()
export class SalesTargetRepository implements SalesTargetRepositoryPort {
  private readonly scoped: TenantScopedRepository<SalesTarget>;

  constructor(
    @InjectRepository(SalesTarget) orm: Repository<SalesTarget>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findRecent(limit: number): Promise<SalesTarget[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { startsOn: 'DESC', createdAt: 'ASC' },
      take: limit,
    });
  }

  findById(id: string): Promise<SalesTarget | null> {
    return this.scoped.findById(id);
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<SalesTarget>): Promise<SalesTarget> {
    return this.scoped.create(values);
  }

  save(target: SalesTarget): Promise<SalesTarget> {
    return this.scoped.save(target);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
