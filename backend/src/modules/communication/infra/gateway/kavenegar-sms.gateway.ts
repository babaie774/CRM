import { ENVIRONMENT_CONFIG_KEY } from '@modules/base/core/domain/constant';
import { Environment } from '@modules/base/core/domain/interface';

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  KAVENEGAR_BASE_URL,
  MESSAGE_ERROR_MAX_LENGTH,
  SMS_GATEWAY_TIMEOUT_MS,
} from '../../domain/constant';
import { SmsGatewayPort, SmsGatewayResult } from '../../domain/interface';

interface KavenegarResponse {
  return?: { status?: number; message?: string };
  entries?: { messageid?: number | string }[];
}

const HTTP_OK = 200;

/**
 * Kavenegar REST API (GET /v1/{key}/sms/send.json). SMS_API_KEY and
 * SMS_SENDER come from the API env; without a key nothing is sent.
 */
@Injectable()
export class KavenegarSmsGateway implements SmsGatewayPort {
  private readonly logger = new Logger(KavenegarSmsGateway.name);
  private readonly apiKey: string;
  private readonly sender: string;

  constructor(config: ConfigService) {
    const sms = config.getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY).sms;
    this.apiKey = sms.apiKey;
    this.sender = sms.sender;
  }

  async send(phone: string, text: string): Promise<SmsGatewayResult> {
    if (!this.apiKey) {
      return {
        isConfigured: false,
        isSent: false,
        providerMessageId: null,
        error: null,
      };
    }
    const query = new URLSearchParams({ receptor: phone, message: text });
    if (this.sender) query.set('sender', this.sender);
    const url = `${KAVENEGAR_BASE_URL}/${encodeURIComponent(this.apiKey)}/sms/send.json?${query.toString()}`;
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(SMS_GATEWAY_TIMEOUT_MS),
      });
      const body = (await response
        .json()
        .catch(() => ({}))) as KavenegarResponse;
      const status = body.return?.status ?? response.status;
      if (status !== HTTP_OK) {
        return this.failure(`${status} ${body.return?.message ?? ''}`.trim());
      }
      const messageId = body.entries?.[0]?.messageid;
      return {
        isConfigured: true,
        isSent: true,
        providerMessageId: messageId === undefined ? null : String(messageId),
        error: null,
      };
    } catch (error) {
      return this.failure(
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  private failure(reason: string): SmsGatewayResult {
    this.logger.warn(`SMS send failed: ${reason}`);
    return {
      isConfigured: true,
      isSent: false,
      providerMessageId: null,
      error: reason.slice(0, MESSAGE_ERROR_MAX_LENGTH),
    };
  }
}
