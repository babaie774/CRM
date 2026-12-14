import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Cheque } from '../../domain/entity';

/** Deleted cheques (12.12). */
@Injectable()
export class ChequeTrashProvider extends EntityTrashProvider<Cheque> {
  readonly type = 'cheque';
  readonly packageKey = PackageKey.CORE;

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Cheque) orm: Repository<Cheque>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Cheque): { title: string; subtitle: string | null } {
    return { title: row.partyName, subtitle: row.sayadNumber };
  }
}
