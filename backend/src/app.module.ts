import { CoreModule } from '@modules/base/core/core.module';
import { ErrorMonitoringModule } from '@modules/base/error-monitoring/error-monitoring.module';
import { HealthModule } from '@modules/base/health/health.module';
import { RepositoryModule } from '@modules/base/repository/repository.module';

import { Module } from '@nestjs/common';

/**
 * src/base modules first. Business modules from src/modules are added after
 * them, grouped by package (core, then add-ons); removing an add-on must not
 * break startup (.cursorrules 3.2.1, multi-tenancy.mdc).
 */
@Module({
  imports: [CoreModule, ErrorMonitoringModule, RepositoryModule, HealthModule],
})
export class AppModule {}
