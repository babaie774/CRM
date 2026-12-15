import { AttachmentModule } from '@modules/attachment';
import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { CustomFieldModule } from '@modules/custom-field';
import { IdentityModule } from '@modules/identity';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PortalAccount, PortalNotice, PortalSession } from './domain/entity';
import {
  PORTAL_ACCOUNT_REPOSITORY_TOKEN,
  PORTAL_INVITE_LOOKUP_TOKEN,
  PORTAL_NOTICE_STORE_PORT,
  PORTAL_SESSION_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  PortalAccountRepository,
  PortalSessionRepository,
} from './infra/repository';
import {
  PortalAccountController,
  PortalAuthController,
  PortalMeController,
  PortalNoticeController,
} from './presentation/controller';
import { PortalAuthGuard } from './presentation/guard';
import {
  PORTAL_ACTIVITY_PORT,
  PORTAL_ACTOR_PORT,
  PORTAL_NOTICE_PORT,
} from './use-case/port';
import {
  PortalAccountService,
  PortalAuthService,
  PortalContextService,
  PortalNoticeService,
  PortalProfileService,
  PortalTokenService,
} from './use-case/service';

/** Customer portal core: accounts, sign-in and published data (21.02, 21.11). */
@Module({
  imports: [
    TypeOrmModule.forFeature([PortalAccount, PortalNotice, PortalSession]),
    JwtModule.register({}),
    AttachmentModule,
    CommunicationModule,
    ContactModule,
    CustomFieldModule,
    IdentityModule,
    TenantModule,
  ],
  controllers: [
    PortalAccountController,
    PortalAuthController,
    PortalMeController,
    PortalNoticeController,
  ],
  providers: [
    TenantStoreRepository,
    { provide: PORTAL_NOTICE_STORE_PORT, useExisting: TenantStoreRepository },
    PortalNoticeService,
    { provide: PORTAL_NOTICE_PORT, useExisting: PortalNoticeService },
    PortalAccountService,
    PortalAuthService,
    PortalContextService,
    PortalProfileService,
    PortalTokenService,
    PortalAuthGuard,
    PortalAccountRepository,
    PortalSessionRepository,
    {
      provide: PORTAL_ACCOUNT_REPOSITORY_TOKEN,
      useExisting: PortalAccountRepository,
    },
    {
      provide: PORTAL_INVITE_LOOKUP_TOKEN,
      useExisting: PortalAccountRepository,
    },
    {
      provide: PORTAL_SESSION_REPOSITORY_TOKEN,
      useExisting: PortalSessionRepository,
    },
    { provide: PORTAL_ACTOR_PORT, useExisting: PortalContextService },
    { provide: PORTAL_ACTIVITY_PORT, useExisting: PortalSessionRepository },
  ],
  /** The guard and its parts, for add-on portal routes. */
  exports: [
    PortalAuthGuard,
    PortalContextService,
    PortalTokenService,
    PORTAL_SESSION_REPOSITORY_TOKEN,
    PORTAL_ACTOR_PORT,
    PORTAL_ACTIVITY_PORT,
    PORTAL_NOTICE_PORT,
  ],
})
export class PortalModule {}
