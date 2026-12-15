import { AccessModule } from '@modules/access';
import { AccountingModule } from '@modules/accounting';
import { ActivityModule } from '@modules/activity';
import { AiAssistModule } from '@modules/ai-assist';
import { AppointmentModule } from '@modules/appointment';
import { AttachmentModule } from '@modules/attachment';
import { AutomationModule } from '@modules/automation';
import { AuditModule } from '@modules/base/audit/audit.module';
import { AuthModule } from '@modules/base/auth/auth.module';
import { CoreModule } from '@modules/base/core/core.module';
import { ImportRegistryModule } from '@modules/base/data-import/data-import.module';
import { ErrorMonitoringModule } from '@modules/base/error-monitoring/error-monitoring.module';
import { HealthModule } from '@modules/base/health/health.module';
import { I18nModule } from '@modules/base/i18n';
import { IdempotencyModule } from '@modules/base/idempotency/idempotency.module';
import { PaymentModule } from '@modules/base/payment/payment.module';
import { RepositoryModule } from '@modules/base/repository/repository.module';
import { RequestContextModule } from '@modules/base/request-context/request-context.module';
import { SearchRegistryModule } from '@modules/base/search/search.module';
import { SetupRegistryModule } from '@modules/base/setup/setup.module';
import { TrashRegistryModule } from '@modules/base/trash/trash.module';
import { CallBankModule } from '@modules/call-bank';
import { CallCenterModule } from '@modules/call-center';
import { CampaignModule } from '@modules/campaign';
import { CatalogModule } from '@modules/catalog';
import { ChequeModule } from '@modules/cheque';
import { ClinicModule } from '@modules/clinic';
import { ClinicBookingLinkModule } from '@modules/clinic-booking-link';
import { ClinicInsuranceModule } from '@modules/clinic-insurance';
import { CommunicationModule } from '@modules/communication';
import { ContactModule } from '@modules/contact';
import { CustomFieldModule } from '@modules/custom-field';
import { CustomerSuccessModule } from '@modules/customer-success';
import { DataImportModule } from '@modules/data-import';
import { DealModule } from '@modules/deal';
import { DocumentTemplateModule } from '@modules/document-template';
import { EducationModule } from '@modules/education';
import { ExtensibilityModule } from '@modules/extensibility';
import { FinanceModule } from '@modules/finance';
import { IdentityModule } from '@modules/identity';
import { InboxModule } from '@modules/inbox';
import { InstallationModule } from '@modules/installation';
import { IntegrationModule } from '@modules/integration';
import { InvoiceModule } from '@modules/invoice';
import { KnowledgeBaseModule } from '@modules/knowledge-base';
import { LeadModule } from '@modules/lead';
import { LeadCaptureModule } from '@modules/lead-capture';
import { LeadRoutingModule } from '@modules/lead-routing';
import { LeadSourceModule } from '@modules/lead-source';
import { LocalizationModule } from '@modules/localization';
import { MarketingAutomationModule } from '@modules/marketing-automation';
import { MonitoringModule } from '@modules/monitoring';
import { NotificationModule } from '@modules/notification';
import { OrderModule } from '@modules/order';
import { OrgTransferModule } from '@modules/org-transfer';
import { PortalModule } from '@modules/portal';
import { ReportModule } from '@modules/report';
import { ReportBuilderModule } from '@modules/report-builder';
import { ResellerModule } from '@modules/reseller';
import { SalesGrowthModule } from '@modules/sales-growth';
import { SalesInsightModule } from '@modules/sales-insight';
import { SearchModule } from '@modules/search';
import { SecurityPolicyModule } from '@modules/security-policy';
import { ServiceDeliveryModule } from '@modules/service-delivery';
import { ServiceHealthModule } from '@modules/service-health';
import { SetupTemplateModule } from '@modules/setup-template';
import { SubscriptionModule } from '@modules/subscription';
import { SupportChatModule } from '@modules/support-chat';
import { SurveyModule } from '@modules/survey';
import { TaskModule } from '@modules/task';
import { TenantModule } from '@modules/tenant';
import { TicketModule } from '@modules/ticket';
import { TrashModule } from '@modules/trash';

import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

/** Every module that keeps contact links listens to contact.merged. */
const EVENT_MAX_LISTENERS = 50;

/**
 * src/base modules first. Business modules from src/modules are added after
 * them, grouped by package (core, then add-ons); removing an add-on must not
 * break startup (.cursorrules 3.2.1, multi-tenancy.mdc).
 */
@Module({
  imports: [
    CoreModule,
    EventEmitterModule.forRoot({
      wildcard: false,
      ignoreErrors: false,
      maxListeners: EVENT_MAX_LISTENERS,
    }),
    RequestContextModule,
    ErrorMonitoringModule,
    I18nModule,
    RepositoryModule,
    // Before AuthModule: its guard runs first, so a route of the other installation kind is a 404.
    InstallationModule,
    AuthModule,
    AuditModule,
    HealthModule,
    IdempotencyModule,
    SearchRegistryModule,
    TrashRegistryModule,
    ImportRegistryModule,
    SetupRegistryModule,
    PaymentModule,
    // core
    TenantModule,
    IdentityModule,
    AccessModule,
    LocalizationModule,
    SecurityPolicyModule,
    ReportBuilderModule,
    SurveyModule,
    KnowledgeBaseModule,
    OrgTransferModule,
    ContactModule,
    ActivityModule,
    NotificationModule,
    TaskModule,
    LeadModule,
    CommunicationModule,
    AppointmentModule,
    CatalogModule,
    InvoiceModule,
    OrderModule,
    TicketModule,
    SearchModule,
    TrashModule,
    DataImportModule,
    SetupTemplateModule,
    SupportChatModule,
    CustomerSuccessModule,
    ServiceHealthModule,
    MonitoringModule,
    AutomationModule,
    AccountingModule,
    PortalModule,
    AttachmentModule,
    CustomFieldModule,
    ReportModule,
    IntegrationModule,
    // marketing add-on
    DealModule,
    CallCenterModule,
    CallBankModule,
    AiAssistModule,
    EducationModule,
    ClinicModule,
    ClinicInsuranceModule,
    ClinicBookingLinkModule,
    CampaignModule,
    ChequeModule,
    LeadCaptureModule,
    LeadSourceModule,
    LeadRoutingModule,
    SalesInsightModule,
    MarketingAutomationModule,
    SalesGrowthModule,
    SubscriptionModule,
    FinanceModule,
    ExtensibilityModule,
    InboxModule,
    ServiceDeliveryModule,
    ResellerModule,
    DocumentTemplateModule,
  ],
})
export class AppModule {}
