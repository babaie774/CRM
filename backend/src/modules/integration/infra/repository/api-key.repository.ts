import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ApiKey } from '../../domain/entity';
import {
  ApiKeyLookupRepositoryPort,
  ApiKeyRepositoryPort,
} from '../../domain/interface';

@Injectable()
export class ApiKeyRepository implements ApiKeyRepositoryPort {
  private readonly scoped: TenantScopedRepository<ApiKey>;

  constructor(
    @InjectRepository(ApiKey) orm: Repository<ApiKey>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  findAll(): Promise<ApiKey[]> {
    return this.scoped.orm.find({
      where: this.scoped.scopedWhere(),
      order: { createdAt: 'DESC' },
    });
  }

  countActive(now: Date): Promise<number> {
    return this.scoped
      .scopedQuery('key')
      .andWhere('key.revokedAt IS NULL')
      .andWhere('(key.expiresAt IS NULL OR key.expiresAt > :now)', { now })
      .getCount();
  }

  findById(id: string): Promise<ApiKey | null> {
    return this.scoped.findById(id);
  }

  create(values: Partial<ApiKey>): Promise<ApiKey> {
    return this.scoped.create(values);
  }

  save(key: ApiKey): Promise<ApiKey> {
    return this.scoped.save(key);
  }
}

/** Finds a key by its hash before any tenant is known. Never lists keys. */
@Injectable()
export class ApiKeyLookupRepository implements ApiKeyLookupRepositoryPort {
  constructor(
    @InjectRepository(ApiKey) private readonly orm: Repository<ApiKey>
  ) {}

  findByHash(hash: string): Promise<ApiKey | null> {
    return this.orm.findOne({ where: { keyHash: hash } });
  }

  async touch(id: string, at: Date): Promise<void> {
    await this.orm.update({ id }, { lastUsedAt: at });
  }
}
