import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuditLog } from './domain/entity';
import { AUDIT_LOG_REPOSITORY_TOKEN } from './domain/interface';
import { AuditLogRepository } from './infra/repository';
import { AuditController } from './presentation/controller';
import { AuditService } from './use-case/service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([AuditLog])],
  controllers: [AuditController],
  providers: [
    AuditService,
    AuditLogRepository,
    { provide: AUDIT_LOG_REPOSITORY_TOKEN, useExisting: AuditLogRepository },
  ],
  exports: [AuditService],
})
export class AuditModule {}
