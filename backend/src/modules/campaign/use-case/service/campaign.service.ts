import { AuditAction } from '@modules/base/audit/domain/enum';
import { AuditService } from '@modules/base/audit/use-case/service';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  LEAD_MANAGEMENT_PORT,
  LeadManagementPort,
} from '@modules/lead/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CAMPAIGN_AUDIT_ENTITY,
  CAMPAIGN_MESSAGES,
  CAMPAIGN_UTM_PATTERN,
} from '../../domain/constant';
import { Campaign } from '../../domain/entity';
import { CampaignStatus } from '../../domain/enum';
import {
  CAMPAIGN_COST_REPOSITORY_TOKEN,
  CAMPAIGN_REPOSITORY_TOKEN,
  CampaignCostRepositoryPort,
  CampaignRepositoryPort,
} from '../../domain/interface';
import { normalizeUtm } from '../../domain/util';
import {
  CampaignListQueryRequestDto,
  CampaignResponseDto,
  SaveCampaignRequestDto,
} from '../dto';
import { CampaignLookupPort } from '../port';

/** Campaigns with their spend, leads and customers (08.01–08.05, 08.11–08.13). */
@Injectable()
export class CampaignService implements CampaignLookupPort {
  constructor(
    @Inject(CAMPAIGN_REPOSITORY_TOKEN)
    private readonly campaigns: CampaignRepositoryPort,
    @Inject(CAMPAIGN_COST_REPOSITORY_TOKEN)
    private readonly costs: CampaignCostRepositoryPort,
    @Inject(LEAD_MANAGEMENT_PORT) private readonly leads: LeadManagementPort,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: CampaignListQueryRequestDto
  ): Promise<Page<CampaignResponseDto>> {
    const page = await this.campaigns.findPage(
      {
        status: query.status,
        channel: query.channel,
        search: query.search?.trim() || undefined,
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async findOne(id: string): Promise<CampaignResponseDto> {
    return (await this.toResponses([await this.getById(id)]))[0];
  }

  async exists(id: string): Promise<boolean> {
    return Boolean(await this.campaigns.findById(id));
  }

  async findIdByUtm(utmCampaign: string): Promise<string | null> {
    const utm = normalizeUtm(utmCampaign);
    return utm ? ((await this.campaigns.findByUtm(utm))?.id ?? null) : null;
  }

  async create(input: SaveCampaignRequestDto): Promise<CampaignResponseDto> {
    const values = await this.toValues(input, null);
    const campaign = await this.campaigns.create({
      ...values,
      status: input.status ?? CampaignStatus.DRAFT,
    });
    await this.audit.recordEvent({
      entityType: CAMPAIGN_AUDIT_ENTITY,
      entityId: campaign.id,
      action: AuditAction.CREATE,
    });
    return this.findOne(campaign.id);
  }

  async update(
    id: string,
    input: SaveCampaignRequestDto
  ): Promise<CampaignResponseDto> {
    const campaign = await this.getById(id);
    const before = { ...campaign };
    Object.assign(campaign, await this.toValues(input, id));
    if (input.status) campaign.status = input.status;
    const saved = await this.campaigns.save(campaign);
    await this.audit.recordChanges(CAMPAIGN_AUDIT_ENTITY, before, saved);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.campaigns.softDelete(id);
    await this.audit.recordEvent({
      entityType: CAMPAIGN_AUDIT_ENTITY,
      entityId: id,
      action: AuditAction.DELETE,
    });
  }

  async getById(id: string): Promise<Campaign> {
    const campaign = await this.campaigns.findById(id);
    if (!campaign) throw AppException.notFound(CAMPAIGN_MESSAGES.NOT_FOUND);
    return campaign;
  }

  private async toValues(
    input: SaveCampaignRequestDto,
    selfId: string | null
  ): Promise<Partial<Campaign>> {
    const startsOn = input.startsOn ?? null;
    const endsOn = input.endsOn ?? null;
    if (startsOn && endsOn && endsOn < startsOn) {
      throw AppException.badRequest(CAMPAIGN_MESSAGES.DATES_INVALID);
    }
    const utmCampaign = normalizeUtm(input.utmCampaign);
    if (utmCampaign) await this.checkUtm(utmCampaign, selfId);
    return {
      name: input.name.trim(),
      channel: input.channel,
      startsOn,
      endsOn,
      budget: input.budget ?? null,
      targetAudience: input.targetAudience?.trim() || null,
      utmCampaign,
      notes: input.notes?.trim() || null,
    };
  }

  private async checkUtm(utm: string, selfId: string | null): Promise<void> {
    if (!CAMPAIGN_UTM_PATTERN.test(utm)) {
      throw AppException.badRequest(CAMPAIGN_MESSAGES.UTM_INVALID);
    }
    const holder = await this.campaigns.findByUtm(utm);
    if (holder && holder.id !== selfId) {
      throw AppException.conflict(CAMPAIGN_MESSAGES.UTM_TAKEN);
    }
  }

  private async toResponses(
    campaigns: Campaign[]
  ): Promise<CampaignResponseDto[]> {
    if (!campaigns.length) return [];
    const ids = campaigns.map(campaign => campaign.id);
    const [spent, counts] = await Promise.all([
      this.costs.sumByCampaigns(ids),
      this.leads.countByCampaigns(ids),
    ]);
    const byId = new Map(counts.map(row => [row.campaignId, row]));
    return campaigns.map(campaign => {
      const row = byId.get(campaign.id);
      return CampaignResponseDto.fromEntity(campaign, {
        spent: spent.get(campaign.id) ?? 0,
        leads: row?.total ?? 0,
        validLeads: row?.valid ?? 0,
        customers: row?.converted ?? 0,
      });
    });
  }
}
