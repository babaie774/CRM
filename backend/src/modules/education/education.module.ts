import { ContactModule } from '@modules/contact';
import { IdentityModule } from '@modules/identity';
import { PortalModule } from '@modules/portal';
import { ServiceDeliveryModule } from '@modules/service-delivery';
import { TaskModule } from '@modules/task';
import { TenantModule } from '@modules/tenant';

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  CaseEvent,
  CaseGoal,
  CaseService,
  DailyReport,
  EducationSettings,
  ExamResult,
  GuardianLink,
  PlanChangeRequest,
  ProgressReport,
  ServiceCase,
  StudentProfile,
  StudyPlan,
} from './domain/entity';
import {
  CASE_LOG_REPOSITORY_TOKEN,
  DAILY_REPORT_REPOSITORY_TOKEN,
  EDUCATION_SETTINGS_REPOSITORY_TOKEN,
  SERVICE_CASE_REPOSITORY_TOKEN,
  STUDENT_RECORD_REPOSITORY_TOKEN,
  STUDY_PLAN_REPOSITORY_TOKEN,
} from './domain/interface';
import {
  CaseLogRepository,
  DailyReportRepository,
  EducationSettingsRepository,
  ServiceCaseRepository,
  StudentRecordRepository,
  StudyPlanRepository,
} from './infra/repository';
import {
  CaseWorkController,
  DailyReportController,
  EducationSettingsController,
  PortalEducationController,
  ServiceCaseController,
  StudentRecordController,
  StudyPlanController,
} from './presentation/controller';
import { EducationJob } from './presentation/job';
import {
  CaseAccessService,
  CaseUsageService,
  DailyReportService,
  EducationAlertService,
  EducationDashboardService,
  EducationSettingsService,
  PortalEducationService,
  PortalStudyService,
  ServiceCaseService,
  StudentRecordService,
  StudyPlanService,
  StudyPlanThreadRegistrar,
} from './use-case/service';

/**
 * Education and counseling add-on: service files and their promises (19.x),
 * study plans, daily reports and progress (22.x), the parent and student
 * portal (21.x) and health and engagement (25.19–25.28).
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ServiceCase,
      CaseEvent,
      CaseService,
      CaseGoal,
      StudentProfile,
      ExamResult,
      GuardianLink,
      ProgressReport,
      StudyPlan,
      PlanChangeRequest,
      DailyReport,
      EducationSettings,
    ]),
    ServiceDeliveryModule,
    ContactModule,
    IdentityModule,
    PortalModule,
    TaskModule,
    TenantModule,
  ],
  controllers: [
    EducationSettingsController,
    ServiceCaseController,
    CaseWorkController,
    StudentRecordController,
    StudyPlanController,
    DailyReportController,
    PortalEducationController,
  ],
  providers: [
    StudyPlanThreadRegistrar,
    CaseAccessService,
    CaseUsageService,
    DailyReportService,
    EducationAlertService,
    EducationDashboardService,
    EducationSettingsService,
    PortalEducationService,
    PortalStudyService,
    ServiceCaseService,
    StudentRecordService,
    StudyPlanService,
    EducationJob,
    EducationSettingsRepository,
    ServiceCaseRepository,
    CaseLogRepository,
    StudentRecordRepository,
    StudyPlanRepository,
    DailyReportRepository,
    {
      provide: EDUCATION_SETTINGS_REPOSITORY_TOKEN,
      useExisting: EducationSettingsRepository,
    },
    {
      provide: SERVICE_CASE_REPOSITORY_TOKEN,
      useExisting: ServiceCaseRepository,
    },
    { provide: CASE_LOG_REPOSITORY_TOKEN, useExisting: CaseLogRepository },
    {
      provide: STUDENT_RECORD_REPOSITORY_TOKEN,
      useExisting: StudentRecordRepository,
    },
    { provide: STUDY_PLAN_REPOSITORY_TOKEN, useExisting: StudyPlanRepository },
    {
      provide: DAILY_REPORT_REPOSITORY_TOKEN,
      useExisting: DailyReportRepository,
    },
  ],
})
export class EducationModule {}
