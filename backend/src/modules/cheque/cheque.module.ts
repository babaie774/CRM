import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';
import { InvoiceModule } from '@modules/invoice';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Cheque, ChequeEvent } from './domain/entity';
import {
  CHEQUE_JOB_REPOSITORY_TOKEN,
  CHEQUE_REPOSITORY_TOKEN,
  CHEQUE_STORE_PORT,
} from './domain/interface';
import { ChequeTrashProvider } from './infra/provider';
import { ChequeJobRepository, ChequeRepository } from './infra/repository';
import { ChequeController } from './presentation/controller';
import { ChequeReminderJob } from './presentation/job';
import { ChequeAlertService, ChequeService } from './use-case/service';

/** Core: received and paid cheques with Sayad numbers, status and reminders (18.19). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Cheque, ChequeEvent]),
    ContactModule,
    InvoiceModule,
    NotificationModule,
  ],
  controllers: [ChequeController],
  providers: [
    TenantStoreRepository,
    { provide: CHEQUE_STORE_PORT, useExisting: TenantStoreRepository },
    ChequeRepository,
    { provide: CHEQUE_REPOSITORY_TOKEN, useExisting: ChequeRepository },
    ChequeJobRepository,
    { provide: CHEQUE_JOB_REPOSITORY_TOKEN, useExisting: ChequeJobRepository },
    ChequeService,
    ChequeAlertService,
    ChequeReminderJob,
    ChequeTrashProvider,
  ],
})
export class ChequeModule {}
