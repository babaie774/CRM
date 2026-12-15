import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { EducationSettings } from '../../domain/entity';
import { EducationSettingsRepositoryPort } from '../../domain/interface';

@Injectable()
export class EducationSettingsRepository implements EducationSettingsRepositoryPort {
  private readonly scoped: TenantScopedRepository<EducationSettings>;

  constructor(
    @InjectRepository(EducationSettings) orm: Repository<EducationSettings>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<EducationSettings | null> {
    return this.scoped.orm.findOne({ where: this.scoped.scopedWhere() });
  }

  async upsert(values: Partial<EducationSettings>): Promise<EducationSettings> {
    const current = await this.find();
    if (!current) return this.scoped.create(values);
    return this.scoped.save(Object.assign(current, values));
  }
}
