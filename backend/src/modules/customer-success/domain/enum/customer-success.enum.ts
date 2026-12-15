export enum FollowUpStatus {
  OPEN = 'open',
  DONE = 'done',
}

export enum FollowUpReason {
  /** Weekly active users fell by half or more. */
  USAGE_DROP = 'usage_drop',
  /** Nobody used the panel for two weeks. */
  INACTIVE = 'inactive',
}
