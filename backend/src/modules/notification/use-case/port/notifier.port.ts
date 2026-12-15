export interface NotifyInput {
  userIds: string[];
  title: string;
  body?: string;
  link?: string;
}

/** Other modules send in-panel notifications through this port. */
export interface NotifierPort {
  notify(input: NotifyInput): Promise<void>;
}

export const NOTIFIER_PORT = Symbol('NOTIFIER_PORT');
