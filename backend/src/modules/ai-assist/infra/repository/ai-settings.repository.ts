import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AiSettings } from '../../domain/entity';
import { AiSettingsRepositoryPort } from '../../domain/interface';

@Injectable()
export class AiSettingsRepository implements AiSettingsRepositoryPort {
  private readonly scoped: TenantScopedRepository<AiSettings>;

  constructor(
    @InjectRepository(AiSettings) orm: Repository<AiSettings>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<AiSettings | null> {
    return this.scoped.orm.findOne({ where: this.scoped.scopedWhere({}) });
  }

  /** The API key is not selected by default; only the model call reads it. */
  findWithKey(): Promise<AiSettings | null> {
    return this.scoped.scopedQuery('s').addSelect('s.apiKey').getOne();
  }

  create(values: Partial<AiSettings>): Promise<AiSettings> {
    return this.scoped.create(values);
  }

  save(row: AiSettings): Promise<AiSettings> {
    return this.scoped.save(row);
  }
}
