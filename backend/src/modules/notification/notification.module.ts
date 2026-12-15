import { TenantStoreRepository } from '@modules/base/repository/infra/repository';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Notification, NotificationPreference } from './domain/entity';
import {
  NOTIFICATION_REPOSITORY_TOKEN,
  NOTIFICATION_STORE_PORT,
} from './domain/interface';
import { NotificationRepository } from './infra/repository';
import { NotificationController } from './presentation/controller';
import { NOTIFIER_PORT } from './use-case/port';
import { NotificationService } from './use-case/service';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, NotificationPreference])],
  controllers: [NotificationController],
  providers: [
    TenantStoreRepository,
    { provide: NOTIFICATION_STORE_PORT, useExisting: TenantStoreRepository },
    NotificationService,
    NotificationRepository,
    {
      provide: NOTIFICATION_REPOSITORY_TOKEN,
      useExisting: NotificationRepository,
    },
    { provide: NOTIFIER_PORT, useExisting: NotificationService },
  ],
  exports: [NOTIFIER_PORT],
})
export class NotificationModule {}
