'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { PageHeader } from '@/shared/components/base/PageHeader';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';

import { AI_PATHS, AI_TEXT as TEXT } from '../constants/ai-text';
import { useCallAi } from '../hooks/useCallAi';

import { ErrorLine, Hint, linkClass } from './ai-ui';
import { InsightCard } from './InsightCard';

const STEPS = [
  { step: 'transcript', label: TEXT.MAKE_TRANSCRIPT },
  { step: 'summary', label: TEXT.MAKE_SUMMARY },
  { step: 'quality', label: TEXT.MAKE_QUALITY },
] as const;

/** Transcript, summary with next step and quality score of one call (14.01–14.04). */
export function CallAiPage({ callId }: { callId: string }) {
  const page = useCallAi(callId);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.CALL_TITLE}
        actions={
          <Link href={AI_PATHS.calls} className={linkClass}>
            {TEXT.CALLS_LINK}
          </Link>
        }
      />
      <Hint>{TEXT.CALL_HINT}</Hint>
      <div className="flex flex-wrap gap-2">
        {STEPS.map(({ step, label }) => (
          <Button
            key={step}
            variant={step === 'transcript' ? 'primary' : 'secondary'}
            isBusy={page.run.isBusy}
            onClick={() => page.run.run({ callId, step })}
          >
            {label}
          </Button>
        ))}
      </div>
      <ErrorLine text={page.run.error} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {!page.isLoading && !page.hasError && page.insights.length === 0 ? (
        <EmptyState text={TEXT.CALL_EMPTY} />
      ) : null}
      <div className="flex flex-col gap-3">
        {page.insights.map(insight => (
          <InsightCard key={insight.id} insight={insight} />
        ))}
      </div>
    </div>
  );
}
