import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { LeadRoutingMember } from '../../domain/entity';
import { LeadRoutingMemberRepositoryPort } from '../../domain/interface';

@Injectable()
export class LeadRoutingMemberRepository implements LeadRoutingMemberRepositoryPort {
  private readonly scoped: TenantScopedRepository<LeadRoutingMember>;

  constructor(
    @InjectRepository(LeadRoutingMember) orm: Repository<LeadRoutingMember>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<LeadRoutingMember[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { createdAt: 'ASC' },
    });
  }

  findByUserId(userId: string): Promise<LeadRoutingMember | null> {
    return this.scoped.orm.findOne({
      where: this.scoped.scopedWhere({ userId }),
    });
  }

  count(): Promise<number> {
    return this.scoped.orm.count({ where: this.scoped.scopedWhere() });
  }

  create(values: Partial<LeadRoutingMember>): Promise<LeadRoutingMember> {
    return this.scoped.create(values);
  }

  save(member: LeadRoutingMember): Promise<LeadRoutingMember> {
    return this.scoped.save(member);
  }

  /** Settings rows: removed for good. */
  async remove(id: string): Promise<void> {
    await this.scoped.orm.delete({ id, tenantId: this.scoped.tenantId() });
  }
}
