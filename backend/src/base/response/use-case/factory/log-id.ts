import { randomUUID } from 'node:crypto';

export const createLogId = (logId?: string): string => logId ?? randomUUID();
