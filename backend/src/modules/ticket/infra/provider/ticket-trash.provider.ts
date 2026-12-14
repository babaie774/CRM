import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ticket } from '../../domain/entity';

/** Deleted support tickets (12.12). */
@Injectable()
export class TicketTrashProvider extends EntityTrashProvider<Ticket> {
  readonly type = 'ticket';
  readonly packageKey = PackageKey.CORE;

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Ticket) orm: Repository<Ticket>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Ticket): { title: string; subtitle: string | null } {
    return { title: row.subject, subtitle: String(row.number) };
  }
}
