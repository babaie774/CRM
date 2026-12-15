import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';
import { PortalNoticeKind } from '@modules/portal/domain/constant';
import {
  PORTAL_NOTICE_PORT,
  PortalNoticePort,
} from '@modules/portal/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  APPOINTMENT_JOB_BATCH_SIZE,
  APPOINTMENT_MESSAGES,
  APPOINTMENT_RELATED_TYPE,
} from '../../domain/constant';
import { Appointment } from '../../domain/entity';
import {
  APPOINTMENT_JOB_REPOSITORY_TOKEN,
  AppointmentJobRepositoryPort,
} from '../../domain/interface';
import { formatForSms } from '../../domain/util';

/** Worker job: texts the customer before the appointment (17.09). */
@Injectable()
export class AppointmentReminderService {
  private readonly logger = new Logger(AppointmentReminderService.name);

  constructor(
    @Inject(APPOINTMENT_JOB_REPOSITORY_TOKEN)
    private readonly jobs: AppointmentJobRepositoryPort,
    @Inject(MESSAGE_SENDER_PORT) private readonly sender: MessageSenderPort,
    @Inject(PORTAL_NOTICE_PORT) private readonly notices: PortalNoticePort,
    private readonly context: RequestContextService
  ) {}

  /** Each reminder is tried once; the message log keeps failed attempts. */
  async sendDueReminders(): Promise<number> {
    const now = new Date();
    const due = await this.jobs.findDueReminders(
      now,
      APPOINTMENT_JOB_BATCH_SIZE
    );
    for (const appointment of due) {
      if (appointment.contactId) await this.remind(appointment);
    }
    await this.jobs.markReminderSent(
      due.map(row => row.id),
      now
    );
    return due.length;
  }

  private async remind(appointment: Appointment): Promise<void> {
    try {
      await this.context.runAsTenantSystem(appointment.tenantId, async () => {
        await this.sender.sendSms({
          contactId: appointment.contactId ?? undefined,
          text: APPOINTMENT_MESSAGES.REMINDER_SMS,
          variables: {
            title: appointment.title,
            ...formatForSms(appointment.startsAt),
          },
          relatedType: APPOINTMENT_RELATED_TYPE,
          relatedId: appointment.id,
        });
        const when = formatForSms(appointment.startsAt);
        await this.notices.notify({
          contactIds: [appointment.contactId ?? ''],
          kind: PortalNoticeKind.UPCOMING_SESSION,
          title: APPOINTMENT_MESSAGES.PORTAL_SESSION_TITLE,
          body: `${appointment.title} - ${when.date} ${when.time}`,
        });
      });
    } catch (error) {
      this.logger.warn(
        `Appointment reminder ${appointment.id} failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
}
