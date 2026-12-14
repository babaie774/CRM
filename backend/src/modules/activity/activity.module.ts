import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Activity } from './domain/entity';
import { ACTIVITY_REPOSITORY_TOKEN } from './domain/interface';
import { ActivityTrashProvider } from './infra/provider';
import { ActivityRepository } from './infra/repository';
import { ActivityController } from './presentation/controller';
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
    ActivityService,
    ActivityContactMergeListener,
    ActivityRepository,
    { provide: ACTIVITY_REPOSITORY_TOKEN, useExisting: ActivityRepository },
  ],
})
export class ActivityModule {}
