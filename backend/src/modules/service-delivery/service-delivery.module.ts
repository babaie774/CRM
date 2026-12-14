import { AttachmentModule } from '@modules/attachment';
import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';
import { PortalModule } from '@modules/portal';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  DocumentRequest,
  GroupAttendee,
  GroupSession,
  RecordMessage,
  ServiceChecklist,
  ServiceCredit,
  ServiceJob,
} from './domain/entity';
import { SD_STORE_PORT } from './domain/interface';
import { GroupSessionSetupContributor } from './infra/provider';
import {
  DocumentRequestController,
  GroupSessionController,
  PortalServicesController,
  RecordThreadController,
  ServiceChecklistController,
  ServiceCreditController,
  ServiceJobController,
} from './presentation/controller';
import { RECORD_THREAD_REGISTRY_PORT } from './use-case/port';
import {
  ChecklistService,
  CustomerDeliveryService,
  DocumentRequestService,
  GroupSessionService,
  RecordThreadService,
  ServiceJobService,
  StaffAccessService,
} from './use-case/service';

/**
 * Delivering a service (core): checklists, customer confirmation, group
 * sessions with credits, document requests and talk under a record
 * (25.16, 25.17, 25.18, 25.25, 25.29).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ServiceChecklist,
      ServiceJob,
      ServiceCredit,
      GroupSession,
      GroupAttendee,
      DocumentRequest,
      RecordMessage,
    ]),
    AttachmentModule,
    ContactModule,
    IdentityModule,
    NotificationModule,
    PortalModule,
  ],
  controllers: [
    ServiceChecklistController,
    ServiceJobController,
    GroupSessionController,
    ServiceCreditController,
    DocumentRequestController,
    RecordThreadController,
    PortalServicesController,
  ],
  providers: [
    GroupSessionSetupContributor,
    TenantStoreRepository,
    { provide: SD_STORE_PORT, useExisting: TenantStoreRepository },
    StaffAccessService,
    ChecklistService,
    ServiceJobService,
    GroupSessionService,
    DocumentRequestService,
    RecordThreadService,
    { provide: RECORD_THREAD_REGISTRY_PORT, useExisting: RecordThreadService },
    CustomerDeliveryService,
  ],
  exports: [RECORD_THREAD_REGISTRY_PORT],
})
export class ServiceDeliveryModule {}
