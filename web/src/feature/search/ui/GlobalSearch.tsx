'use client';

import Link from 'next/link';
import { useId } from 'react';

import { formatNumber } from '@/shared/utils/format';

import { HIT_TYPE_LABELS, SEARCH_TEXT } from '../constants/search-text';
import { useGlobalSearch } from '../hooks/useGlobalSearch';

export function GlobalSearch() {
  const search = useGlobalSearch();
  const inputId = useId();
  const resultsId = useId();

  const status = search.isTooShort
    ? SEARCH_TEXT.TOO_SHORT
    : search.hasError
      ? SEARCH_TEXT.LOAD_ERROR
      : search.hits.length === 0 && !search.isLoading
        ? SEARCH_TEXT.NO_RESULT
        : SEARCH_TEXT.RESULTS(formatNumber(search.hits.length));

  return (
    <div role="search" className="relative w-full max-w-md">
      <label htmlFor={inputId} className="sr-only">
        {SEARCH_TEXT.LABEL}
      </label>
      <input
        id={inputId}
        data-global-search
        aria-keyshortcuts="/"
        type="search"
        value={search.input}
        onChange={event => search.setInput(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape') search.clear();
        }}
        placeholder={SEARCH_TEXT.PLACEHOLDER}
        aria-controls={resultsId}
        autoComplete="off"
        className="min-h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent"
      />
      <div
        id={resultsId}
        hidden={!search.isOpen}
        className="absolute inset-x-0 top-full z-20 mt-1 rounded-lg border border-line bg-surface p-2 shadow-lg"
      >
        <p role="status" className="px-2 py-1 text-xs text-muted">
          {status}
        </p>
        {search.isTooShort ? null : (
          <ul className="flex flex-col">
            {search.hits.map(hit => (
              <li key={`${hit.type}-${hit.id}`}>
                <Link
                  href={hit.link}
                  onClick={search.clear}
                  className="flex min-h-9 items-center justify-between gap-3 rounded-md px-2 py-1 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="min-w-0 truncate">
                    <span className="font-bold">{hit.title}</span>
                    {hit.subtitle ? (
                      <span className="ms-2 text-muted">{hit.subtitle}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {HIT_TYPE_LABELS[hit.type]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
