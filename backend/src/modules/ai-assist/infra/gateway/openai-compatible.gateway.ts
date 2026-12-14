import { lookup } from 'node:dns/promises';

import { isPrivateAddress } from '@modules/base/core/domain/util';
import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';
import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  AI_MESSAGES as M,
  AI_TIMEOUT_MS,
  AUDIO_TIMEOUT_MS,
  ERROR_MAX_LENGTH,
  MAX_AUDIO_BYTES,
  TEMPERATURE,
  TRANSCRIBE_LANGUAGE,
} from '../../domain/constant';
import {
  AiEndpoint,
  AiModelPort,
  AiOutput,
  ChatResult,
} from '../../domain/interface';

interface ChatResponse {
  model?: string;
  choices?: { message?: { content?: string } }[];
}

/**
 * Talks to any OpenAI-style API: POST {baseUrl}/chat/completions with a JSON
 * answer, and POST {baseUrl}/audio/transcriptions for a call recording.
 * LAN addresses are refused unless AI_ALLOW_PRIVATE_ENDPOINT is true.
 */
@Injectable()
export class OpenAiCompatibleGateway implements AiModelPort {
  private readonly logger = new Logger(OpenAiCompatibleGateway.name);
  private readonly allowPrivate: boolean;

  constructor(config: ConfigService) {
    this.allowPrivate = config.getOrThrow<Environment>(
      ENVIRONMENT_CONFIG_KEY
    ).ai.allowPrivateEndpoint;
  }

  async chatJson(
    endpoint: AiEndpoint,
    system: string,
    user: string
  ): Promise<ChatResult> {
    const response = await this.post(endpoint, '/chat/completions', {
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: endpoint.model,
        temperature: TEMPERATURE,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
    const body = (await response.json()) as ChatResponse;
    return {
      data: parseJson(body.choices?.[0]?.message?.content ?? ''),
      model: body.model ?? endpoint.model,
    };
  }

  async transcribe(endpoint: AiEndpoint, audioUrl: string): Promise<string> {
    const audio = await this.download(audioUrl);
    const form = new FormData();
    form.append('file', audio, 'call-audio');
    form.append('model', endpoint.model);
    form.append('language', TRANSCRIBE_LANGUAGE);
    form.append('response_format', 'json');
    const response = await this.post(endpoint, '/audio/transcriptions', {
      body: form,
    });
    const body = (await response.json()) as { text?: string };
    return (body.text ?? '').trim();
  }

  private async post(
    endpoint: AiEndpoint,
    path: string,
    init: { headers?: Record<string, string>; body: string | FormData }
  ): Promise<Response> {
    const url = new URL(endpoint.baseUrl.replace(/\/+$/, '') + path);
    await this.assertReachable(url);
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...init.headers,
        ...(endpoint.apiKey
          ? { authorization: `Bearer ${endpoint.apiKey}` }
          : {}),
      },
      body: init.body,
      redirect: 'manual',
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    }).catch((error: unknown) => {
      this.logger.warn(`AI request failed: ${String(error)}`);
      throw AppException.badRequest(M.MODEL_FAILED);
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      this.logger.warn(
        `AI ${path} HTTP ${response.status} ${detail}`.slice(
          0,
          ERROR_MAX_LENGTH
        )
      );
      throw AppException.badRequest(M.MODEL_FAILED);
    }
    return response;
  }

  private async download(audioUrl: string): Promise<Blob> {
    const url = new URL(audioUrl);
    await this.assertReachable(url);
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(AUDIO_TIMEOUT_MS),
    }).catch(() => null);
    if (!response?.ok) throw AppException.badRequest(M.AUDIO_FAILED);
    const size = Number(response.headers.get('content-length') ?? 0);
    if (size > MAX_AUDIO_BYTES) throw AppException.badRequest(M.AUDIO_TOO_BIG);
    const audio = await response.blob();
    if (audio.size > MAX_AUDIO_BYTES) {
      throw AppException.badRequest(M.AUDIO_TOO_BIG);
    }
    return audio;
  }

  private async assertReachable(url: URL): Promise<void> {
    if (this.allowPrivate) return;
    const addresses = await lookup(url.hostname, { all: true }).catch(() => {
      throw AppException.badRequest(M.MODEL_FAILED);
    });
    if (addresses.some(entry => isPrivateAddress(entry.address))) {
      throw AppException.badRequest(M.PRIVATE_ENDPOINT);
    }
  }
}

const parseJson = (content: string): AiOutput => {
  const start = content.indexOf('{');
  const end = content.lastIndexOf('}');
  try {
    const parsed: unknown = JSON.parse(content.slice(start, end + 1));
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as AiOutput;
    }
  } catch {
    // falls through to the error below
  }
  throw AppException.badRequest(M.MODEL_FAILED);
};
