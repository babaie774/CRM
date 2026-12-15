import { formatNumber } from '@/shared/utils/format';
import { USAGE_OF } from '@/shared/constants/subscription-labels';

import {
  LIMIT_WARNING_RATIO,
  SUBSCRIPTION_TEXT as TEXT,
} from '../constants/subscription-text';

const PERCENT = 100;

export const linkClass =
  'inline-flex min-h-6 items-center text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Usage against a plan limit, as text with a bar that only helps the eye. */
export function UsageMeter({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number;
}) {
  const ratio = limit > 0 ? Math.min(used / limit, 1) : 1;
  const isNear = ratio >= LIMIT_WARNING_RATIO;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between gap-2 text-sm">
        <span>{label}</span>
        <span className={isNear ? 'font-bold text-warn' : undefined}>
          {USAGE_OF(formatNumber(used), formatNumber(limit))}
          {isNear ? ` · ${TEXT.LIMIT_NEAR}` : ''}
        </span>
      </div>
      <div aria-hidden className="h-2 rounded-full bg-page">
        <div
          className={`h-2 rounded-full ${isNear ? 'bg-warn' : 'bg-good'}`}
          style={{ width: `${Math.round(ratio * PERCENT)}%` }}
        />
      </div>
    </div>
  );
}

export function ErrorLine({ text }: { text?: string }) {
  return text ? (
    <p role="alert" className="text-sm text-danger">
      {text}
    </p>
  ) : null;
}
