import { AppointmentModule } from '@modules/appointment';
import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { CampaignModule } from '@modules/campaign';
import { IdentityModule } from '@modules/identity';
import { LeadModule } from '@modules/lead';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LeadForm, LeadFormDraft, LeadFormSubmission } from './domain/entity';
import {
  LEAD_FORM_DRAFT_STORE_PORT,
  LEAD_FORM_REPOSITORY_TOKEN,
  LEAD_FORM_SUBMISSION_REPOSITORY_TOKEN,
} from './domain/interface';
import { LeadFormSetupContributor } from './infra/provider';
import {
  LeadFormRepository,
  LeadFormSubmissionRepository,
} from './infra/repository';
import {
  LeadFormController,
  PublicLeadFormController,
} from './presentation/controller';
import {
  LeadFormService,
  LeadFormStepService,
  LeadFormSubmitService,
} from './use-case/service';

/**
 * Marketing add-on: public web forms that create leads (02.03, 02.09, 02.12),
 * in steps with the lead saved early (25.04) and a bookable sales meeting
 * (25.05).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([LeadForm, LeadFormSubmission, LeadFormDraft]),
    AppointmentModule,
    CampaignModule,
    IdentityModule,
    LeadModule,
    TenantModule,
  ],
  controllers: [LeadFormController, PublicLeadFormController],
  providers: [
    LeadFormSetupContributor,
    LeadFormService,
    LeadFormSubmitService,
    LeadFormStepService,
    TenantStoreRepository,
    { provide: LEAD_FORM_DRAFT_STORE_PORT, useExisting: TenantStoreRepository },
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
