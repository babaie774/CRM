import { PackageKey } from '@modules/base/auth/domain/enum';
import {
  CAMPAIGN_LOOKUP_PORT,
  CAMPAIGN_TOUCH_PORT,
  CampaignLookupPort,
  CampaignTouchPort,
} from '@modules/campaign/use-case/port';
import { LEAD_SAVED_EVENT, LeadSavedEvent } from '@modules/lead/domain/event';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
  LeadSnapshot,
} from '@modules/lead/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { LeadRouterService } from './lead-router.service';

/**
 * After a lead is saved: link it to the campaign its utm_campaign names
 * (02.09), route it if new, score it, then keep how the contact came in
 * as a touch (25.08). A failure here is
 * logged and never blocks saving the lead.
 */
@Injectable()
export class LeadRoutingListener {
  private readonly logger = new Logger(LeadRoutingListener.name);

  constructor(
    private readonly router: LeadRouterService,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    @Inject(CAMPAIGN_LOOKUP_PORT)
    private readonly campaigns: CampaignLookupPort,
    @Inject(CAMPAIGN_TOUCH_PORT) private readonly touches: CampaignTouchPort
  ) {}

  @OnEvent(LEAD_SAVED_EVENT, { async: true, promisify: true })
  async onLeadSaved(event: LeadSavedEvent): Promise<void> {
    try {
      const access = await this.tenants.findAccessById(event.tenantId);
      if (!access?.packages.includes(PackageKey.MARKETING)) return;
      const lead = await this.leads.findSnapshot(event.leadId);
      if (!lead) return;
      if (event.isNew) {
        await this.linkCampaign(lead);
        const ownerUserId = await this.router.route(lead);
        if (ownerUserId) lead.ownerUserId = ownerUserId;
      }
      await this.router.score(lead);
      await this.touches.recordLeadTouch({
        leadId: lead.id,
        contactId: lead.contactId,
        campaignId: lead.campaignId,
        referrerContactId: lead.referrerContactId,
        source: lead.source,
      });
    } catch (error: unknown) {
      this.logger.error(
        `Routing failed for lead ${event.leadId}`,
        error instanceof Error ? error.stack : String(error)
      );
    }
  }

  private async linkCampaign(lead: LeadSnapshot): Promise<void> {
    if (lead.campaignId || !lead.utmCampaign) return;
    const campaignId = await this.campaigns.findIdByUtm(lead.utmCampaign);
    if (!campaignId) return;
    await this.leads.setCampaign(lead.id, campaignId);
    lead.campaignId = campaignId;
  }
}
