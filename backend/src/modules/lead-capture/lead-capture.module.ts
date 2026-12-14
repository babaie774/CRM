import { CampaignModule } from '@modules/campaign';
import { LeadModule } from '@modules/lead';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LeadForm, LeadFormSubmission } from './domain/entity';
import {
  LEAD_FORM_REPOSITORY_TOKEN,
  LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  LeadFormRepository,
  LeadFormSubmissionRepository,
} from './infra/repository';
import {
  LeadFormController,
  PublicLeadFormController,
} from './presentation/controller';
import { LeadFormService, LeadFormSubmitService } from './use-case/service';

/** Marketing add-on: public web forms that create leads (02.03, 02.09, 02.12). */
@Module({
  imports: [
    TypeOrmModule.forFeature([LeadForm, LeadFormSubmission]),
    CampaignModule,
    LeadModule,
    TenantModule,
  ],
  controllers: [LeadFormController, PublicLeadFormController],
  providers: [
    LeadFormService,
    LeadFormSubmitService,
    LeadFormRepository,
    LeadFormSubmissionRepository,
    { provide: LEAD_FORM_REPOSITORY_TOKEN, useExisting: LeadFormRepository },
    {
      provide: LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN,
      useExisting: LeadFormSubmissionRepository,
    },
  ],
})
export class LeadCaptureModule {}
