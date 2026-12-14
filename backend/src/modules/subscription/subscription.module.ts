import { CommunicationModule } from '@modules/communication';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';
import { SetupTemplateModule } from '@modules/setup-template';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  Subscription,
  SubscriptionInvoice,
  SubscriptionPlan,
} from './domain/entity';
import {
  CUSTOMER_READER_TOKEN,
  PAYMENT_GATEWAY_PORT,
  SUBSCRIPTION_INVOICE_REPOSITORY_TOKEN,
  SUBSCRIPTION_PLAN_REPOSITORY_TOKEN,
  SUBSCRIPTION_REPOSITORY_TOKEN,
} from './domain/interface';
import { ZarinpalPaymentGateway } from './infra/gateway';
import {
  CustomerReader,
  SubscriptionInvoiceRepository,
  SubscriptionPlanRepository,
  SubscriptionRepository,
} from './infra/repository';
import {
  PublicBillingController,
  TenantSubscriptionController,
  VendorCustomerController,
  VendorPlanController,
} from './presentation/controller';
import { SubscriptionJob } from './presentation/job';
import { SupportRequestListener } from './presentation/listener';
import {
  CustomerService,
  SubscriptionBillingService,
  SubscriptionLifecycleService,
  SubscriptionPlanService,
  SubscriptionRunService,
  TenantAlertService,
  TenantSubscriptionService,
} from './use-case/service';

/**
 * Vendor admin panel and subscriptions (section 29, 16.02, 16.12):
 * plans, trials, invoices and online payment, the customer list and the
 * daily billing job. Platform tables; tenant routes read only their own row.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      SubscriptionPlan,
      Subscription,
      SubscriptionInvoice,
    ]),
    TenantModule,
    IdentityModule,
    CommunicationModule,
    NotificationModule,
    SetupTemplateModule,
  ],
  controllers: [
    VendorPlanController,
    VendorCustomerController,
    TenantSubscriptionController,
    PublicBillingController,
  ],
  providers: [
    SubscriptionPlanService,
    SubscriptionLifecycleService,
    SubscriptionBillingService,
    SubscriptionRunService,
    CustomerService,
    TenantSubscriptionService,
    TenantAlertService,
    SubscriptionJob,
    SupportRequestListener,
    SubscriptionPlanRepository,
    SubscriptionRepository,
    SubscriptionInvoiceRepository,
    CustomerReader,
    ZarinpalPaymentGateway,
    {
      provide: SUBSCRIPTION_PLAN_REPOSITORY_TOKEN,
      useExisting: SubscriptionPlanRepository,
    },
    {
      provide: SUBSCRIPTION_REPOSITORY_TOKEN,
      useExisting: SubscriptionRepository,
    },
    {
      provide: SUBSCRIPTION_INVOICE_REPOSITORY_TOKEN,
      useExisting: SubscriptionInvoiceRepository,
    },
    { provide: CUSTOMER_READER_TOKEN, useExisting: CustomerReader },
    { provide: PAYMENT_GATEWAY_PORT, useExisting: ZarinpalPaymentGateway },
  ],
})
export class SubscriptionModule {}
