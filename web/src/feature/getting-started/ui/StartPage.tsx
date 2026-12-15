'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';
import { formatNumber } from '@/shared/utils/format';

import {
  PERCENT_TEXT,
  START_TEXT as TEXT,
  STEP_COUNT,
  STEP_HINTS,
  STEP_LABELS,
} from '../constants/start-text';
import { useStartPage } from '../hooks/useStartPage';

const FULL = 100;
const linkClass =
  'inline-flex min-h-9 items-center rounded-md border border-line bg-surface px-4 text-sm font-bold hover:bg-page focus-visible:outline-2 focus-visible:outline-accent';

/** The getting-started checklist (15.15) and the guides switch (15.10). */
export function StartPage() {
  const page = useStartPage();
  const body = () => {
    if (page.isLoading) return <LoadingRows />;
    if (page.error) return <ErrorNote text={page.error} />;
    const percent = PERCENT_TEXT(formatNumber(page.percent));
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <progress
            className="h-3 w-full accent-accent"
            max={FULL}
            value={page.percent}
            aria-label={TEXT.PROGRESS}
          />
          <p className="text-sm text-muted">{percent}</p>
        </div>
        <ol className="flex flex-col divide-y divide-line">
          {page.steps.map(step => (
            <li
              key={step.step}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {STEP_LABELS[step.step]}
                  <Chip
                    label={step.isDone ? TEXT.DONE : TEXT.TODO}
                    tone={step.isDone ? 'good' : 'neutral'}
                  />
                </p>
                <p className="text-sm text-muted">{STEP_HINTS[step.step]}</p>
                <p className="text-xs text-muted">
                  {STEP_COUNT(formatNumber(step.count))}
                </p>
              </div>
              {step.href && !step.isDone ? (
                <Link href={step.href} className={linkClass}>
                  {TEXT.GO}
                </Link>
              ) : null}
            </li>
          ))}
        </ol>
        {page.percent >= FULL ? (
          <p role="status" className="text-sm">
            {TEXT.ALL_DONE}{' '}
            <Link href="/" className="font-bold text-accent underline">
              {TEXT.DASHBOARD}
            </Link>
          </p>
        ) : null}
      </div>
    );
  };
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      <p className="text-sm text-muted">{TEXT.HINT}</p>
      <Panel title={TEXT.PROGRESS}>{body()}</Panel>
      <Panel title={TEXT.GUIDES}>
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted">{TEXT.GUIDES_HINT}</p>
          <Button
            variant="secondary"
            isBusy={page.resetGuides.isBusy}
            onClick={() => page.resetGuides.run(undefined)}
          >
            {TEXT.RESET_GUIDES}
          </Button>
          {page.resetGuides.isDone ? (
            <p role="status" className="text-sm">
              {TEXT.GUIDES_RESET}
            </p>
          ) : null}
          {page.resetGuides.error ? (
            <ErrorNote text={page.resetGuides.error} />
          ) : null}
        </div>
      </Panel>
    </div>
  );
}
