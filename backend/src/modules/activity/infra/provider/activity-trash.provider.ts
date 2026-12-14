import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Activity } from '../../domain/entity';

const SUBTITLE_LENGTH = 80;

/** Deleted notes and timeline entries (12.12). */
@Injectable()
export class ActivityTrashProvider extends EntityTrashProvider<Activity> {
  readonly type = 'activity';
  readonly packageKey = PackageKey.CORE;
  protected readonly parents = {
    contact: (contactId: string) => ({ contactId }),
  };

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Activity) orm: Repository<Activity>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Activity): { title: string; subtitle: string | null } {
    return {
      title: row.subject ?? row.type,
      subtitle: row.body?.slice(0, SUBTITLE_LENGTH) ?? null,
    };
  }
}
