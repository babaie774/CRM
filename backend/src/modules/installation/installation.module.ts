import { IdentityModule } from '@modules/identity';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { InstallationLicense, ModuleActivation } from './domain/entity';
import { LICENSE_REPOSITORY_TOKEN } from './domain/interface';
import { LicenseRepository } from './infra/repository';
import {
  InstallationController,
  LicenseController,
} from './presentation/controller';
import { InstallationGuard } from './presentation/guard';
import {
  HardwareService,
  LicenseService,
  OnPremSetupService,
} from './use-case/service';

/**
 * Core: cloud or a customer's own server (23.08, 23.09, 23.12–23.14). On a
 * customer's server the license decides the modules and limits, and the
 * vendor panel and billing routes do not exist.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([InstallationLicense, ModuleActivation]),
    TenantModule,
    IdentityModule,
  ],
  controllers: [InstallationController, LicenseController],
  providers: [
    LicenseRepository,
    { provide: LICENSE_REPOSITORY_TOKEN, useExisting: LicenseRepository },
    HardwareService,
    LicenseService,
    OnPremSetupService,
    { provide: APP_GUARD, useClass: InstallationGuard },
  ],
  exports: [LicenseService, OnPremSetupService],
})
export class InstallationModule {}
