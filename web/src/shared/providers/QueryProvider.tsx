'use client';

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { ApiError } from '@/api';

const STALE_TIME_MS = 30_000;
const UNAUTHORIZED = 401;
const LOGIN_PATH = '/login';

const isSessionLost = (error: unknown): boolean =>
  error instanceof ApiError && error.status === UNAUTHORIZED;

export function QueryProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [client] = useState(() => {
    const onError = (error: unknown) => {
      if (isSessionLost(error)) router.replace(LOGIN_PATH);
    };
    return new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: {
        queries: {
          staleTime: STALE_TIME_MS,
          retry: (count, error) => !isSessionLost(error) && count < 1,
        },
      },
    });
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
