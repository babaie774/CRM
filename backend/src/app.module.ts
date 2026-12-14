import { AccountingModule } from '@modules/accounting';
import { ActivityModule } from '@modules/activity';
import { AppointmentModule } from '@modules/appointment';
import { AttachmentModule } from '@modules/attachment';
import { AutomationModule } from '@modules/automation';
import { AuditModule } from '@modules/base/audit/audit.module';
import { AuthModule } from '@modules/base/auth/auth.module';
import { CoreModule } from '@modules/base/core/core.module';
import { ErrorMonitoringModule } from '@modules/base/error-monitoring/error-monitoring.module';
import { HealthModule } from '@modules/base/health/health.module';
import { RepositoryModule } from '@modules/base/repository/repository.module';
import { RequestContextModule } from '@modules/base/request-context/request-context.module';
import { SearchRegistryModule } from '@modules/base/search/search.module';
import { TrashRegistryModule } from '@modules/base/trash/trash.module';
import { CatalogModule } from '@modules/catalog';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { CustomFieldModule } from '@modules/custom-field';
import { DealModule } from '@modules/deal';
import { IdentityModule } from '@modules/identity';
import { IntegrationModule } from '@modules/integration';
import { InvoiceModule } from '@modules/invoice';
import { NotificationModule } from '@modules/notification';
import { OrderModule } from '@modules/order';
import { PortalModule } from '@modules/portal';
import { ReportModule } from '@modules/report';
import { SearchModule } from '@modules/search';
import { TaskModule } from '@modules/task';
import { TenantModule } from '@modules/tenant';
import { TicketModule } from '@modules/ticket';
import { TrashModule } from '@modules/trash';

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
    SearchRegistryModule,
    TrashRegistryModule,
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
    OrderModule,
    TicketModule,
    SearchModule,
    TrashModule,
    AutomationModule,
    AccountingModule,
    PortalModule,
    AttachmentModule,
    CustomFieldModule,
    ReportModule,
    IntegrationModule,
    // marketing add-on
    DealModule,
  ],
})
export class AppModule {}
