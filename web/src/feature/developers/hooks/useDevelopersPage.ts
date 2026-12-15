'use client';

import { useMemo, useState } from 'react';

import { usePublicApiSpecQuery } from '@/api';

import { groupEndpoints, matchesSearch } from '../utils/openapi';

/** The public API spec, grouped by tag, with a tag filter and a search (16.15). */
export function useDevelopersPage() {
  const spec = usePublicApiSpecQuery();
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const groups = useMemo(
    () => (spec.data ? groupEndpoints(spec.data) : []),
    [spec.data]
  );
  const shown = groups
    .filter(group => !tag || group.tag === tag)
    .map(group => ({
      ...group,
      endpoints: group.endpoints.filter(endpoint =>
        matchesSearch(endpoint, search)
      ),
    }))
    .filter(group => group.endpoints.length > 0);
  return {
    isLoading: spec.isPending,
    hasError: spec.isError,
    version: spec.data?.info.version ?? '',
    tags: groups.map(group => group.tag),
    groups: shown,
    search,
    setSearch,
    tag,
    setTag,
  };
}
