import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadForm } from '../../domain/entity';
import { LeadFormRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadFormRepository implements LeadFormRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadForm>;

  constructor(
    @InjectRepository(LeadForm) orm: Repository<LeadForm>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<LeadForm[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { createdAt: 'DESC' },
    });
  }

  findById(id: string): Promise<LeadForm | null> {
    return this.scoped.findById(id);
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<LeadForm>): Promise<LeadForm> {
    return this.scoped.create(values);
  }

  save(form: LeadForm): Promise<LeadForm> {
    return this.scoped.save(form);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  findActiveByToken(token: string): Promise<LeadForm | null> {
    return this.scoped.orm.findOne({ where: { token, isActive: true } });
  }
}
