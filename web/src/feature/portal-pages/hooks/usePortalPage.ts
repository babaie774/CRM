'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import {
  ApiError,
  portalFileUrl,
  usePortalFilesQuery,
  usePortalPageViewQuery,
  usePortalRequestMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

import { PORTAL_PAGES_PATHS } from '../constants/portal-pages-text';

const UNAUTHORIZED = 401;

export function usePortalPage(key: string) {
  const router = useRouter();
  const view = usePortalPageViewQuery(key);
  const hasFiles = Boolean(
    view.data?.blocks.some(block => block.type === 'files')
  );
  const files = usePortalFilesQuery(hasFiles);
  const request = usePortalRequestMutation(key);
  const isSignedOut =
    view.error instanceof ApiError && view.error.status === UNAUTHORIZED;

  useEffect(() => {
    if (isSignedOut) router.replace(PORTAL_PAGES_PATHS.LOGIN);
  }, [isSignedOut, router]);

  return {
    page: view.data,
    isLoading: view.isPending || isSignedOut,
    hasError: view.isError && !isSignedOut,
    files: files.data ?? [],
    fileUrl: portalFileUrl,
    request: mutationState(request),
    isSent: request.isSuccess,
  };
}
