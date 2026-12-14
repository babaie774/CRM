import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { InsuranceLink } from '../../domain/entity';
import { InsuranceLinkRepositoryPort } from '../../domain/interface';

@Injectable()
export class InsuranceLinkRepository implements InsuranceLinkRepositoryPort {
  private readonly scoped: TenantScopedRepository<InsuranceLink>;

  constructor(
    @InjectRepository(InsuranceLink) repository: Repository<InsuranceLink>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(repository, context);
  }

  async findToken(linkId: string): Promise<string | null> {
    const row = await this.scoped.orm
      .createQueryBuilder('link')
      .addSelect('link.apiToken')
      .where('link.id = :linkId AND link.tenant_id = :tenantId', {
        linkId,
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
    return row?.apiToken ?? null;
  }

  async saveToken(linkId: string, token: string | null): Promise<void> {
    await this.scoped.orm.update(
      { id: linkId, tenantId: this.scoped.tenantId() },
      { apiToken: token }
    );
  }
}
