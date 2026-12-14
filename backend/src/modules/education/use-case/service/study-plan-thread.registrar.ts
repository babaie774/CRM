import {
  RECORD_THREAD_REGISTRY_PORT,
  RecordThreadRegistryPort,
} from '@modules/service-delivery/use-case/port';

import { Inject, Injectable, OnModuleInit } from '@nestjs/common';

import { EDUCATION_THREAD_STUDY_PLAN } from '../../domain/constant';
import {
  SERVICE_CASE_REPOSITORY_TOKEN,
  STUDY_PLAN_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
  StudyPlanRepositoryPort,
} from '../../domain/interface';

/** The student asks under the weekly plan, not in a separate ticket (25.25). */
@Injectable()
export class StudyPlanThreadRegistrar implements OnModuleInit {
  constructor(
    @Inject(RECORD_THREAD_REGISTRY_PORT)
    private readonly registry: RecordThreadRegistryPort,
    @Inject(STUDY_PLAN_REPOSITORY_TOKEN)
    private readonly plans: StudyPlanRepositoryPort,
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort
  ) {}

  onModuleInit(): void {
    this.registry.register(EDUCATION_THREAD_STUDY_PLAN, async id => {
      const plan = await this.plans.findById(id);
      if (!plan) return null;
      const file = plan.caseId ? await this.cases.findById(plan.caseId) : null;
      const team = file
        ? [file.counselorUserId, file.assistantUserId, file.supervisorUserId]
        : [];
      return {
        contactId: plan.contactId,
        staffUserIds: team.filter((userId): userId is string => !!userId),
      };
    });
  }
}
