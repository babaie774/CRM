import { ReferencePurgeGuard } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Invoice } from '../../domain/entity';

/** A binned contact stays while invoices still name it (12.12). */
@Injectable()
export class InvoiceContactPurgeGuard extends ReferencePurgeGuard<Invoice> {
  readonly type = 'contact';
  protected readonly column = 'contactId';

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Invoice) orm: Repository<Invoice>
  ) {
    super(registry, orm);
  }
}
