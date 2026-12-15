import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SurveyRequest, SurveySettings } from './domain/entity';
import {
  PUBLIC_SURVEY_REPOSITORY_TOKEN,
  SURVEY_JOB_REPOSITORY_TOKEN,
  SURVEY_REPORT_REPOSITORY_TOKEN,
  SURVEY_STORE_PORT,
} from './domain/interface';
import {
  PublicSurveyRepository,
  SurveyJobRepository,
  SurveyReportRepository,
} from './infra/repository';
import {
  PublicSurveyController,
  SurveyController,
} from './presentation/controller';
import { SurveyJob } from './presentation/job';
import {
  PublicSurveyService,
  SurveyJobService,
  SurveyService,
} from './use-case/service';

/** Core: satisfaction survey by SMS after a purchase, visit or ticket (20.11). */
@Module({
  imports: [
    TypeOrmModule.forFeature([SurveySettings, SurveyRequest]),
    CommunicationModule,
    ContactModule,
    TenantModule,
  ],
  controllers: [SurveyController, PublicSurveyController],
  providers: [
    TenantStoreRepository,
    { provide: SURVEY_STORE_PORT, useExisting: TenantStoreRepository },
    SurveyReportRepository,
    {
      provide: SURVEY_REPORT_REPOSITORY_TOKEN,
      useExisting: SurveyReportRepository,
    },
    SurveyJobRepository,
    { provide: SURVEY_JOB_REPOSITORY_TOKEN, useExisting: SurveyJobRepository },
    PublicSurveyRepository,
    {
      provide: PUBLIC_SURVEY_REPOSITORY_TOKEN,
      useExisting: PublicSurveyRepository,
    },
    SurveyService,
    SurveyJobService,
    PublicSurveyService,
    SurveyJob,
  ],
})
export class SurveyModule {}
