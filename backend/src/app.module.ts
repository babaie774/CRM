import { ActivityModule } from '@modules/activity';
import { AppointmentModule } from '@modules/appointment';
import { AuditModule } from '@modules/base/audit/audit.module';
import { AuthModule } from '@modules/base/auth/auth.module';
import { CoreModule } from '@modules/base/core/core.module';
import { ErrorMonitoringModule } from '@modules/base/error-monitoring/error-monitoring.module';
import { HealthModule } from '@modules/base/health/health.module';
import { RepositoryModule } from '@modules/base/repository/repository.module';
import { RequestContextModule } from '@modules/base/request-context/request-context.module';
import { CatalogModule } from '@modules/catalog';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { DealModule } from '@modules/deal';
import { IdentityModule } from '@modules/identity';
import { InvoiceModule } from '@modules/invoice';
import { NotificationModule } from '@modules/notification';
import { TaskModule } from '@modules/task';
import { TenantModule } from '@modules/tenant';
import { TicketModule } from '@modules/ticket';

import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

/**
 * src/base modules first. Business modules from src/modules are added after
 * them, grouped by package (core, then add-ons); removing an add-on must not
 * break startup (.cursorrules 3.2.1, multi-tenancy.mdc).
 */
@Module({
  imports: [
    CoreModule,
    EventEmitterModule.forRoot({ wildcard: false, ignoreErrors: false }),
    RequestContextModule,
    ErrorMonitoringModule,
    RepositoryModule,
    AuthModule,
    AuditModule,
    HealthModule,
    // core
    TenantModule,
    IdentityModule,
    ContactModule,
    ActivityModule,
    NotificationModule,
    TaskModule,
    CommunicationModule,
    AppointmentModule,
    CatalogModule,
    InvoiceModule,
    TicketModule,
    // marketing add-on
    DealModule,
  ],
})
export class AppModule {}
