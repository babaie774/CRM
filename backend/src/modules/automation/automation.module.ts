import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AutomationRun } from './domain/entity';
import {
  AUTOMATION_QUEUE_REPOSITORY_TOKEN,
  AUTOMATION_RUN_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  AutomationQueueRepository,
  AutomationRunRepository,
} from './infra/repository';
import { AutomationController } from './presentation/controller';
import { AutomationRunJob } from './presentation/job';
import {
  AUTOMATION_HANDLER_REGISTRY_PORT,
  AUTOMATION_QUEUE_PORT,
} from './use-case/port';
import {
  AutomationHandlerRegistry,
  AutomationQueueService,
  AutomationRunnerService,
  AutomationRunService,
} from './use-case/service';

/**
 * The shared background queue (10.08, 10.09, 10.11). Modules register
 * handlers and queue work; add-on rules (section 10) build on it.
 */
@Module({
  imports: [TypeOrmModule.forFeature([AutomationRun])],
  controllers: [AutomationController],
  providers: [
    AutomationHandlerRegistry,
    AutomationQueueService,
    AutomationRunnerService,
    AutomationRunService,
    AutomationRunJob,
    AutomationRunRepository,
    AutomationQueueRepository,
    {
      provide: AUTOMATION_RUN_REPOSITORY_TOKEN,
      useExisting: AutomationRunRepository,
    },
    {
      provide: AUTOMATION_QUEUE_REPOSITORY_TOKEN,
      useExisting: AutomationQueueRepository,
    },
    { provide: AUTOMATION_QUEUE_PORT, useExisting: AutomationQueueService },
    {
      provide: AUTOMATION_HANDLER_REGISTRY_PORT,
      useExisting: AutomationHandlerRegistry,
    },
  ],
  exports: [AUTOMATION_QUEUE_PORT, AUTOMATION_HANDLER_REGISTRY_PORT],
})
export class AutomationModule {}
