export enum MessageChannel {
  SMS = 'sms',
  EMAIL = 'email',
}

/** skipped = no provider is configured for this channel (dev, or not bought yet). */
export enum MessageStatus {
  SENT = 'sent',
  FAILED = 'failed',
  SKIPPED = 'skipped',
}
