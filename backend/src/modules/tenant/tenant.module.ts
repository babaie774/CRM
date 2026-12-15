import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Tenant } from './domain/entity';
import { TENANT_REPOSITORY_TOKEN } from './domain/interface';
import { TenantRepository } from './infra/repository';
import {
  TenantController,
  TenantSupportController,
} from './presentation/controller';
import { TENANT_ADMIN_PORT, TENANT_LOOKUP_PORT } from './use-case/port';
import { TenantService } from './use-case/service';

@Module({
  imports: [TypeOrmModule.forFeature([Tenant])],
  controllers: [TenantController, TenantSupportController],
  providers: [
    TenantService,
    TenantRepository,
    { provide: TENANT_REPOSITORY_TOKEN, useExisting: TenantRepository },
    { provide: TENANT_LOOKUP_PORT, useExisting: TenantService },
    { provide: TENANT_ADMIN_PORT, useExisting: TenantService },
  ],
  exports: [TENANT_LOOKUP_PORT, TENANT_ADMIN_PORT],
})
export class TenantModule {}
