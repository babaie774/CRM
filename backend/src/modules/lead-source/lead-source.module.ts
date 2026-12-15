import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { LeadModule } from '@modules/lead';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LeadSource, LeadSourceEvent } from './domain/entity';
import {
  LEAD_SOURCE_REPOSITORY_TOKEN,
  LEAD_SOURCE_STORE_PORT,
  META_LEAD_GATEWAY_PORT,
} from './domain/interface';
import { MetaLeadGateway } from './infra/gateway';
import { LeadSourceRepository } from './infra/repository';
import {
  LeadSourceController,
  PublicLeadSourceController,
} from './presentation/controller';
import { LeadSourceIntakeService, LeadSourceService } from './use-case/service';

/**
 * Marketing add-on: leads from Instagram lead ads, Divar, Sheypoor and other
 * sites through signed webhooks, each outside id once (02.13).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([LeadSource, LeadSourceEvent]),
    LeadModule,
    TenantModule,
  ],
  controllers: [LeadSourceController, PublicLeadSourceController],
  providers: [
    TenantStoreRepository,
    { provide: LEAD_SOURCE_STORE_PORT, useExisting: TenantStoreRepository },
    LeadSourceRepository,
    {
      provide: LEAD_SOURCE_REPOSITORY_TOKEN,
      useExisting: LeadSourceRepository,
    },
    MetaLeadGateway,
    { provide: META_LEAD_GATEWAY_PORT, useExisting: MetaLeadGateway },
    LeadSourceService,
    LeadSourceIntakeService,
  ],
})
export class LeadSourceModule {}
