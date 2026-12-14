import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { CAMPAIGN_REFERRER_LIMIT } from '../../domain/constant';
import { ReferrerResponseDto } from '../dto';

/** Who brings in leads and customers by referral (08.14). */
@Injectable()
export class CampaignReferrerService {
  constructor(
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort
  ) {}

  async findTop(): Promise<ReferrerResponseDto[]> {
    const rows = await this.leads.countByReferrers(CAMPAIGN_REFERRER_LIMIT);
    const names = await this.contacts.findNames(
      rows.map(row => row.referrerContactId)
    );
    return rows.map(row => ({
      contactId: row.referrerContactId,
      contactName: names.get(row.referrerContactId) ?? null,
      leads: row.total,
      customers: row.converted,
    }));
  }
}
