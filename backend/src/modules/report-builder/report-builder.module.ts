import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CustomReport, MetricDefinition } from './domain/entity';
import {
  REPORT_BUILDER_STORE_PORT,
  REPORT_QUERY_REPOSITORY_TOKEN,
  REPORT_SCHEDULE_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  ReportQueryRepository,
  ReportScheduleRepository,
} from './infra/repository';
import { ReportBuilderController } from './presentation/controller';
import { ReportScheduleJob } from './presentation/job';
import {
  ReportBuilderService,
  ReportScheduleService,
} from './use-case/service';

/** Core: custom reports, export and schedule, metric definitions (13.14–13.16). */
@Module({
  imports: [
    TypeOrmModule.forFeature([CustomReport, MetricDefinition]),
    IdentityModule,
    NotificationModule,
    TenantModule,
  ],
  controllers: [ReportBuilderController],
  providers: [
    TenantStoreRepository,
    { provide: REPORT_BUILDER_STORE_PORT, useExisting: TenantStoreRepository },
    ReportQueryRepository,
    {
      provide: REPORT_QUERY_REPOSITORY_TOKEN,
      useExisting: ReportQueryRepository,
    },
    ReportScheduleRepository,
    {
      provide: REPORT_SCHEDULE_REPOSITORY_TOKEN,
      useExisting: ReportScheduleRepository,
    },
    ReportBuilderService,
    ReportScheduleService,
    ReportScheduleJob,
  ],
})
export class ReportBuilderModule {}
