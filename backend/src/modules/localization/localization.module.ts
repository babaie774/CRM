import { TenantStoreRepository } from '@modules/base/repository/infra/repository';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LocaleSettings, UserLocale } from './domain/entity';
import { LOCALIZATION_STORE_PORT } from './domain/interface';
import { LocalizationController } from './presentation/controller';
import { LocalizationService } from './use-case/service';

/** Core: language, time zone, calendar and currency per organization and per user (23.10). */
@Module({
  imports: [TypeOrmModule.forFeature([LocaleSettings, UserLocale])],
  controllers: [LocalizationController],
  providers: [
    TenantStoreRepository,
    { provide: LOCALIZATION_STORE_PORT, useExisting: TenantStoreRepository },
    LocalizationService,
  ],
})
export class LocalizationModule {}
