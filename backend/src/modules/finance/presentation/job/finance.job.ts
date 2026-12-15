import { todayDateOnly } from '@modules/base/core/domain/util';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { FINANCE_CONTRACT_CRON, FINANCE_TAX_CRON } from '../../domain/constant';
import {
  FINANCE_TENANT_REPOSITORY_TOKEN,
  FinanceTenantRepositoryPort,
} from '../../domain/interface';
import {
  ContractRunService,
  TaxSubmissionService,
} from '../../use-case/service';

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Runs only in the worker: contract invoices daily, tax results every 30 minutes. */
@Injectable()
export class FinanceJob {
  private readonly logger = new Logger(FinanceJob.name);

  constructor(
    @Inject(FINANCE_TENANT_REPOSITORY_TOKEN)
    private readonly tenants: FinanceTenantRepositoryPort,
    private readonly contracts: ContractRunService,
    private readonly tax: TaxSubmissionService,
    private readonly context: RequestContextService
  ) {}

  @Cron(FINANCE_CONTRACT_CRON, { name: 'finance-contracts' })
  async invoiceContracts(today = todayDateOnly()): Promise<void> {
    for (const tenantId of await this.tenants.findTenantsWithDueContracts(
      today
    )) {
      await this.context
        .runAsTenantSystem(tenantId, () => this.contracts.runDue(today))
        .catch((error: unknown) =>
          this.logger.error(
            `Contract run failed for tenant ${tenantId}: ${errorText(error)}`
          )
        );
    }
  }

  @Cron(FINANCE_TAX_CRON, { name: 'finance-tax' })
  async checkTax(): Promise<void> {
    for (const tenantId of await this.tenants.findTenantsWithPendingTax()) {
      await this.context
        .runAsTenantSystem(tenantId, () => this.tax.checkPending())
        .catch((error: unknown) =>
          this.logger.error(
            `Tax check failed for tenant ${tenantId}: ${errorText(error)}`
          )
        );
    }
  }
}
