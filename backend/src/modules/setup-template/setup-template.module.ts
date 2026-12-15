import { TenantStoreRepository } from '@modules/base/repository/infra/repository';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GuideDismissal, SetupInstall } from './domain/entity';
import {
  SETUP_STORE_PORT,
  START_COUNTS_REPOSITORY_TOKEN,
} from './domain/interface';
import { StartCountsRepository } from './infra/repository';
import { SetupTemplateController } from './presentation/controller';
import { SETUP_INSTALL_PORT } from './use-case/port';
import {
  GettingStartedService,
  GuideService,
  SetupInstallAdapter,
  SetupTemplateService,
} from './use-case/service';

/**
 * Core: ready-made setups per business with sample data (11.10, 11.13,
 * 23.01, 23.05), the getting-started checklist (15.15) and page guides
 * (15.10). Each module adds its part through the base setup registry.
 */
@Module({
  imports: [TypeOrmModule.forFeature([SetupInstall, GuideDismissal])],
  controllers: [SetupTemplateController],
  providers: [
    TenantStoreRepository,
    { provide: SETUP_STORE_PORT, useExisting: TenantStoreRepository },
    StartCountsRepository,
    {
      provide: START_COUNTS_REPOSITORY_TOKEN,
      useExisting: StartCountsRepository,
    },
    SetupTemplateService,
    GettingStartedService,
    GuideService,
    SetupInstallAdapter,
    { provide: SETUP_INSTALL_PORT, useExisting: SetupInstallAdapter },
  ],
  exports: [SETUP_INSTALL_PORT],
})
export class SetupTemplateModule {}
