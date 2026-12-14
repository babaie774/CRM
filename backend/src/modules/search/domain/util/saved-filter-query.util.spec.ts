import { SAVED_FILTER_MAX_KEYS } from '../constant';

import { cleanFilterQuery } from './saved-filter-query.util';

describe('cleanFilterQuery', () => {
  it('drops paging, empty and non-string values', () => {
    expect(
      cleanFilterQuery({ view: 'mine', page: '3', limit: '20', a: '', b: 4 })
    ).toEqual({ view: 'mine' });
  });

  it('keeps at most the allowed number of keys', () => {
    const many = Object.fromEntries(
      Array.from({ length: SAVED_FILTER_MAX_KEYS + 5 }, (_, i) => [
        `k${i}`,
        'v',
      ])
    );
    expect(Object.keys(cleanFilterQuery(many))).toHaveLength(
      SAVED_FILTER_MAX_KEYS
    );
  });
});
