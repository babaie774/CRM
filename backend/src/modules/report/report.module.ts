import { AccessModule } from '@modules/access';
import { IdentityModule } from '@modules/identity';

import { Module } from '@nestjs/common';

import { REPORT_REPOSITORY_TOKEN } from './domain/interface';
import { ReportRepository } from './infra/repository';
import { ReportController } from './presentation/controller';
import { ReportService } from './use-case/service';

/**
 * Core reports (13.01, 13.06). Read-only SQL over other modules' tables,
 * kept in one repository; it owns no table and writes nothing.
 */
@Module({
  imports: [IdentityModule, AccessModule],
  controllers: [ReportController],
  providers: [
    ReportService,
    ReportRepository,
    { provide: REPORT_REPOSITORY_TOKEN, useExisting: ReportRepository },
  ],
})
export class ReportModule {}
