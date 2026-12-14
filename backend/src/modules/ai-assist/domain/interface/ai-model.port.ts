import type { AiEndpoint, ChatResult } from './ai.types';

export const AI_MODEL_PORT = Symbol('AiModelPort');

/** An OpenAI-style API: chat completions with JSON answers, and transcription. */
export interface AiModelPort {
  chatJson(
    endpoint: AiEndpoint,
    system: string,
    user: string
  ): Promise<ChatResult>;
  transcribe(endpoint: AiEndpoint, audioUrl: string): Promise<string>;
}
