import { AppModule } from '@modules/app.module';

import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

/**
 * The worker process: the same modules as the API plus the scheduler, so
 * the @Cron jobs (task reminders, escalations, instalment reminders) run
 * here and only here. The API process never loads ScheduleModule.
 */
@Module({
  imports: [AppModule, ScheduleModule.forRoot()],
})
export class WorkerModule {}
