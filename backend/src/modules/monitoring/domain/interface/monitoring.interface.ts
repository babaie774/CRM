import { ErrorEvent } from '../entity';
import { ErrorSource } from '../enum';

export interface ErrorInput {
  source: ErrorSource;
  message: string;
  stack: string | null;
  method: string;
  route: string;
  appVersion: string | null;
}

export interface SourceCount {
  source: ErrorSource;
  events: number;
}

export interface ErrorEventRepositoryPort {
  /** Adds one, or counts it on the event with the same fingerprint. */
  record(fingerprint: string, input: ErrorInput): Promise<void>;
  /** Seen since `since` and not alerted since `alertedBefore`. */
  findToAlert(since: Date, alertedBefore: Date): Promise<ErrorEvent[]>;
  markAlerted(ids: string[], at: Date): Promise<void>;
  countSince(since: Date): Promise<SourceCount[]>;
}

export const ERROR_EVENT_REPOSITORY_TOKEN = Symbol(
  'ERROR_EVENT_REPOSITORY_TOKEN'
);
