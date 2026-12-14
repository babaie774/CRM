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
import { TASK_CREATION_PORT } from './use-case/port';
import {
  TaskAlertService,
  TaskCreationService,
  TaskService,
} from './use-case/service';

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
    TaskCreationService,
    TaskRepository,
    TaskJobRepository,
    { provide: TASK_REPOSITORY_TOKEN, useExisting: TaskRepository },
    { provide: TASK_JOB_REPOSITORY_TOKEN, useExisting: TaskJobRepository },
    { provide: TASK_CREATION_PORT, useExisting: TaskCreationService },
  ],
  exports: [TASK_CREATION_PORT],
})
export class TaskModule {}
