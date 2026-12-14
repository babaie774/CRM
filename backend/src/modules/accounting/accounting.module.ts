import { AutomationModule } from '@modules/automation';
import { ContactModule } from '@modules/contact';
import { InvoiceModule } from '@modules/invoice';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  AccountingConnection,
  AccountingMapping,
  AccountingSyncItem,
} from './domain/entity';
import {
  ACCOUNTING_CONNECTION_REPOSITORY_TOKEN,
  ACCOUNTING_CONNECTORS_TOKEN,
  ACCOUNTING_MAPPING_REPOSITORY_TOKEN,
  ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN,
  ACCOUNTING_TENANT_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  FileAccountingGateway,
  HttpJsonAccountingGateway,
} from './infra/gateway';
import {
  AccountingConnectionRepository,
  AccountingMappingRepository,
  AccountingSyncItemRepository,
  AccountingTenantRepository,
} from './infra/repository';
import {
  AccountingController,
  AccountingFileController,
} from './presentation/controller';
import { AccountingPullJob } from './presentation/job';
import {
  AccountingConnectionService,
  AccountingExportService,
  AccountingMappingService,
  AccountingOutboxListener,
  AccountingPresetService,
  AccountingPullHandler,
  AccountingPushHandler,
  AccountingPushService,
  AccountingReportService,
  AccountingSettlementService,
} from './use-case/service';

/** Accounting software link, part of the standard package (section 26). */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccountingConnection,
      AccountingMapping,
      AccountingSyncItem,
    ]),
    AutomationModule,
    ContactModule,
    InvoiceModule,
  ],
  controllers: [AccountingController, AccountingFileController],
  providers: [
    AccountingConnectionService,
    AccountingMappingService,
    AccountingPushService,
    AccountingSettlementService,
    AccountingReportService,
    AccountingExportService,
    AccountingPresetService,
    AccountingOutboxListener,
    AccountingPushHandler,
    AccountingPullHandler,
    AccountingPullJob,
    AccountingConnectionRepository,
    AccountingMappingRepository,
    AccountingSyncItemRepository,
    AccountingTenantRepository,
    HttpJsonAccountingGateway,
    FileAccountingGateway,
    {
      provide: ACCOUNTING_CONNECTION_REPOSITORY_TOKEN,
      useExisting: AccountingConnectionRepository,
    },
    {
      provide: ACCOUNTING_MAPPING_REPOSITORY_TOKEN,
      useExisting: AccountingMappingRepository,
    },
    {
      provide: ACCOUNTING_SYNC_ITEM_REPOSITORY_TOKEN,
      useExisting: AccountingSyncItemRepository,
    },
    {
      provide: ACCOUNTING_TENANT_REPOSITORY_TOKEN,
      useExisting: AccountingTenantRepository,
    },
    {
      provide: ACCOUNTING_CONNECTORS_TOKEN,
      useFactory: (
        http: HttpJsonAccountingGateway,
        file: FileAccountingGateway
      ) => [http, file],
      inject: [HttpJsonAccountingGateway, FileAccountingGateway],
    },
  ],
})
export class AccountingModule {}
