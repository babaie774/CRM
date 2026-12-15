import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SalesTarget } from './domain/entity';
import {
  SALES_INSIGHT_REPOSITORY_TOKEN,
  SALES_TARGET_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  SalesInsightRepository,
  SalesTargetRepository,
} from './infra/repository';
import {
  SalesInsightController,
  SalesTargetController,
} from './presentation/controller';
import { SalesInsightService, SalesTargetService } from './use-case/service';

/**
 * Marketing add-on: funnel, sources, expert, lost reason, stage, conversion
 * time and forecast reports (13.02–13.12) and sales targets (13.13). Reports
 * are read-only SQL over lead, deal, campaign and activity tables; the only
 * table this module owns is sales_target.
 */
@Module({
  imports: [TypeOrmModule.forFeature([SalesTarget]), IdentityModule],
  controllers: [SalesInsightController, SalesTargetController],
  providers: [
    SalesInsightService,
    SalesTargetService,
    SalesInsightRepository,
    SalesTargetRepository,
    {
      provide: SALES_INSIGHT_REPOSITORY_TOKEN,
      useExisting: SalesInsightRepository,
    },
    {
      provide: SALES_TARGET_REPOSITORY_TOKEN,
      useExisting: SalesTargetRepository,
    },
  ],
})
export class SalesInsightModule {}
