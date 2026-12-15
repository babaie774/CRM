import { RoleType } from '@modules/base/auth/domain/enum';
import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';
import { SYSTEM_ACTOR_ID } from '@modules/base/request-context/domain/constant';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  MESSAGE_SENDER_PORT,
  MessageSenderPort,
} from '@modules/communication/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  SURVEY_FIRST_SCAN_HOURS,
  SURVEY_LINK_PLACEHOLDER,
  SURVEY_RELATED_TYPE,
  SURVEY_SCAN_LIMIT,
  SurveyTrigger,
} from '../../domain/constant';
import { SurveyRequest, SurveySettings } from '../../domain/entity';
import {
  SURVEY_JOB_REPOSITORY_TOKEN,
  SURVEY_STORE_PORT,
  SurveyCandidate,
  SurveyJobRepositoryPort,
  SurveyStorePort,
} from '../../domain/interface';

import { newSurveyToken, surveyUrl } from './survey-link';

const MS_IN_HOUR = 3_600_000;
const SETTINGS_PER_RUN = 500;

export const enabledTriggers = (settings: SurveySettings): SurveyTrigger[] =>
  [
    settings.afterInvoicePaid && SurveyTrigger.INVOICE_PAID,
    settings.afterVisitClosed && SurveyTrigger.VISIT_CLOSED,
    settings.afterTicketClosed && SurveyTrigger.TICKET_CLOSED,
    settings.afterAppointmentAttended && SurveyTrigger.APPOINTMENT_ATTENDED,
  ].filter((trigger): trigger is SurveyTrigger => Boolean(trigger));

/** Worker: sends a survey SMS after a paid invoice, a visit, a ticket or an appointment (20.11). */
@Injectable()
export class SurveyJobService {
  private readonly logger = new Logger(SurveyJobService.name);
  private readonly webUrl: string;

  constructor(
    @Inject(SURVEY_JOB_REPOSITORY_TOKEN)
    private readonly jobs: SurveyJobRepositoryPort,
    @Inject(SURVEY_STORE_PORT) private readonly store: SurveyStorePort,
    @Inject(MESSAGE_SENDER_PORT) private readonly sender: MessageSenderPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    private readonly context: RequestContextService,
    config: ConfigService
  ) {
    this.webUrl = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).app.webUrl;
  }

  async run(now: Date = new Date()): Promise<number> {
    let sent = 0;
    for (const settings of await this.jobs.findEnabledSettings(
      SETTINGS_PER_RUN
    )) {
      sent += await this.runForTenant(settings, now);
    }
    return sent;
  }

  private async runForTenant(
    settings: SurveySettings,
    until: Date
  ): Promise<number> {
    const access = await this.tenants.findAccessById(settings.tenantId);
    if (!access?.isActive) return 0;
    const since =
      settings.scannedUntil ??
      new Date(until.getTime() - SURVEY_FIRST_SCAN_HOURS * MS_IN_HOUR);
    let sent = 0;
    let isComplete = true;
    for (const trigger of enabledTriggers(settings)) {
      const found = await this.jobs.findCandidates(
        settings.tenantId,
        trigger,
        { since, until },
        SURVEY_SCAN_LIMIT
      );
      if (found.length >= SURVEY_SCAN_LIMIT) isComplete = false;
      await this.context.runAs(
        {
          userId: SYSTEM_ACTOR_ID,
          tenantId: settings.tenantId,
          role: RoleType.OWNER,
          packages: access.packages,
        },
        async () => {
          for (const candidate of found) {
            sent += await this.send(settings, trigger, candidate);
          }
        }
      );
    }
    if (isComplete) await this.jobs.markScanned(settings.id, until);
    return sent;
  }

  private async send(
    settings: SurveySettings,
    trigger: SurveyTrigger,
    candidate: SurveyCandidate
  ): Promise<number> {
    try {
      const request = await this.store.of(SurveyRequest).create({
        token: newSurveyToken(),
        trigger,
        relatedId: candidate.relatedId,
        contactId: candidate.contactId,
        sentAt: new Date(),
      });
      await this.sender.sendSms({
        contactId: candidate.contactId,
        text: settings.messageText.replace(
          SURVEY_LINK_PLACEHOLDER,
          surveyUrl(this.webUrl, request.token)
        ),
        relatedType: SURVEY_RELATED_TYPE,
        relatedId: request.id,
      });
      return 1;
    } catch (error) {
      this.logger.warn(
        `Survey for ${trigger} ${candidate.relatedId} not sent: ${error instanceof Error ? error.message : String(error)}`
      );
      return 0;
    }
  }
}
