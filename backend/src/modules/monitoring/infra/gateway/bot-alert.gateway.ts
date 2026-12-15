import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
  MonitoringEnvironment,
} from '@modules/base/core/infra/config';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { ALERT_SEND_TIMEOUT_MS } from '../../domain/constant';
import { AlertBotPort } from '../../use-case/port';

/**
 * Bale and Telegram bots share one API shape:
 *   POST {base}/bot{token}/sendMessage  { chat_id, text }
 */
@Injectable()
export class BotAlertGateway implements AlertBotPort {
  private readonly settings: MonitoringEnvironment;

  constructor(config: ConfigService) {
    this.settings = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).monitoring;
  }

  get isEnabled(): boolean {
    return Boolean(this.settings.alertBotToken && this.settings.alertBotChatId);
  }

  async send(text: string): Promise<void> {
    const base = this.settings.alertBotApiBase.replace(/\/+$/, '');
    const response = await fetch(
      `${base}/bot${this.settings.alertBotToken}/sendMessage`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: this.settings.alertBotChatId, text }),
        signal: AbortSignal.timeout(ALERT_SEND_TIMEOUT_MS),
      }
    );
    if (!response.ok) {
      throw new Error(`Alert bot answered ${String(response.status)}`);
    }
  }
}
