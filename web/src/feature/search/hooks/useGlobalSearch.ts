'use client';

import { useEffect, useState } from 'react';

import { SEARCH_MIN_LENGTH, useGlobalSearchQuery } from '@/api';

const DEBOUNCE_MS = 300;

export function useGlobalSearch() {
  const [input, setInput] = useState('');
  const [term, setTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setTerm(input.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [input]);

  const query = useGlobalSearchQuery(term);
  return {
    input,
    setInput,
    clear: () => setInput(''),
    isOpen: input.trim().length > 0,
    isTooShort: input.trim().length < SEARCH_MIN_LENGTH,
    isLoading: query.isFetching,
    hasError: query.isError,
    hits: query.data ?? [],
  };
}
