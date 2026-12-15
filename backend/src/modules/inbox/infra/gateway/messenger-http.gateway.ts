import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { MESSENGER_TIMEOUT_MS } from '../../domain/constant';
import { ChannelCredentials } from '../../domain/entity';
import { ChannelKind } from '../../domain/enum';
import { MessengerGatewayPort, SendResult } from '../../domain/interface';

const HOSTS: Record<Exclude<ChannelKind, ChannelKind.WEBSITE>, string> = {
  [ChannelKind.TELEGRAM]: 'https://api.telegram.org',
  [ChannelKind.BALE]: 'https://tapi.bale.ai',
  [ChannelKind.EITAA]: 'https://eitaayar.ir',
  [ChannelKind.RUBIKA]: 'https://botapi.rubika.ir',
  [ChannelKind.WHATSAPP]: 'https://graph.facebook.com',
};
const WHATSAPP_VERSION = 'v21.0';
const ERROR_TEXT_MAX = 200;

interface Call {
  path: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
  readId: (json: Record<string, unknown>) => unknown;
}

const result = (json: Record<string, unknown>) =>
  (json.result ?? json.data ?? {}) as Record<string, unknown>;

/** Builds the official send call of each messenger. */
const buildCall = (
  kind: ChannelKind,
  credentials: ChannelCredentials,
  chatId: string,
  text: string
): Call => {
  const json = { 'content-type': 'application/json' };
  const token = encodeURIComponent(credentials.botToken ?? '');
  switch (kind) {
    case ChannelKind.TELEGRAM:
    case ChannelKind.BALE:
      return {
        path: `/bot${token}/sendMessage`,
        headers: json,
        body: { chat_id: chatId, text },
        readId: data => result(data).message_id,
      };
    case ChannelKind.EITAA:
      return {
        path: `/api/${token}/sendMessage`,
        headers: json,
        body: { chat_id: chatId, text },
        readId: data => result(data).message_id,
      };
    case ChannelKind.RUBIKA:
      return {
        path: `/v3/${token}/sendMessage`,
        headers: json,
        body: { chat_id: chatId, text },
        readId: data => result(data).message_id,
      };
    default:
      return {
        path: `/${WHATSAPP_VERSION}/${encodeURIComponent(credentials.phoneNumberId ?? '')}/messages`,
        headers: {
          ...json,
          authorization: `Bearer ${credentials.accessToken ?? ''}`,
        },
        body: {
          messaging_product: 'whatsapp',
          to: chatId,
          type: 'text',
          text: { body: text },
        },
        readId: data =>
          (data.messages as { id?: string }[] | undefined)?.[0]?.id,
      };
  }
};

/**
 * Sends through the official bot API of each messenger. The hosts are
 * fixed; MESSENGER_API_BASE_OVERRIDE (dev only) sends them all to a mock.
 */
@Injectable()
export class MessengerHttpGateway implements MessengerGatewayPort {
  private readonly override: string;

  constructor(config: ConfigService) {
    this.override = config
      .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY)
      .messenger.apiBaseOverride.replace(/\/$/, '');
  }

  async send(
    kind: ChannelKind,
    credentials: ChannelCredentials,
    chatId: string,
    text: string
  ): Promise<SendResult> {
    if (kind === ChannelKind.WEBSITE) return { messageId: null, error: null };
    const call = buildCall(kind, credentials, chatId, text);
    const host = this.override ? `${this.override}/${kind}` : HOSTS[kind];
    let response: Response;
    try {
      response = await fetch(`${host}${call.path}`, {
        method: 'POST',
        headers: call.headers,
        body: JSON.stringify(call.body),
        redirect: 'error',
        signal: AbortSignal.timeout(MESSENGER_TIMEOUT_MS),
      });
    } catch (error) {
      return {
        messageId: null,
        error: String(error).slice(0, ERROR_TEXT_MAX),
      };
    }
    const data = (await response.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    if (!response.ok || data.ok === false) {
      const reason = data.description ?? data.error ?? response.status;
      return {
        messageId: null,
        error: JSON.stringify(reason).slice(0, ERROR_TEXT_MAX),
      };
    }
    const id = call.readId(data);
    return {
      messageId: id === undefined || id === null ? null : String(id),
      error: null,
    };
  }
}
