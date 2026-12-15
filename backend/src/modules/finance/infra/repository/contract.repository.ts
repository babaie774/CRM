import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, LessThanOrEqual, Repository } from 'typeorm';

import { RecurringContract } from '../../domain/entity';
import { ContractStatus } from '../../domain/enum';
import { ContractFilter, ContractRepositoryPort } from '../../domain/interface';

@Injectable()
export class ContractRepository implements ContractRepositoryPort {
  private readonly scoped: TenantScopedRepository<RecurringContract>;

  constructor(
    @InjectRepository(RecurringContract) orm: Repository<RecurringContract>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findPage(
    filter: ContractFilter,
    page: PageRequest
  ): Promise<Page<RecurringContract>> {
    return this.scoped.findPage(
      {
        ...(filter.status ? { status: filter.status } : {}),
        ...(filter.contactId ? { contactId: filter.contactId } : {}),
        ...(filter.search ? { title: ILike(`%${filter.search}%`) } : {}),
      },
      page
    );
  }

  findById(id: string): Promise<RecurringContract | null> {
    return this.scoped.findById(id);
  }

  findDue(today: string, limit: number): Promise<RecurringContract[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere({
        status: ContractStatus.ACTIVE,
        nextInvoiceDate: LessThanOrEqual(today),
      }),
      order: { nextInvoiceDate: 'ASC' },
      take: limit,
    });
  }

  create(values: Partial<RecurringContract>): Promise<RecurringContract> {
    return this.scoped.create(values);
  }

  save(contract: RecurringContract): Promise<RecurringContract> {
    return this.scoped.save(contract);
  }
}
