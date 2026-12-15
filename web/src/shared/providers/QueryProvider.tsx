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
/** On a customer's server without a valid license only the license page works (23.12). */
const LICENSE_REQUIRED_CODE = 'LICENSE_REQUIRED';
const LICENSE_PATH = '/settings/license';

const isSessionLost = (error: unknown): boolean =>
  error instanceof ApiError && error.status === UNAUTHORIZED;

const isLicenseMissing = (error: unknown): boolean =>
  error instanceof ApiError && error.errorCode === LICENSE_REQUIRED_CODE;

const shouldRetry = (count: number, error: unknown): boolean =>
  !isSessionLost(error) && !isLicenseMissing(error) && count < 1;

export function QueryProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [client] = useState(() => {
    const onError = (error: unknown) => {
      if (isSessionLost(error)) router.replace(LOGIN_PATH);
      else if (
        isLicenseMissing(error) &&
        window.location.pathname !== LICENSE_PATH
      ) {
        router.replace(LICENSE_PATH);
      }
    };
    return new QueryClient({
      queryCache: new QueryCache({ onError }),
      mutationCache: new MutationCache({ onError }),
      defaultOptions: {
        queries: {
          staleTime: STALE_TIME_MS,
          retry: shouldRetry,
        },
      },
    });
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
