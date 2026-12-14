import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable } from '@nestjs/common';

import {
  SAVED_FILTER_MAX_PER_SCOPE,
  SEARCH_MESSAGES,
} from '../../domain/constant';
import { SavedFilter } from '../../domain/entity';
import { SavedFilterScope } from '../../domain/enum';
import {
  SAVED_FILTER_REPOSITORY_TOKEN,
  SavedFilterRepositoryPort,
} from '../../domain/interface';
import { cleanFilterQuery } from '../../domain/util';
import { SavedFilterResponseDto, SaveSavedFilterRequestDto } from '../dto';

/** Saved list filters, own or shared with the team (15.04). */
@Injectable()
export class SavedFilterService {
  constructor(
    @Inject(SAVED_FILTER_REPOSITORY_TOKEN)
    private readonly filters: SavedFilterRepositoryPort,
    private readonly context: RequestContextService
  ) {}

  async findVisible(
    scope: SavedFilterScope
  ): Promise<SavedFilterResponseDto[]> {
    const userId = this.context.getUserId();
    const rows = await this.filters.findVisible(scope, userId);
    return rows.map(row => SavedFilterResponseDto.fromEntity(row, userId));
  }

  async create(
    input: SaveSavedFilterRequestDto
  ): Promise<SavedFilterResponseDto> {
    const userId = this.context.getUserId();
    if (
      (await this.filters.countOwned(input.scope, userId)) >=
      SAVED_FILTER_MAX_PER_SCOPE
    ) {
      throw AppException.badRequest(SEARCH_MESSAGES.FILTER_LIMIT);
    }
    const values = await this.prepare(input, null);
    const filter = await this.filters.create({
      ...values,
      ownerUserId: userId,
    });
    return SavedFilterResponseDto.fromEntity(filter, userId);
  }

  async update(
    id: string,
    input: SaveSavedFilterRequestDto
  ): Promise<SavedFilterResponseDto> {
    const filter = await this.getOwn(id);
    Object.assign(filter, await this.prepare(input, id));
    return SavedFilterResponseDto.fromEntity(
      await this.filters.save(filter),
      filter.ownerUserId
    );
  }

  /** The owner, or an OWNER / MANAGER for a shared filter. */
  async remove(id: string): Promise<void> {
    const filter = await this.getVisible(id);
    const actor = this.context.getActor();
    const isManager = TENANT_WIDE_ROLES.includes(actor.role);
    if (filter.ownerUserId !== actor.userId && !isManager) {
      throw AppException.forbidden(SEARCH_MESSAGES.FILTER_NOT_YOURS);
    }
    await this.filters.softDelete(id);
  }

  private async getVisible(id: string): Promise<SavedFilter> {
    const filter = await this.filters.findById(id);
    const userId = this.context.getUserId();
    if (!filter || (!filter.isShared && filter.ownerUserId !== userId)) {
      throw AppException.notFound(SEARCH_MESSAGES.FILTER_NOT_FOUND);
    }
    return filter;
  }

  private async getOwn(id: string): Promise<SavedFilter> {
    const filter = await this.getVisible(id);
    if (filter.ownerUserId !== this.context.getUserId()) {
      throw AppException.forbidden(SEARCH_MESSAGES.FILTER_NOT_YOURS);
    }
    return filter;
  }

  private async prepare(
    input: SaveSavedFilterRequestDto,
    currentId: string | null
  ): Promise<Partial<SavedFilter>> {
    const name = input.name.trim();
    const sameName = await this.filters.findOwnedByName(
      input.scope,
      this.context.getUserId(),
      name
    );
    if (sameName && sameName.id !== currentId) {
      throw AppException.conflict(SEARCH_MESSAGES.FILTER_NAME_TAKEN);
    }
    return {
      scope: input.scope,
      name,
      query: cleanFilterQuery(input.query),
      isShared: input.isShared ?? false,
    };
  }
}
