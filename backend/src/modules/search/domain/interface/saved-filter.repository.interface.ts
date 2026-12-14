import { SavedFilter } from '../entity';
import { SavedFilterScope } from '../enum';

export interface SavedFilterRepositoryPort {
  /** The user's own filters of a scope plus the ones shared with the team. */
  findVisible(scope: SavedFilterScope, userId: string): Promise<SavedFilter[]>;
  countOwned(scope: SavedFilterScope, userId: string): Promise<number>;
  findOwnedByName(
    scope: SavedFilterScope,
    userId: string,
    name: string
  ): Promise<SavedFilter | null>;
  findById(id: string): Promise<SavedFilter | null>;
  create(values: Partial<SavedFilter>): Promise<SavedFilter>;
  save(filter: SavedFilter): Promise<SavedFilter>;
  softDelete(id: string): Promise<void>;
}

export const SAVED_FILTER_REPOSITORY_TOKEN = Symbol(
  'SAVED_FILTER_REPOSITORY_TOKEN'
);
