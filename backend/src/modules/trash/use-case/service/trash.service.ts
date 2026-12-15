import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { TrashItem, TrashProvider } from '@modules/base/trash/domain/interface';
import { TrashRegistryService } from '@modules/base/trash/use-case/service';

import { Injectable } from '@nestjs/common';

import { TRASH_MESSAGES, TRASH_RETENTION_DAYS } from '../../domain/constant';
import {
  TrashItemResponseDto,
  TrashListQueryRequestDto,
  TrashTypeResponseDto,
} from '../dto';

const MS_IN_DAY = 86_400_000;
const RETENTION_MS = TRASH_RETENTION_DAYS * MS_IN_DAY;
const COUNT_PAGE = { page: 1, limit: 1 };

const toResponse = (item: TrashItem): TrashItemResponseDto => ({
  type: item.type,
  id: item.id,
  title: item.title,
  subtitle: item.subtitle,
  deletedAt: item.deletedAt.toISOString(),
  purgeAt: new Date(item.deletedAt.getTime() + RETENTION_MS).toISOString(),
});

/** The tenant's recycle bin over every module that registered one (12.12). */
@Injectable()
export class TrashService {
  constructor(
    private readonly registry: TrashRegistryService,
    private readonly context: RequestContextService
  ) {}

  async types(): Promise<TrashTypeResponseDto[]> {
    const providers = this.registry.allowed(this.context.getActor().packages);
    return Promise.all(
      providers.map(async provider => ({
        type: provider.type,
        count: (await provider.list(COUNT_PAGE.page, COUNT_PAGE.limit)).total,
      }))
    );
  }

  async list(
    query: TrashListQueryRequestDto
  ): Promise<Page<TrashItemResponseDto>> {
    const result = await this.provider(query.type).list(
      query.page,
      query.limit
    );
    return {
      items: result.items.map(toResponse),
      total: result.total,
      page: query.page,
      limit: query.limit,
    };
  }

  async restore(type: string, id: string): Promise<void> {
    const isRestored = await this.provider(type).restore(id);
    if (!isRestored) throw AppException.notFound(TRASH_MESSAGES.NOT_FOUND);
  }

  private provider(type: string): TrashProvider {
    const provider = this.registry.find(type, this.context.getActor().packages);
    if (!provider) throw AppException.badRequest(TRASH_MESSAGES.UNKNOWN_TYPE);
    return provider;
  }
}
