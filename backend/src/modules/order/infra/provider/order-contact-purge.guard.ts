import { ReferencePurgeGuard } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Order } from '../../domain/entity';

/** A binned contact stays while orders still name it (12.12). */
@Injectable()
export class OrderContactPurgeGuard extends ReferencePurgeGuard<Order> {
  readonly type = 'contact';
  protected readonly column = 'contactId';

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Order) orm: Repository<Order>
  ) {
    super(registry, orm);
  }
}
