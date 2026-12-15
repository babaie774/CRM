import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { IdempotencyRecord } from './domain/entity';
import { IDEMPOTENCY_REPOSITORY_TOKEN } from './domain/interface';
import { IdempotencyRepository } from './infra/repository';
import { IdempotencyInterceptor } from './presentation/interceptor';
import { IdempotencyCleanupJob } from './presentation/job';

/** Idempotency-Key support for changes sent again by the offline outbox (15.14). */
@Module({
  imports: [TypeOrmModule.forFeature([IdempotencyRecord])],
  providers: [
    IdempotencyRepository,
    {
      provide: IDEMPOTENCY_REPOSITORY_TOKEN,
      useExisting: IdempotencyRepository,
    },
    IdempotencyCleanupJob,
    { provide: APP_INTERCEPTOR, useClass: IdempotencyInterceptor },
  ],
})
export class IdempotencyModule {}
