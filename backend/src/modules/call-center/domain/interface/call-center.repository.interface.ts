import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { CallCenterSettings, CallRecord } from '../entity';

import { CallListFilter, CallStatsRow } from './call-center.types';

export interface CallCenterSettingsRepositoryPort {
  find(): Promise<CallCenterSettings | null>;
  /** With the dialer token, for the gateway only. */
  findWithSecret(): Promise<CallCenterSettings | null>;
  /** Any tenant; the webhook has no session. */
  findByToken(token: string): Promise<CallCenterSettings | null>;
  create(values: Partial<CallCenterSettings>): Promise<CallCenterSettings>;
  save(row: CallCenterSettings): Promise<CallCenterSettings>;
  /** Tenants that keep recordings for a limited time (06.15). */
  findAllWithRetention(): Promise<CallCenterSettings[]>;
}

export interface CallRecordRepositoryPort {
  findPage(
    filter: CallListFilter,
    page: PageRequest
  ): Promise<Page<CallRecord>>;
  findById(id: string): Promise<CallRecord | null>;
  findByExternalId(externalId: string): Promise<CallRecord | null>;
  create(values: Partial<CallRecord>): Promise<CallRecord>;
  save(row: CallRecord): Promise<CallRecord>;
  /** A call on this number that is still going on, by someone else (03.10). */
  findBusy(
    customerNumber: string,
    since: Date,
    exceptUserId: string
  ): Promise<CallRecord | null>;
  /** Ringing or answered calls of one operator since a time (06.04). */
  findLive(userId: string, since: Date): Promise<CallRecord[]>;
  stats(from: Date, to: Date): Promise<CallStatsRow[]>;
  /** Clears recording links older than the date; returns how many (06.15). */
  purgeRecordings(before: Date, limit: number): Promise<number>;
}

export const CALL_CENTER_SETTINGS_REPOSITORY_TOKEN = Symbol(
  'CALL_CENTER_SETTINGS_REPOSITORY_TOKEN'
);
export const CALL_RECORD_REPOSITORY_TOKEN = Symbol(
  'CALL_RECORD_REPOSITORY_TOKEN'
);
