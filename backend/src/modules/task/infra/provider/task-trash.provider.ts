import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from '../../domain/entity';

/** Deleted tasks (12.12). */
@Injectable()
export class TaskTrashProvider extends EntityTrashProvider<Task> {
  readonly type = 'task';
  readonly packageKey = PackageKey.CORE;
  protected readonly parents = {
    contact: (contactId: string) => ({ contactId }),
  };

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Task) orm: Repository<Task>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Task): { title: string; subtitle: string | null } {
    return { title: row.title, subtitle: row.dueAt.toISOString() };
  }
}
