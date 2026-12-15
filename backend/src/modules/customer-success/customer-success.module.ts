import { SetupTemplateModule } from '@modules/setup-template';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SuccessFollowUp, SuccessOwner, TenantUsageDay } from './domain/entity';
import {
  SUCCESS_REPOSITORY_TOKEN,
  USAGE_REPOSITORY_TOKEN,
} from './domain/interface';
import { SuccessRepository, UsageRepository } from './infra/repository';
import { CustomerSuccessController } from './presentation/controller';
import { UsageInterceptor } from './presentation/interceptor';
import { CustomerSuccessJob } from './presentation/job';
import {
  CustomerSuccessService,
  CustomerUsageService,
  UsageBufferService,
} from './use-case/service';

/**
 * Core (vendor side): real use of each customer, a health score, success
 * owners and follow-ups when use falls (29.05).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([TenantUsageDay, SuccessFollowUp, SuccessOwner]),
    TenantModule,
    SetupTemplateModule,
  ],
  controllers: [CustomerSuccessController],
  providers: [
    UsageRepository,
    { provide: USAGE_REPOSITORY_TOKEN, useExisting: UsageRepository },
    SuccessRepository,
    { provide: SUCCESS_REPOSITORY_TOKEN, useExisting: SuccessRepository },
    UsageBufferService,
    { provide: APP_INTERCEPTOR, useClass: UsageInterceptor },
    CustomerUsageService,
    CustomerSuccessService,
    CustomerSuccessJob,
  ],
})
export class CustomerSuccessModule {}
