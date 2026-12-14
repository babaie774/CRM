/** Values of the optional local AI services (docker/docker-compose.ai.yml). */
export const LOCAL_AI_DEFAULTS = {
  baseUrl: 'http://ai-gateway/v1',
  chatModel: 'qwen2.5:7b',
  transcribeModel: 'Systran/faster-whisper-large-v3',
} as const;
