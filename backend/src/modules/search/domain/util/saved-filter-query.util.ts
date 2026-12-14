import {
  SAVED_FILTER_MAX_KEYS,
  SAVED_FILTER_VALUE_MAX_LENGTH,
} from '../constant';

const PAGING_KEYS = new Set(['page', 'limit']);

/** Keeps short, non-empty string values only, at most SAVED_FILTER_MAX_KEYS; paging is dropped. */
export const cleanFilterQuery = (
  query: Record<string, unknown>
): Record<string, string> => {
  const entries = Object.entries(query).filter(
    (entry): entry is [string, string] =>
      !PAGING_KEYS.has(entry[0]) &&
      typeof entry[1] === 'string' &&
      entry[1].length > 0 &&
      entry[1].length <= SAVED_FILTER_VALUE_MAX_LENGTH
  );
  return Object.fromEntries(entries.slice(0, SAVED_FILTER_MAX_KEYS));
};
