'use client';

import type { UseMutationResult } from '@tanstack/react-query';

/**
 * The busy flag, error text and a runner with an optional done callback,
 * the same shape for every form of the education screens.
 */
export function mutationState<TInput, TResult>(
  mutation: UseMutationResult<TResult, Error, TInput>
) {
  return {
    isBusy: mutation.isPending,
    error: mutation.error?.message,
    run: (input: TInput, onDone?: (result: TResult) => void) =>
      mutation.mutate(input, { onSuccess: result => onDone?.(result) }),
  };
}

export type MutationState<TInput, TResult = unknown> = ReturnType<
  typeof mutationState<TInput, TResult>
>;
