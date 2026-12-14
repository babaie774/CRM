import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Task } from './domain/entity';
import {
  TASK_JOB_REPOSITORY_TOKEN,
  TASK_REPOSITORY_TOKEN,
} from './domain/interface';
import { TaskTrashProvider } from './infra/provider';
import { TaskJobRepository, TaskRepository } from './infra/repository';
import { TaskController } from './presentation/controller';
import { TaskAlertJob } from './presentation/job';
import { TaskAlertService, TaskService } from './use-case/service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task]),
    ContactModule,
    IdentityModule,
    NotificationModule,
  ],
  controllers: [TaskController],
  providers: [
    TaskTrashProvider,
    TaskService,
    TaskAlertService,
    TaskAlertJob,
    TaskRepository,
    TaskJobRepository,
    { provide: TASK_REPOSITORY_TOKEN, useExisting: TaskRepository },
    { provide: TASK_JOB_REPOSITORY_TOKEN, useExisting: TaskJobRepository },
  ],
})
export class TaskModule {}
