import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Deal, DealHistory, Pipeline, PipelineStage } from './domain/entity';
import {
  DEAL_REPOSITORY_TOKEN,
  PIPELINE_REPOSITORY_TOKEN,
} from './domain/interface';
import { DealRepository, PipelineRepository } from './infra/repository';
import { DealController, PipelineController } from './presentation/controller';
import {
  DealQueryService,
  DealService,
  PipelineService,
} from './use-case/service';

/** Sales pipeline, marketing add-on (05). Routes are closed to tenants without the package. */
@Module({
  imports: [
    TypeOrmModule.forFeature([Pipeline, PipelineStage, Deal, DealHistory]),
    ContactModule,
    IdentityModule,
  ],
  controllers: [PipelineController, DealController],
  providers: [
    PipelineService,
    DealService,
    DealQueryService,
    PipelineRepository,
    DealRepository,
    { provide: PIPELINE_REPOSITORY_TOKEN, useExisting: PipelineRepository },
    { provide: DEAL_REPOSITORY_TOKEN, useExisting: DealRepository },
  ],
})
export class DealModule {}
