import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadLostReason } from '../../domain/entity';
import { LeadLostReasonRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadLostReasonRepository implements LeadLostReasonRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadLostReason>;

  constructor(
    @InjectRepository(LeadLostReason) orm: Repository<LeadLostReason>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<LeadLostReason[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  findById(id: string): Promise<LeadLostReason | null> {
    return this.scoped.findById(id);
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<LeadLostReason>): Promise<LeadLostReason> {
    return this.scoped.create(values);
  }

  save(reason: LeadLostReason): Promise<LeadLostReason> {
    return this.scoped.save(reason);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }
}
