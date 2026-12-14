import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';
import { LeadModule } from '@modules/lead';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Campaign, CampaignCost, CampaignTouch } from './domain/entity';
import {
  ATTRIBUTION_READER_PORT,
  CAMPAIGN_COST_REPOSITORY_TOKEN,
  CAMPAIGN_REPOSITORY_TOKEN,
  TOUCH_STORE_PORT,
} from './domain/interface';
import { CampaignTrashProvider } from './infra/provider';
import { AttributionReader } from './infra/reader';
import { CampaignCostRepository, CampaignRepository } from './infra/repository';
import {
  AttributionController,
  CampaignController,
} from './presentation/controller';
import { CAMPAIGN_LOOKUP_PORT, CAMPAIGN_TOUCH_PORT } from './use-case/port';
import {
  AttributionService,
  CampaignCostService,
  CampaignReferrerService,
  CampaignService,
} from './use-case/service';

/** Marketing add-on: campaigns, their spend and results (section 08). */
@Module({
  imports: [
    TypeOrmModule.forFeature([Campaign, CampaignCost, CampaignTouch]),
    ContactModule,
    LeadModule,
  ],
  controllers: [CampaignController, AttributionController],
  providers: [
    CampaignService,
    AttributionService,
    AttributionReader,
    TenantStoreRepository,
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
    { provide: CAMPAIGN_TOUCH_PORT, useExisting: AttributionService },
    { provide: TOUCH_STORE_PORT, useExisting: TenantStoreRepository },
    { provide: ATTRIBUTION_READER_PORT, useExisting: AttributionReader },
  ],
  exports: [CAMPAIGN_LOOKUP_PORT, CAMPAIGN_TOUCH_PORT],
})
export class CampaignModule {}
