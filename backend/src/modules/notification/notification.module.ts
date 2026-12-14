import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Notification } from './domain/entity';
import { NOTIFICATION_REPOSITORY_TOKEN } from './domain/interface';
import { NotificationRepository } from './infra/repository';
import { NotificationController } from './presentation/controller';
import { NOTIFIER_PORT } from './use-case/port';
import { NotificationService } from './use-case/service';

@Module({
  imports: [TypeOrmModule.forFeature([Notification])],
  controllers: [NotificationController],
  providers: [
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
