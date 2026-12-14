import { MessageStatus } from '../../domain/enum';

export interface SendSmsInput {
  /** Phone wins over the contact's first phone when both are given. */
  phone?: string;
  contactId?: string;
  templateId?: string;
  text?: string;
  variables?: Record<string, string>;
  relatedType?: string;
  relatedId?: string;
}

export interface SendSmsResult {
  logId: string;
  status: MessageStatus;
}

/** Other modules (appointment reminders, workflows) send SMS through this port. */
export interface MessageSenderPort {
  sendSms(input: SendSmsInput): Promise<SendSmsResult>;
}

export const MESSAGE_SENDER_PORT = Symbol('MESSAGE_SENDER_PORT');
