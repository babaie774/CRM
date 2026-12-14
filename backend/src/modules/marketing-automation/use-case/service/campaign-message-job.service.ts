import { PackageKey } from '@modules/base/auth/domain/enum';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  MAX_MESSAGE_RECIPIENTS,
  MESSAGE_CLAIM_BATCH,
  MESSAGE_RELATED_TYPE,
} from '../../domain/constant';
import { CampaignMessage } from '../../domain/entity';
import { CampaignMessageStatus, MessageVariant } from '../../domain/enum';
import {
  CAMPAIGN_MESSAGE_REPOSITORY_TOKEN,
  CampaignMessageRepositoryPort,
  MARKETING_QUERY_REPOSITORY_TOKEN,
  MarketingQueryRepositoryPort,
  SEGMENT_REPOSITORY_TOKEN,
  SegmentRepositoryPort,
} from '../../domain/interface';
import { variantFor } from '../../domain/util';

/**
 * Worker side of campaign messages: at the set time, picks the group's
 * reachable contacts (consent, not blocked: 27.10), splits them into A and
 * B, and sends each one its SMS.
 */
@Injectable()
export class CampaignMessageJobService {
  private readonly logger = new Logger(CampaignMessageJobService.name);

  constructor(
    @Inject(CAMPAIGN_MESSAGE_REPOSITORY_TOKEN)
    private readonly messages: CampaignMessageRepositoryPort,
    @Inject(SEGMENT_REPOSITORY_TOKEN)
    private readonly segments: SegmentRepositoryPort,
    @Inject(MARKETING_QUERY_REPOSITORY_TOKEN)
    private readonly queries: MarketingQueryRepositoryPort,
    @Inject(MESSAGE_SENDER_PORT) private readonly sender: MessageSenderPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService
  ) {}

  async sendDue(): Promise<number> {
    const due = await this.messages.claimDue(MESSAGE_CLAIM_BATCH);
    let sent = 0;
    for (const item of due) {
      sent += await this.context
        .runAsTenantSystem(item.tenantId, () => this.send(item.id))
        .catch((error: unknown) => {
          this.logger.error(
            `Campaign message ${item.id} failed`,
            error instanceof Error ? error.stack : String(error)
          );
          return 0;
        });
    }
    return sent;
  }

  private async send(id: string): Promise<number> {
    const message = await this.messages.findById(id);
    if (!message) return 0;
    const segment = await this.segments.findById(message.segmentId);
    if (!segment || !(await this.hasMarketing(message.tenantId))) {
      await this.messages.setStatus(id, CampaignMessageStatus.CANCELLED);
      return 0;
    }
    const contactIds = await this.queries.findReachable(
      segment.conditions,
      MAX_MESSAGE_RECIPIENTS
    );
    const recipients = contactIds.map((contactId, index) => ({
      contactId,
      variant: message.variantTemplateId
        ? variantFor(index, contactIds.length, message.variantPercent)
        : MessageVariant.A,
    }));
    await this.messages.addRecipients(id, recipients);
    let sent = 0;
    for (const recipient of recipients) {
      if (await this.sendOne(message, recipient.contactId, recipient.variant)) {
        sent++;
      }
    }
    await this.messages.setStatus(id, CampaignMessageStatus.SENT);
    return sent;
  }

  /** One failed SMS is logged and does not stop the rest. */
  private async sendOne(
    message: CampaignMessage,
    contactId: string,
    variant: MessageVariant
  ): Promise<boolean> {
    try {
      const info = await this.contacts.findMessagingInfo(contactId);
      if (!info?.phone || info.isDoNotContact) return false;
      await this.sender.sendSms({
        contactId,
        templateId:
          variant === MessageVariant.B && message.variantTemplateId
            ? message.variantTemplateId
            : message.templateId,
        relatedType: MESSAGE_RELATED_TYPE,
        relatedId: message.id,
      });
      await this.messages.markSent(message.id, contactId);
      return true;
    } catch (error: unknown) {
      this.logger.warn(
        `SMS of campaign message ${message.id} failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      return false;
    }
  }

  private async hasMarketing(tenantId: string): Promise<boolean> {
    const access = await this.tenants.findAccessById(tenantId);
    return !!access?.isActive && access.packages.includes(PackageKey.MARKETING);
  }
}
