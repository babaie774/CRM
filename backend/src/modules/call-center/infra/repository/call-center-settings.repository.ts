import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';

import { CallCenterSettings } from '../../domain/entity';
import { CallCenterSettingsRepositoryPort } from '../../domain/interface';

@Injectable()
export class CallCenterSettingsRepository implements CallCenterSettingsRepositoryPort {
  private readonly scoped: TenantScopedRepository<CallCenterSettings>;

  constructor(
    @InjectRepository(CallCenterSettings)
    orm: Repository<CallCenterSettings>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  find(): Promise<CallCenterSettings | null> {
    return this.scoped.orm.findOne({ where: this.scoped.scopedWhere() });
  }

  findWithSecret(): Promise<CallCenterSettings | null> {
    return this.scoped.orm
      .createQueryBuilder('settings')
      .addSelect('settings.dialerToken')
      .where('settings.tenant_id = :tenantId', {
        tenantId: this.scoped.tenantId(),
      })
      .getOne();
  }

  findByToken(token: string): Promise<CallCenterSettings | null> {
    return this.scoped.orm.findOne({ where: { webhookToken: token } });
  }

  create(values: Partial<CallCenterSettings>): Promise<CallCenterSettings> {
    return this.scoped.create(values);
  }

  save(row: CallCenterSettings): Promise<CallCenterSettings> {
    return this.scoped.save(row);
  }

  findAllWithRetention(): Promise<CallCenterSettings[]> {
    return this.scoped.orm.find({
      where: { recordingRetentionDays: Not(IsNull()) },
    });
  }
}
