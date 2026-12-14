import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { ContactModule } from '@modules/contact';
import { PortalModule } from '@modules/portal';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  ApprovalFlow,
  ApprovalRequest,
  ConfigVersion,
  ObjectRecord,
  ObjectType,
  PackageInstall,
  PortalPage,
  RecordLayout,
  RecordLink,
  RelationType,
  ResourceBooking,
  SharedResource,
} from './domain/entity';
import { EXT_QUERY_PORT, EXT_STORE_PORT } from './domain/interface';
import { ObjectTypeSetupContributor } from './infra/provider';
import { ExtQueryRepository } from './infra/repository';
import {
  ApprovalController,
  BookingController,
  ConfigController,
  ObjectRecordController,
  ObjectTypeController,
  PortalPageController,
  RelationController,
} from './presentation/controller';
import {
  ApprovalFlowService,
  ApprovalRequestService,
  BookingService,
  ConfigVersionService,
  LayoutService,
  ObjectRecordService,
  ObjectTypeService,
  PackageService,
  PortalPageService,
  PortalViewService,
  RelationService,
  RestoreService,
} from './use-case/service';

/**
 * The business's own record types, relations, role layouts, versions,
 * approval chains, shared bookings, portal pages and package installs
 * (section 24).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApprovalFlow,
      ApprovalRequest,
      ConfigVersion,
      ObjectRecord,
      ObjectType,
      PackageInstall,
      PortalPage,
      RecordLayout,
      RecordLink,
      RelationType,
      ResourceBooking,
      SharedResource,
    ]),
    ContactModule,
    PortalModule,
  ],
  controllers: [
    ObjectTypeController,
    ObjectRecordController,
    RelationController,
    ConfigController,
    ApprovalController,
    BookingController,
    PortalPageController,
  ],
  providers: [
    ObjectTypeSetupContributor,
    TenantStoreRepository,
    ExtQueryRepository,
    { provide: EXT_STORE_PORT, useExisting: TenantStoreRepository },
    { provide: EXT_QUERY_PORT, useExisting: ExtQueryRepository },
    ConfigVersionService,
    ObjectTypeService,
    ObjectRecordService,
    RelationService,
    LayoutService,
    ApprovalFlowService,
    ApprovalRequestService,
    BookingService,
    PortalPageService,
    PortalViewService,
    PackageService,
    RestoreService,
  ],
})
export class ExtensibilityModule {}
