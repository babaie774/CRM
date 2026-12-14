import { ContactModule } from '@modules/contact';
import { LeadModule } from '@modules/lead';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Campaign, CampaignCost } from './domain/entity';
import {
  CAMPAIGN_COST_REPOSITORY_TOKEN,
  CAMPAIGN_REPOSITORY_TOKEN,
} from './domain/interface';
import { CampaignTrashProvider } from './infra/provider';
import { CampaignCostRepository, CampaignRepository } from './infra/repository';
import { CampaignController } from './presentation/controller';
import { CAMPAIGN_LOOKUP_PORT } from './use-case/port';
import {
  CampaignCostService,
  CampaignReferrerService,
  CampaignService,
} from './use-case/service';

/** Marketing add-on: campaigns, their spend and results (section 08). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Campaign, CampaignCost]),
    ContactModule,
    LeadModule,
  ],
  controllers: [CampaignController],
  providers: [
    CampaignService,
    CampaignCostService,
    CampaignReferrerService,
    CampaignTrashProvider,
    CampaignRepository,
    CampaignCostRepository,
    { provide: CAMPAIGN_REPOSITORY_TOKEN, useExisting: CampaignRepository },
    {
      provide: CAMPAIGN_COST_REPOSITORY_TOKEN,
      useExisting: CampaignCostRepository,
    },
    { provide: CAMPAIGN_LOOKUP_PORT, useExisting: CampaignService },
  ],
  exports: [CAMPAIGN_LOOKUP_PORT],
})
export class CampaignModule {}
