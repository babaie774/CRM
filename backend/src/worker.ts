import 'reflect-metadata';

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { WorkerModule } from './worker.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(WorkerModule);
  app.enableShutdownHooks();
  new Logger('Worker').log('Scheduled jobs started');
}

void bootstrap().catch((error: unknown) => {
  new Logger('Worker').error(
    'Failed to start worker',
    error instanceof Error ? error.stack : String(error)
  );
  process.exit(1);
});
