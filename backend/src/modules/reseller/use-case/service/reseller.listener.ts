import { PackageKey } from '@modules/base/auth/domain/enum';
import { LEAD_SAVED_EVENT, LeadSavedEvent } from '@modules/lead/domain/event';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { Reseller, ResellerCustomer } from '../../domain/entity';
import { RESELLER_STORE_PORT, ResellerStorePort } from '../../domain/interface';

import { ResellerService } from './reseller.service';

/**
 * A lead referred by an active reseller becomes that reseller's customer,
 * unless the customer already has one (25.10). Never blocks the lead.
 */
@Injectable()
export class ResellerListener {
  private readonly logger = new Logger(ResellerListener.name);

  constructor(
    @Inject(RESELLER_STORE_PORT) private readonly store: ResellerStorePort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly resellers: ResellerService
  ) {}

  @OnEvent(LEAD_SAVED_EVENT, { async: true, promisify: true })
  async onLeadSaved(event: LeadSavedEvent): Promise<void> {
    try {
      const access = await this.tenants.findAccessById(event.tenantId);
      if (!access?.packages.includes(PackageKey.MARKETING)) return;
      const lead = await this.leads.findSnapshot(event.leadId);
      if (!lead?.referrerContactId) return;
      const reseller = await this.store
        .of(Reseller)
        .findOne({ contactId: lead.referrerContactId, isActive: true });
      if (!reseller || reseller.contactId === lead.contactId) return;
      const taken = await this.store
        .of(ResellerCustomer)
        .findOne({ contactId: lead.contactId });
      if (taken) return;
      await this.resellers.place(reseller, lead.contactId);
    } catch (error: unknown) {
      this.logger.error(
        `Reseller link failed for lead ${event.leadId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }
}
