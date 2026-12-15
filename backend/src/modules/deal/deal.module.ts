import { ContactModule } from '@modules/contact';
import { CustomFieldModule } from '@modules/custom-field';
import { IdentityModule } from '@modules/identity';
import { OrderModule } from '@modules/order';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Deal, DealHistory, Pipeline, PipelineStage } from './domain/entity';
import {
  DEAL_REPOSITORY_TOKEN,
  PIPELINE_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  DealImportTarget,
  DealSetupContributor,
  DealTrashProvider,
} from './infra/provider';
import { DealRepository, PipelineRepository } from './infra/repository';
import { DealController, PipelineController } from './presentation/controller';
import {
  DealOrderService,
  DealQueryService,
  DealSearchProvider,
  DealService,
  PipelineService,
} from './use-case/service';

/** Sales pipeline, marketing add-on (05). Routes are closed to tenants without the package. */
@Module({
  imports: [
    TypeOrmModule.forFeature([Pipeline, PipelineStage, Deal, DealHistory]),
    ContactModule,
    CustomFieldModule,
    IdentityModule,
    OrderModule,
  ],
  controllers: [PipelineController, DealController],
  providers: [
    DealTrashProvider,
    DealImportTarget,
    DealSetupContributor,
    PipelineService,
    DealService,
    DealOrderService,
    DealQueryService,
    DealSearchProvider,
    PipelineRepository,
    DealRepository,
    { provide: PIPELINE_REPOSITORY_TOKEN, useExisting: PipelineRepository },
    { provide: DEAL_REPOSITORY_TOKEN, useExisting: DealRepository },
  ],
})
export class DealModule {}
