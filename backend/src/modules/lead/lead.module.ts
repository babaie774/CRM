import { CatalogModule } from '@modules/catalog';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Lead, LeadHistory, LeadLostReason } from './domain/entity';
import {
  LEAD_HISTORY_REPOSITORY_TOKEN,
  LEAD_LOST_REASON_REPOSITORY_TOKEN,
  LEAD_REPOSITORY_TOKEN,
} from './domain/interface';
import { LeadContactPurgeGuard, LeadImportTarget } from './infra/provider';
import {
  LeadHistoryRepository,
  LeadLostReasonRepository,
  LeadRepository,
} from './infra/repository';
import {
  LeadController,
  LeadLostReasonController,
} from './presentation/controller';
import { LEAD_MANAGEMENT_PORT } from './use-case/port';
import {
  LeadActivityListener,
  LeadAssignmentService,
  LeadHistoryService,
  LeadLostReasonService,
  LeadManagementService,
  LeadQueryService,
  LeadReferenceService,
  LeadService,
} from './use-case/service';

/**
 * Leads (sections 02–04 core items): intake by staff or API, review queue,
 * hand-over with history, needs and objections, lost reasons. Routing,
 * scoring, campaigns and web forms live in the marketing add-on and reach
 * leads through LEAD_MANAGEMENT_PORT and LeadService.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Lead, LeadHistory, LeadLostReason]),
    ContactModule,
    IdentityModule,
    CatalogModule,
    NotificationModule,
  ],
  controllers: [LeadController, LeadLostReasonController],
  providers: [
    LeadService,
    LeadAssignmentService,
    LeadHistoryService,
    LeadQueryService,
    LeadReferenceService,
    LeadLostReasonService,
    LeadManagementService,
    LeadActivityListener,
    LeadImportTarget,
    LeadContactPurgeGuard,
    LeadRepository,
    LeadHistoryRepository,
    LeadLostReasonRepository,
    { provide: LEAD_REPOSITORY_TOKEN, useExisting: LeadRepository },
    {
      provide: LEAD_HISTORY_REPOSITORY_TOKEN,
      useExisting: LeadHistoryRepository,
    },
    {
      provide: LEAD_LOST_REASON_REPOSITORY_TOKEN,
      useExisting: LeadLostReasonRepository,
    },
    { provide: LEAD_MANAGEMENT_PORT, useExisting: LeadManagementService },
  ],
  exports: [LEAD_MANAGEMENT_PORT],
})
export class LeadModule {}
