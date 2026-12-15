'use client';

import { Button } from '@/shared/components/base/Button';

import { MONITORING_TEXT as TEXT } from '../constants/monitoring-text';
import { useReportPageError } from '../hooks/useClientErrorReporter';

/** Shown when a page throws while rendering; the error is reported (16.17). */
export function PageErrorView({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}) {
  useReportPageError(error);
  return (
    <div role="alert" className="mx-auto grid max-w-md gap-3 p-6 text-center">
      <h1 className="text-lg font-bold">{TEXT.ERROR_TITLE}</h1>
      <p className="text-sm text-muted">{TEXT.ERROR_BODY}</p>
      <div>
        <Button onClick={onRetry}>{TEXT.RETRY}</Button>
      </div>
    </div>
  );
}
