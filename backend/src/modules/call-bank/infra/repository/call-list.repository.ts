import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CallList } from '../../domain/entity';
import { CallListRepositoryPort } from '../../domain/interface';

@Injectable()
export class CallListRepository implements CallListRepositoryPort {
  private readonly scoped: TenantScopedRepository<CallList>;

  constructor(
    @InjectRepository(CallList) orm: Repository<CallList>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(isArchivedToo: boolean): Promise<CallList[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(
        isArchivedToo ? {} : { isArchived: false }
      ),
      order: { createdAt: 'DESC' },
    });
  }

  findById(id: string): Promise<CallList | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<CallList>): Promise<CallList> {
    return this.scoped.create(values);
  }

  save(row: CallList): Promise<CallList> {
    return this.scoped.save(row);
  }
}
