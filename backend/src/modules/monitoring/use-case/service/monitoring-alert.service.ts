import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import {
  Environment,
  MonitoringEnvironment,
} from '@modules/base/core/domain/interface';
import {
  PLATFORM_SMS_PORT,
  PlatformSmsPort,
} from '@modules/communication/use-case/port';

import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  ALERT_EVENTS_MAX,
  DOWN_AFTER_FAILURES,
  ERROR_ALERT_COOLDOWN_MINUTES,
  ERROR_ALERT_WINDOW_MINUTES,
  MINUTE_MS,
  MONITORING_MESSAGES as M,
} from '../../domain/constant';
import { ErrorEvent } from '../../domain/entity';
import {
  ERROR_EVENT_REPOSITORY_TOKEN,
  ErrorEventRepositoryPort,
} from '../../domain/interface';
import { fillSlots } from '../../domain/util';
import {
  ALERT_BOT_PORT,
  AlertBotPort,
  HEALTH_PROBE_PORT,
  HealthProbePort,
} from '../port';

const minutesAgo = (minutes: number): Date =>
  new Date(Date.now() - minutes * MINUTE_MS);

const describeEvent = (event: ErrorEvent): string =>
  `- [${event.source}] ${event.method} ${event.route}: ${event.message} (×${String(event.count)})`;

/** Worker side: alerts the tech team by SMS and messenger bot (16.17). */
@Injectable()
export class MonitoringAlertService {
  private readonly logger = new Logger(MonitoringAlertService.name);
  private readonly settings: MonitoringEnvironment;
  private failuresInRow = 0;
  private isDown = false;

  constructor(
    @Inject(ERROR_EVENT_REPOSITORY_TOKEN)
    private readonly events: ErrorEventRepositoryPort,
    @Inject(PLATFORM_SMS_PORT) private readonly sms: PlatformSmsPort,
    @Inject(ALERT_BOT_PORT) private readonly bot: AlertBotPort,
    @Inject(HEALTH_PROBE_PORT) private readonly probe: HealthProbePort,
    config: ConfigService
  ) {
    this.settings = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).monitoring;
  }

  /** One message for the errors that are new or back after the cooldown. */
  async alertErrors(): Promise<number> {
    const events = await this.events.findToAlert(
      minutesAgo(ERROR_ALERT_WINDOW_MINUTES),
      minutesAgo(ERROR_ALERT_COOLDOWN_MINUTES)
    );
    if (!events.length) return 0;
    const lines = events.slice(0, ALERT_EVENTS_MAX).map(describeEvent);
    const title = fillSlots(M.ALERT_ERRORS, { count: String(events.length) });
    await this.send([title, ...lines].join('\n'));
    await this.events.markAlerted(
      events.map(event => event.id),
      new Date()
    );
    return events.length;
  }

  /** Alerts once when the API stops answering, and once when it is back. */
  async checkAvailability(): Promise<void> {
    const result = await this.probe.check(this.settings.healthUrl);
    if (result.isUp) {
      this.failuresInRow = 0;
      if (this.isDown) {
        this.isDown = false;
        await this.send(M.ALERT_UP);
      }
      return;
    }
    this.failuresInRow += 1;
    if (!this.isDown && this.failuresInRow >= DOWN_AFTER_FAILURES) {
      this.isDown = true;
      await this.send(fillSlots(M.ALERT_DOWN, { error: result.error ?? '' }));
    }
  }

  private async send(text: string): Promise<void> {
    for (const phone of this.settings.alertPhones) {
      await this.safely(() => this.sms.send(phone, text));
    }
    if (this.bot.isEnabled) await this.safely(() => this.bot.send(text));
    if (!this.settings.alertPhones.length && !this.bot.isEnabled) {
      this.logger.warn(`Alert with no channel set: ${text}`);
    }
  }

  private async safely(work: () => Promise<unknown>): Promise<void> {
    try {
      await work();
    } catch (error) {
      this.logger.warn(`Alert not sent: ${String(error)}`);
    }
  }
}
