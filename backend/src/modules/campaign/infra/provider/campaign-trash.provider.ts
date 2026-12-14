import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { EntityTrashProvider } from '@modules/base/trash/infra/provider';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Campaign } from '../../domain/entity';

/** Deleted campaigns (12.12). */
@Injectable()
export class CampaignTrashProvider extends EntityTrashProvider<Campaign> {
  readonly type = 'campaign';
  readonly packageKey = PackageKey.MARKETING;

  constructor(
    registry: TrashRegistryService,
    @InjectRepository(Campaign) orm: Repository<Campaign>,
    context: RequestContextService
  ) {
    super(registry, orm, context);
  }

  protected toItem(row: Campaign): { title: string; subtitle: string | null } {
    return { title: row.name, subtitle: row.utmCampaign };
  }
}
