'use client';

import { useState } from 'react';

import { useImportRowsMutation, type ImportResult } from '@/api';

import type { ImportRowInput } from './types';

const CHUNK_SIZE = 1000;

const EMPTY: ImportResult = {
  inserted: 0,
  duplicates: 0,
  invalid: 0,
  blocked: 0,
};

const add = (sum: ImportResult, part: ImportResult): ImportResult => ({
  inserted: sum.inserted + part.inserted,
  duplicates: sum.duplicates + part.duplicates,
  invalid: sum.invalid + part.invalid,
  blocked: sum.blocked + part.blocked,
});

/** Sends mapped rows in chunks of 1000 and adds up the answers (27.03). */
export function useCsvImport(listId: string) {
  const mutation = useImportRowsMutation();
  const [sent, setSent] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const run = async (rows: ImportRowInput[]) => {
    setIsRunning(true);
    setError(undefined);
    setResult(null);
    setSent(0);
    let sum = EMPTY;
    try {
      for (let start = 0; start < rows.length; start += CHUNK_SIZE) {
        const chunk = rows.slice(start, start + CHUNK_SIZE);
        sum = add(sum, await mutation.mutateAsync({ id: listId, rows: chunk }));
        setSent(start + chunk.length);
      }
      setResult(sum);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : undefined);
      setResult(sum);
    } finally {
      setIsRunning(false);
    }
  };

  return { run, sent, result, isRunning, error };
}
