import { CatalogModule } from '@modules/catalog';
import { ContactModule } from '@modules/contact';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  DocumentSequence,
  Installment,
  Invoice,
  InvoiceItem,
  Payment,
  PaymentAllocation,
} from './domain/entity';
import {
  INSTALLMENT_REPOSITORY_TOKEN,
  INVOICE_REPOSITORY_TOKEN,
  PAYMENT_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  InstallmentRepository,
  InvoiceRepository,
  PaymentRepository,
} from './infra/repository';
import {
  InvoiceController,
  PaymentController,
} from './presentation/controller';
import { InstallmentReminderJob } from './presentation/job';
import { INVOICE_DRAFT_PORT } from './use-case/port';
import {
  InstallmentAlertService,
  InstallmentService,
  InvoiceDraftService,
  InvoiceSearchProvider,
  InvoiceService,
  PaymentService,
} from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Invoice,
      InvoiceItem,
      Payment,
      PaymentAllocation,
      Installment,
      DocumentSequence,
    ]),
    ContactModule,
    CatalogModule,
    NotificationModule,
  ],
  controllers: [InvoiceController, PaymentController],
  providers: [
    InvoiceService,
    PaymentService,
    InstallmentService,
    InstallmentAlertService,
    InstallmentReminderJob,
    InvoiceSearchProvider,
    InvoiceDraftService,
    { provide: INVOICE_DRAFT_PORT, useExisting: InvoiceDraftService },
    InvoiceRepository,
    PaymentRepository,
    InstallmentRepository,
    { provide: INVOICE_REPOSITORY_TOKEN, useExisting: InvoiceRepository },
    { provide: PAYMENT_REPOSITORY_TOKEN, useExisting: PaymentRepository },
    {
      provide: INSTALLMENT_REPOSITORY_TOKEN,
      useExisting: InstallmentRepository,
    },
  ],
  exports: [INVOICE_DRAFT_PORT],
})
export class InvoiceModule {}
