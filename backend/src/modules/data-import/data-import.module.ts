import { TenantStoreRepository } from '@modules/base/repository/infra/repository';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ImportJob } from './domain/entity';
import {
  IMPORT_ROWS_REPOSITORY_TOKEN,
  IMPORT_STORE_PORT,
} from './domain/interface';
import { ImportRowsRepository } from './infra/repository';
import { DataImportController } from './presentation/controller';
import { DataImportService } from './use-case/service';

/**
 * Core: brings contacts, deals, invoices and history over from Didar,
 * Payamgostar or Excel (01.13, 16.07). What a file can go into is
 * registered by each module in the base import registry.
 */
@Module({
  imports: [TypeOrmModule.forFeature([ImportJob])],
  controllers: [DataImportController],
  providers: [
    TenantStoreRepository,
    { provide: IMPORT_STORE_PORT, useExisting: TenantStoreRepository },
    ImportRowsRepository,
    {
      provide: IMPORT_ROWS_REPOSITORY_TOKEN,
      useExisting: ImportRowsRepository,
    },
    DataImportService,
  ],
})
export class DataImportModule {}
