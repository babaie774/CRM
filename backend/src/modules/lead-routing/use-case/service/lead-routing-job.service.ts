import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import { DAY_MS, HOUR_MS } from '../../domain/constant';
import { LeadRoutingSettings } from '../../domain/entity';
import {
  LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN,
  LeadRoutingSettingsRepositoryPort,
} from '../../domain/interface';

/** Worker jobs: reclaim untouched leads (03.07), reopen lost ones (04.12). */
@Injectable()
export class LeadRoutingJobService {
  private readonly logger = new Logger(LeadRoutingJobService.name);

  constructor(
    @Inject(LEAD_ROUTING_SETTINGS_REPOSITORY_TOKEN)
    private readonly settings: LeadRoutingSettingsRepositoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  async reclaim(): Promise<number> {
    return this.forEachTenant(await this.settings.findAllWithReclaim(), row =>
      this.leads.reclaimWaiting(
        new Date(Date.now() - (row.reclaimAfterHours ?? 0) * HOUR_MS)
      )
    );
  }

  async reactivate(): Promise<number> {
    return this.forEachTenant(
      await this.settings.findAllWithReactivation(),
      row =>
        this.leads.reactivateLost(
          new Date(Date.now() - (row.reactivateAfterDays ?? 0) * DAY_MS)
        )
    );
  }

  private async forEachTenant(
    rows: LeadRoutingSettings[],
    work: (row: LeadRoutingSettings) => Promise<number>
  ): Promise<number> {
    let total = 0;
    for (const row of rows) {
      const access = await this.tenants.findAccessById(row.tenantId);
      if (
        !access?.isActive ||
        !access.packages.includes(PackageKey.MARKETING)
      ) {
        continue;
      }
      total += await this.context
        .runAsTenantSystem(row.tenantId, () => work(row))
        .catch((error: unknown) => {
          this.logger.error(
            `Lead job failed for tenant ${row.tenantId}`,
            error instanceof Error ? error.stack : String(error)
          );
          return 0;
        });
    }
    return total;
  }
}
