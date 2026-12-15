import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { IdentityModule } from '@modules/identity';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SupportMessage, SupportThread } from './domain/entity';
import {
  SUPPORT_DESK_REPOSITORY_TOKEN,
  SUPPORT_STORE_PORT,
} from './domain/interface';
import { SupportDeskRepository } from './infra/repository';
import {
  SupportChatController,
  SupportDeskController,
} from './presentation/controller';
import { SupportChatService, SupportDeskService } from './use-case/service';

/**
 * Core, cloud only: the in-app chat between a business's users and the
 * vendor's support team (29.07).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([SupportThread, SupportMessage]),
    IdentityModule,
    TenantModule,
  ],
  controllers: [SupportChatController, SupportDeskController],
  providers: [
    TenantStoreRepository,
    { provide: SUPPORT_STORE_PORT, useExisting: TenantStoreRepository },
    SupportDeskRepository,
    {
      provide: SUPPORT_DESK_REPOSITORY_TOKEN,
      useExisting: SupportDeskRepository,
    },
    SupportChatService,
    SupportDeskService,
  ],
})
export class SupportChatModule {}
