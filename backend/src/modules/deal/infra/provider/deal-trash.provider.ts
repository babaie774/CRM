import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Deal } from '../../domain/entity';

/** Deleted deals (12.12). */
@Injectable()
export class DealTrashProvider extends EntityTrashProvider<Deal> {
  readonly type = 'deal';
  readonly packageKey = PackageKey.MARKETING;

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Deal) orm: Repository<Deal>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Deal): { title: string; subtitle: string | null } {
    return {
      title: row.title,
      subtitle: row.value === null ? null : String(row.value),
    };
  }
}
