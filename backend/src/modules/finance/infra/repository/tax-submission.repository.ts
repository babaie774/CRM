import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TaxSubmission } from '../../domain/entity';
import { TaxSubmissionStatus } from '../../domain/enum';
import {
  TaxSubmissionFilter,
  TaxSubmissionRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class TaxSubmissionRepository implements TaxSubmissionRepositoryPort {
  private readonly scoped: TenantScopedRepository<TaxSubmission>;

  constructor(
    @InjectRepository(TaxSubmission) orm: Repository<TaxSubmission>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: TaxSubmissionFilter,
    page: PageRequest
  ): Promise<Page<TaxSubmission>> {
    return this.scoped.findPage(
      {
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.invoiceId ? { invoiceId: filter.invoiceId } : {}),
      },
      page
    );
  }

  findById(id: string): Promise<TaxSubmission | null> {
    return this.scoped.findById(id);
  }

  findForInvoice(invoiceId: string): Promise<TaxSubmission[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ invoiceId }),
      order: { sentAt: 'DESC' },
    });
  }

  findPending(limit: number): Promise<TaxSubmission[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({ status: TaxSubmissionStatus.PENDING }),
      order: { sentAt: 'ASC' },
      take: limit,
    });
  }

  create(values: Partial<TaxSubmission>): Promise<TaxSubmission> {
    return this.scoped.create(values);
  }

  save(submission: TaxSubmission): Promise<TaxSubmission> {
    return this.scoped.save(submission);
  }
}
