import { ReferencePurgeGuard } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Lead } from '../../domain/entity';

/** A binned contact stays while leads still name it (12.12). */
@Injectable()
export class LeadContactPurgeGuard extends ReferencePurgeGuard<Lead> {
  readonly type = 'contact';
  protected readonly column = 'contactId';

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Lead) orm: Repository<Lead>
  ) {
    super(registry, orm);
  }
}
