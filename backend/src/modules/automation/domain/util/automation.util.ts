import { AUTOMATION_RETRY_MINUTES } from '../constant';

const MS_IN_MINUTE = 60_000;

/** When to try again after this many failed attempts. */
export const nextAutomationAttemptAt = (attempts: number, now: Date): Date => {
  const index = Math.min(attempts, AUTOMATION_RETRY_MINUTES.length) - 1;
  return new Date(
    now.getTime() + AUTOMATION_RETRY_MINUTES[index] * MS_IN_MINUTE
  );
};

export const minutesBefore = (now: Date, minutes: number): Date =>
  new Date(now.getTime() - minutes * MS_IN_MINUTE);
