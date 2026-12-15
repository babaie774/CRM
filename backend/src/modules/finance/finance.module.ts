import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { InvoiceModule } from '@modules/invoice';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  FinanceSettings,
  PayLink,
  RecurringContract,
  TaxSubmission,
} from './domain/entity';
import {
  CONTRACT_REPOSITORY_TOKEN,
  FINANCE_SETTINGS_REPOSITORY_TOKEN,
  FINANCE_TENANT_REPOSITORY_TOKEN,
  PAY_LINK_REPOSITORY_TOKEN,
  PUBLIC_PAY_LINK_REPOSITORY_TOKEN,
  TAX_GATEWAY_PORT,
  TAX_SUBMISSION_REPOSITORY_TOKEN,
} from './domain/interface';
import { HttpJsonTaxGateway } from './infra/gateway';
import {
  ContractRepository,
  FinanceSettingsRepository,
  FinanceTenantRepository,
  PayLinkRepository,
  PublicPayLinkRepository,
  TaxSubmissionRepository,
} from './infra/repository';
import {
  ContractController,
  FinanceSettingsController,
  PayLinkController,
  PublicPayController,
  TaxController,
} from './presentation/controller';
import { FinanceJob } from './presentation/job';
import {
  ContractRunService,
  ContractService,
  FinanceSettingsService,
  PayLinkService,
  PublicPayService,
  TaxSubmissionService,
} from './use-case/service';

/** Finance extras of the standard package: section 18.15 to 18.18. */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      FinanceSettings,
      PayLink,
      RecurringContract,
      TaxSubmission,
    ]),
    CommunicationModule,
    ContactModule,
    InvoiceModule,
    TenantModule,
  ],
  controllers: [
    FinanceSettingsController,
    PayLinkController,
    PublicPayController,
    ContractController,
    TaxController,
  ],
  providers: [
    FinanceSettingsService,
    PayLinkService,
    PublicPayService,
    ContractService,
    ContractRunService,
    TaxSubmissionService,
    FinanceJob,
    FinanceSettingsRepository,
    PayLinkRepository,
    PublicPayLinkRepository,
    ContractRepository,
    TaxSubmissionRepository,
    FinanceTenantRepository,
    HttpJsonTaxGateway,
    {
      provide: FINANCE_SETTINGS_REPOSITORY_TOKEN,
      useExisting: FinanceSettingsRepository,
    },
    { provide: PAY_LINK_REPOSITORY_TOKEN, useExisting: PayLinkRepository },
    {
      provide: PUBLIC_PAY_LINK_REPOSITORY_TOKEN,
      useExisting: PublicPayLinkRepository,
    },
    { provide: CONTRACT_REPOSITORY_TOKEN, useExisting: ContractRepository },
    {
      provide: TAX_SUBMISSION_REPOSITORY_TOKEN,
      useExisting: TaxSubmissionRepository,
    },
    {
      provide: FINANCE_TENANT_REPOSITORY_TOKEN,
      useExisting: FinanceTenantRepository,
    },
    { provide: TAX_GATEWAY_PORT, useExisting: HttpJsonTaxGateway },
  ],
})
export class FinanceModule {}
