import { TenantStoreRepository } from '@modules/base/repository/infra/repository';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SecurityPolicy } from './domain/entity';
import {
  RETENTION_REPOSITORY_TOKEN,
  SECURITY_POLICY_STORE_PORT,
} from './domain/interface';
import { RetentionRepository } from './infra/repository';
import { SecurityPolicyController } from './presentation/controller';
import { RetentionJob } from './presentation/job';
import { SECURITY_POLICY_PORT } from './use-case/port';
import { RetentionService, SecurityPolicyService } from './use-case/service';

/** Core: two-step sign-in rule for managers and log keep periods (12.09, 12.11). */
@Module({
  imports: [TypeOrmModule.forFeature([SecurityPolicy])],
  controllers: [SecurityPolicyController],
  providers: [
    TenantStoreRepository,
    { provide: SECURITY_POLICY_STORE_PORT, useExisting: TenantStoreRepository },
    RetentionRepository,
    { provide: RETENTION_REPOSITORY_TOKEN, useExisting: RetentionRepository },
    SecurityPolicyService,
    { provide: SECURITY_POLICY_PORT, useExisting: SecurityPolicyService },
    RetentionService,
    RetentionJob,
  ],
  exports: [SECURITY_POLICY_PORT],
})
export class SecurityPolicyModule {}
