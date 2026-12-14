import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Activity } from './domain/entity';
import { ACTIVITY_REPOSITORY_TOKEN } from './domain/interface';
import { ActivityImportTarget, ActivityTrashProvider } from './infra/provider';
import { ActivityRepository } from './infra/repository';
import { ActivityController } from './presentation/controller';
import { ACTIVITY_LOG_PORT } from './use-case/port';
import {
  ActivityContactMergeListener,
  ActivityService,
} from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Activity]),
    ContactModule,
    IdentityModule,
    NotificationModule,
  ],
  controllers: [ActivityController],
  providers: [
    ActivityTrashProvider,
    ActivityImportTarget,
    ActivityService,
    ActivityContactMergeListener,
    ActivityRepository,
    { provide: ACTIVITY_REPOSITORY_TOKEN, useExisting: ActivityRepository },
    { provide: ACTIVITY_LOG_PORT, useExisting: ActivityService },
  ],
  exports: [ACTIVITY_LOG_PORT],
})
export class ActivityModule {}
