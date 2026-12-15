import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PayLink } from '../../domain/entity';
import { PayLinkRepositoryPort } from '../../domain/interface';

@Injectable()
export class PayLinkRepository implements PayLinkRepositoryPort {
  private readonly scoped: TenantScopedRepository<PayLink>;

  constructor(
    @InjectRepository(PayLink) orm: Repository<PayLink>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findForInvoice(invoiceId: string): Promise<PayLink[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ invoiceId }),
      order: { createdAt: 'DESC' },
    });
  }

  findById(id: string): Promise<PayLink | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<PayLink>): Promise<PayLink> {
    return this.scoped.create(values);
  }

  save(link: PayLink): Promise<PayLink> {
    return this.scoped.save(link);
  }
}
