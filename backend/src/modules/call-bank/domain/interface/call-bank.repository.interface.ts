import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { CallAttempt, CallBankDnc, CallBankRecord, CallList } from '../entity';
import { BankRecordStatus } from '../enum';

import { ImportRow, ListStats } from './call-bank.types';

export interface CallListRepositoryPort {
  findAll(isArchivedToo: boolean): Promise<CallList[]>;
  findById(id: string): Promise<CallList | null>;
  create(values: Partial<CallList>): Promise<CallList>;
  save(row: CallList): Promise<CallList>;
}

export interface RecordFilter {
  listId: string;
  status?: BankRecordStatus;
  search?: string;
}

export interface BankRecordRepositoryPort {
  /** Skips phones already in the bank; returns how many were added. */
  insertMany(listId: string, round: number, rows: ImportRow[]): Promise<number>;
  /** Pool to active, oldest first (27.02). */
  activate(listId: string, count: number): Promise<number>;
  /** Called rows of older rounds back to active (27.09). */
  recharge(listId: string, round: number): Promise<number>;
  /** Locks the next free row for the user; two callers never get the same row (27.04, 27.05). */
  pickNext(
    listId: string | null,
    userId: string,
    lockUntil: Date,
    now: Date
  ): Promise<CallBankRecord | null>;
  findLockedBy(userId: string, now: Date): Promise<CallBankRecord | null>;
  releaseLocksOf(userId: string): Promise<number>;
  findById(id: string): Promise<CallBankRecord | null>;
  save(row: CallBankRecord): Promise<CallBankRecord>;
  findPage(
    filter: RecordFilter,
    page: PageRequest
  ): Promise<Page<CallBankRecord>>;
  stats(listId: string): Promise<ListStats>;
  addAttempt(values: Partial<CallAttempt>): Promise<CallAttempt>;
  attempts(recordId: string, limit: number): Promise<CallAttempt[]>;
  findDncPhones(phones: string[]): Promise<Set<string>>;
  addDnc(values: Partial<CallBankDnc>): Promise<void>;
  listDnc(limit: number): Promise<CallBankDnc[]>;
}

export const CALL_LIST_REPOSITORY_TOKEN = Symbol('CALL_LIST_REPOSITORY_TOKEN');
export const BANK_RECORD_REPOSITORY_TOKEN = Symbol(
  'BANK_RECORD_REPOSITORY_TOKEN'
);
