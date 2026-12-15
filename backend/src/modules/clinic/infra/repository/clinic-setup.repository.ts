import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';

import {
  ClinicMember,
  ClinicService,
  ClinicSettings,
} from '../../domain/entity';
import { ClinicSetupRepositoryPort } from '../../domain/interface';

@Injectable()
export class ClinicSetupRepository implements ClinicSetupRepositoryPort {
  private readonly settings: TenantScopedRepository<ClinicSettings>;
  private readonly members: TenantScopedRepository<ClinicMember>;
  private readonly services: TenantScopedRepository<ClinicService>;

  constructor(
    @InjectRepository(ClinicSettings) settings: Repository<ClinicSettings>,
    @InjectRepository(ClinicMember) members: Repository<ClinicMember>,
    @InjectRepository(ClinicService) services: Repository<ClinicService>,
    context: RequestContextService
  ) {
    this.settings = new TenantScopedRepository(settings, context);
    this.members = new TenantScopedRepository(members, context);
    this.services = new TenantScopedRepository(services, context);
  }

  findSettings(): Promise<ClinicSettings | null> {
    return this.settings.orm.findOne({ where: this.settings.scopedWhere() });
  }

  async upsertSettings(
    values: Partial<ClinicSettings>
  ): Promise<ClinicSettings> {
    const current = await this.findSettings();
    if (!current) return this.settings.create(values);
    return this.settings.save(Object.assign(current, values));
  }

  listMembers(): Promise<ClinicMember[]> {
    return this.members.orm.find({
      where: this.members.scopedWhere(),
      order: { role: 'ASC', createdAt: 'ASC' },
    });
  }

  findMember(userId: string): Promise<ClinicMember | null> {
    return this.members.orm.findOne({
      where: this.members.scopedWhere({ userId }),
    });
  }

  async saveMember(values: Partial<ClinicMember>): Promise<ClinicMember> {
    const current = values.userId ? await this.findMember(values.userId) : null;
    if (!current) return this.members.create(values);
    return this.members.save(Object.assign(current, values));
  }

  async removeMember(userId: string): Promise<void> {
    const current = await this.findMember(userId);
    if (current) await this.members.orm.delete({ id: current.id });
  }

  listServices(isActiveOnly: boolean): Promise<ClinicService[]> {
    return this.services.orm.find({
      where: this.services.scopedWhere(isActiveOnly ? { isActive: true } : {}),
      order: { name: 'ASC' },
    });
  }

  findService(id: string): Promise<ClinicService | null> {
    return this.services.findById(id);
  }

  async saveService(values: Partial<ClinicService>): Promise<ClinicService> {
    const current = values.id ? await this.services.findById(values.id) : null;
    if (!current)
      return this.services.create(values as DeepPartial<ClinicService>);
    return this.services.save(Object.assign(current, values));
  }
}
