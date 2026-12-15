import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import { CAMPAIGN_COST_LIMIT, CAMPAIGN_MESSAGES } from '../../domain/constant';
import {
  CAMPAIGN_COST_REPOSITORY_TOKEN,
  CampaignCostRepositoryPort,
} from '../../domain/interface';
import { AddCampaignCostRequestDto, CampaignCostResponseDto } from '../dto';

import { CampaignService } from './campaign.service';

/** Spend entries of a campaign (08.03). */
@Injectable()
export class CampaignCostService {
  constructor(
    @Inject(CAMPAIGN_COST_REPOSITORY_TOKEN)
    private readonly costs: CampaignCostRepositoryPort,
    private readonly campaigns: CampaignService
  ) {}

  async findAll(campaignId: string): Promise<CampaignCostResponseDto[]> {
    await this.campaigns.getById(campaignId);
    const rows = await this.costs.findByCampaign(
      campaignId,
      CAMPAIGN_COST_LIMIT
    );
    return rows.map(row => CampaignCostResponseDto.fromEntity(row));
  }

  async add(
    campaignId: string,
    input: AddCampaignCostRequestDto
  ): Promise<CampaignCostResponseDto> {
    await this.campaigns.getById(campaignId);
    if ((await this.costs.countByCampaign(campaignId)) >= CAMPAIGN_COST_LIMIT) {
      throw AppException.badRequest(CAMPAIGN_MESSAGES.TOO_MANY_COSTS);
    }
    const cost = await this.costs.create({
      campaignId,
      amount: input.amount,
      spentOn: input.spentOn,
      note: input.note?.trim() || null,
    });
    return CampaignCostResponseDto.fromEntity(cost);
  }

  async remove(campaignId: string, costId: string): Promise<void> {
    const cost = await this.costs.findById(costId);
    if (!cost || cost.campaignId !== campaignId) {
      throw AppException.notFound(CAMPAIGN_MESSAGES.COST_NOT_FOUND);
    }
    await this.costs.remove(costId);
  }
}
