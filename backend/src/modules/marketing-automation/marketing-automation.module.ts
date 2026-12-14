import { AutomationModule } from '@modules/automation';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { LeadModule } from '@modules/lead';
import { NotificationModule } from '@modules/notification';
import { TaskModule } from '@modules/task';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CampaignMessage,
  CampaignMessageRecipient,
  ContactSegment,
  FollowUpSequence,
  MarketingWorkflow,
  SequenceEnrollment,
} from './domain/entity';
import {
  CAMPAIGN_MESSAGE_REPOSITORY_TOKEN,
  ENROLLMENT_REPOSITORY_TOKEN,
  MARKETING_QUERY_REPOSITORY_TOKEN,
  SEGMENT_REPOSITORY_TOKEN,
  SEQUENCE_REPOSITORY_TOKEN,
  WORKFLOW_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  CampaignMessageRepository,
  EnrollmentRepository,
  MarketingQueryRepository,
  SegmentRepository,
  SequenceRepository,
  WorkflowRepository,
} from './infra/repository';
import {
  CampaignMessageController,
  ContactSegmentController,
  FollowUpSequenceController,
  MarketingWorkflowController,
} from './presentation/controller';
import { MarketingAutomationJob } from './presentation/job';
import {
  CampaignMessageJobService,
  CampaignMessageService,
  EnrollmentJobService,
  EnrollmentService,
  SegmentService,
  SequenceService,
  WorkflowActionService,
  WorkflowHandler,
  WorkflowListener,
  WorkflowService,
  WorkflowValidationService,
} from './use-case/service';

/**
 * Marketing add-on: workflows (10.01-10.05, 10.10), follow-up sequences
 * (07.10, 08.09), smart groups (08.07) and scheduled campaign SMS with
 * A/B tests (08.06, 08.08, 08.10).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      MarketingWorkflow,
      FollowUpSequence,
      SequenceEnrollment,
      ContactSegment,
      CampaignMessage,
      CampaignMessageRecipient,
    ]),
    AutomationModule,
    CommunicationModule,
    ContactModule,
    IdentityModule,
    LeadModule,
    NotificationModule,
    TaskModule,
    TenantModule,
  ],
  controllers: [
    MarketingWorkflowController,
    FollowUpSequenceController,
    ContactSegmentController,
    CampaignMessageController,
  ],
  providers: [
    WorkflowValidationService,
    WorkflowService,
    WorkflowActionService,
    WorkflowListener,
    WorkflowHandler,
    SequenceService,
    EnrollmentService,
    EnrollmentJobService,
    SegmentService,
    CampaignMessageService,
    CampaignMessageJobService,
    MarketingAutomationJob,
    WorkflowRepository,
    SequenceRepository,
    EnrollmentRepository,
    SegmentRepository,
    CampaignMessageRepository,
    MarketingQueryRepository,
    { provide: WORKFLOW_REPOSITORY_TOKEN, useExisting: WorkflowRepository },
    { provide: SEQUENCE_REPOSITORY_TOKEN, useExisting: SequenceRepository },
    { provide: ENROLLMENT_REPOSITORY_TOKEN, useExisting: EnrollmentRepository },
    { provide: SEGMENT_REPOSITORY_TOKEN, useExisting: SegmentRepository },
    {
      provide: CAMPAIGN_MESSAGE_REPOSITORY_TOKEN,
      useExisting: CampaignMessageRepository,
    },
    {
      provide: MARKETING_QUERY_REPOSITORY_TOKEN,
      useExisting: MarketingQueryRepository,
    },
  ],
})
export class MarketingAutomationModule {}
