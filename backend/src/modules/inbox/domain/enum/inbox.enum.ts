/** Where a conversation comes from (06.11, 06.17, 25.02). */
export enum ChannelKind {
  /** The chat box on the business's own site. */
  WEBSITE = 'website',
  TELEGRAM = 'telegram',
  BALE = 'bale',
  EITAA = 'eitaa',
  RUBIKA = 'rubika',
  WHATSAPP = 'whatsapp',
}

export enum ConversationStatus {
  /** The chatbot is still asking its questions (25.03). */
  BOT = 'bot',
  OPEN = 'open',
  CLOSED = 'closed',
}

export enum MessageDirection {
  IN = 'in',
  OUT = 'out',
  /** Seen by staff only. */
  NOTE = 'note',
  /** Written by the chatbot. */
  BOT = 'bot',
}

export enum DeliveryStatus {
  RECEIVED = 'received',
  SENT = 'sent',
  FAILED = 'failed',
}

export enum ConversationEventKind {
  CREATED = 'created',
  HANDOFF = 'handoff',
  ASSIGNED = 'assigned',
  TRANSFERRED = 'transferred',
  CLOSED = 'closed',
  REOPENED = 'reopened',
  LINKED = 'linked',
}

/** What a chatbot question fills in. */
export enum BotField {
  NAME = 'name',
  PHONE = 'phone',
  NEED = 'need',
}
