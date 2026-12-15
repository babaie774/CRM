import { TenantStoreRepository } from '@modules/base/repository/infra/repository';
import { IdentityModule } from '@modules/identity';
import { NotificationModule } from '@modules/notification';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ServiceAlert } from './domain/entity';
import {
  SERVICE_HEALTH_REPOSITORY_TOKEN,
  SERVICE_HEALTH_STORE_PORT,
} from './domain/interface';
import { ServiceHealthRepository } from './infra/repository';
import { ServiceHealthController } from './presentation/controller';
import { ServiceHealthJob } from './presentation/job';
import { ServiceHealthService } from './use-case/service';

/**
 * Core: the health of a business's outside services (SMS, phone system,
 * messengers, webhooks, accounting) and alerts to its managers (16.10).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([ServiceAlert]),
    IdentityModule,
    NotificationModule,
  ],
  controllers: [ServiceHealthController],
  providers: [
    TenantStoreRepository,
    { provide: SERVICE_HEALTH_STORE_PORT, useExisting: TenantStoreRepository },
    ServiceHealthRepository,
    {
      provide: SERVICE_HEALTH_REPOSITORY_TOKEN,
      useExisting: ServiceHealthRepository,
    },
    ServiceHealthService,
    ServiceHealthJob,
  ],
})
export class ServiceHealthModule {}
