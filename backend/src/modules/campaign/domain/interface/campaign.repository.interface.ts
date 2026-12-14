import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Campaign, CampaignCost } from '../entity';
import { CampaignChannel, CampaignStatus } from '../enum';

export interface CampaignListFilter {
  status?: CampaignStatus;
  channel?: CampaignChannel;
  search?: string;
}

export interface CampaignRepositoryPort {
  findPage(
    filter: CampaignListFilter,
    page: PageRequest
  ): Promise<Page<Campaign>>;
  findById(id: string): Promise<Campaign | null>;
  findByUtm(utmCampaign: string): Promise<Campaign | null>;
  findNames(ids: string[]): Promise<Map<string, string>>;
  create(values: Partial<Campaign>): Promise<Campaign>;
  save(campaign: Campaign): Promise<Campaign>;
  softDelete(id: string): Promise<void>;
}

export const CAMPAIGN_REPOSITORY_TOKEN = Symbol('CAMPAIGN_REPOSITORY_TOKEN');

export interface CampaignCostRepositoryPort {
  findByCampaign(campaignId: string, limit: number): Promise<CampaignCost[]>;
  findById(id: string): Promise<CampaignCost | null>;
  countByCampaign(campaignId: string): Promise<number>;
  sumByCampaigns(campaignIds: string[]): Promise<Map<string, number>>;
  create(values: Partial<CampaignCost>): Promise<CampaignCost>;
  remove(id: string): Promise<void>;
}

export const CAMPAIGN_COST_REPOSITORY_TOKEN = Symbol(
  'CAMPAIGN_COST_REPOSITORY_TOKEN'
);
