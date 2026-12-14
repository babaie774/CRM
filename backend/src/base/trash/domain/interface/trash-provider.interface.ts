import { PackageKey } from '@modules/base/auth/domain/enum';

/** One deleted record as the recycle bin lists it (12.12). */
export interface TrashItem {
  type: string;
  id: string;
  title: string;
  subtitle: string | null;
  deletedAt: Date;
}

/**
 * A module's deleted records. list and restore run for the request's tenant;
 * purge runs in the worker for every tenant and permanently removes rows
 * deleted before the given time, except the ids a guard keeps.
 */
export interface TrashProvider {
  readonly type: string;
  readonly packageKey: PackageKey;
  list(
    page: number,
    limit: number
  ): Promise<{ items: TrashItem[]; total: number }>;
  /** False when the record is not in this tenant's bin. */
  restore(id: string): Promise<boolean>;
  findPurgeable(before: Date, limit: number): Promise<string[]>;
  purge(ids: string[]): Promise<void>;
  /**
   * Bins (or brings back) this type's rows that belong to a parent record
   * binned at the given time, e.g. a contact's tasks. No-op when unrelated.
   */
  followParent(link: TrashParentLink): Promise<void>;
}

/** A parent record that went to the bin or came back from it. */
export interface TrashParentLink {
  parentType: string;
  parentId: string;
  deletedAt: Date;
  isBinned: boolean;
}

/** Lets another module keep a deleted record, e.g. a contact an invoice names. */
export interface TrashPurgeGuard {
  readonly type: string;
  keptIds(ids: string[]): Promise<string[]>;
}
