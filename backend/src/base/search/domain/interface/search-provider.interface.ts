import { PackageKey } from '@modules/base/auth/domain/enum';

/** One record found by the global search (15.05). */
export interface SearchHit {
  type: string;
  id: string;
  title: string;
  subtitle: string | null;
  /** Panel path of the record, e.g. /contacts/<id>. */
  link: string;
}

/**
 * A module that wants its records in the global search registers one of
 * these. Results must already be tenant and owner scoped.
 */
export interface SearchProvider {
  readonly type: string;
  /** The package the tenant needs for these results to show. */
  readonly packageKey: PackageKey;
  search(term: string, limit: number): Promise<SearchHit[]>;
}
