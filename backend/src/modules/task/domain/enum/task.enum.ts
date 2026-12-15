export enum TaskStatus {
  OPEN = 'open',
  DONE = 'done',
  CANCELLED = 'cancelled',
}

export enum TaskPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

/** Repeating tasks (07.03). */
export enum TaskRecurrence {
  NONE = 'none',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

/** Ready-made views of the task inbox (07.05, 07.06). */
export enum TaskView {
  TODAY = 'today',
  OVERDUE = 'overdue',
  UPCOMING = 'upcoming',
  OPEN = 'open',
  DONE = 'done',
  ALL = 'all',
}
