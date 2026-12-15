export enum MessageChannel {
  SMS = 'sms',
  EMAIL = 'email',
}

/**
 * skipped = no provider is configured for this channel (dev, or not bought
 * yet); queued = waits for the worker (bulk sends, 15.13); sending = taken
 * by a worker.
 */
export enum MessageStatus {
  QUEUED = 'queued',
  SENDING = 'sending',
  SENT = 'sent',
  FAILED = 'failed',
  SKIPPED = 'skipped',
}
