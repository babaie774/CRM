export interface SystemTaskInput {
  title: string;
  description?: string | null;
  dueAt: Date;
  assigneeUserId: string;
  contactId?: string | null;
  relatedType?: string | null;
  relatedId?: string | null;
}

/** Workflows and sequences create follow-up tasks through this port (10.03, 07.10). */
export interface TaskCreationPort {
  /** Assignee must be an active member; returns null when they are not. */
  createForSystem(input: SystemTaskInput): Promise<string | null>;
  /** Hands a leaving user's open tasks and reminders to a successor (27.11). */
  reassignOpen(fromUserId: string, toUserId: string): Promise<number>;
}

export const TASK_CREATION_PORT = Symbol('TASK_CREATION_PORT');
