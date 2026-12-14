import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  TASK_CREATION_PORT,
  TaskCreationPort,
} from '@modules/task/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  ALERT_BATCH,
  ALERT_TASK_DUE_HOURS,
  EDUCATION_MESSAGES,
  EDUCATION_RELATED_TYPE,
  MS_IN_HOUR,
} from '../../domain/constant';
import {
  AlertCandidate,
  SERVICE_CASE_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
} from '../../domain/interface';
import { toDay } from '../../domain/util';

/** A follow-up task for each student silent for the tenant's number of days (22.11). */
@Injectable()
export class EducationAlertService {
  private readonly logger = new Logger(EducationAlertService.name);

  constructor(
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort,
    @Inject(TASK_CREATION_PORT) private readonly tasks: TaskCreationPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    private readonly context: RequestContextService
  ) {}

  async alertSilentStudents(): Promise<number> {
    const today = toDay(new Date());
    const rows = await this.cases.findAlertCandidates(today, ALERT_BATCH);
    let made = 0;
    for (const row of rows) {
      try {
        await this.context.runAsTenantSystem(row.tenantId, () =>
          this.alert(row, today)
        );
        made += 1;
      } catch (error) {
        this.logger.warn(
          `missing-report alert failed for case ${row.caseId}: ${String(error)}`
        );
      }
    }
    return made;
  }

  private async alert(row: AlertCandidate, today: string): Promise<void> {
    const names = await this.contacts.findNames([row.contactId]);
    const name = names.get(row.contactId) ?? EDUCATION_MESSAGES.UNKNOWN_STUDENT;
    await this.tasks.createForSystem({
      title: EDUCATION_MESSAGES.ALERT_TASK_TITLE(name),
      description: EDUCATION_MESSAGES.ALERT_TASK_TEXT(row.silentDays),
      dueAt: new Date(Date.now() + ALERT_TASK_DUE_HOURS * MS_IN_HOUR),
      assigneeUserId: row.assigneeUserId,
      contactId: row.contactId,
      relatedType: EDUCATION_RELATED_TYPE,
      relatedId: row.caseId,
    });
    await this.cases.markAlerted(row.caseId, today);
  }
}
