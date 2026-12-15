import { COMMON_TEXT } from '@/shared/constants/common-text';
import { RESULT_KEY_LIMIT } from '@/shared/hooks/useResultKeys';

/** The keys of a result form, shown under its choices (15.08). */
export function KeyHints({ labels }: { labels: string[] }) {
  return (
    <div className="text-xs text-muted">
      <p className="sr-only">{COMMON_TEXT.KEYS_TITLE}</p>
      <ul className="flex flex-wrap gap-x-3 gap-y-1">
        {labels.slice(0, RESULT_KEY_LIMIT).map((label, index) => (
          <li key={label}>
            <kbd className="rounded border border-line px-1" dir="ltr">
              {`Alt+${index + 1}`}
            </kbd>{' '}
            {label}
          </li>
        ))}
        <li>
          <kbd className="rounded border border-line px-1" dir="ltr">
            Ctrl+Enter
          </kbd>{' '}
          {COMMON_TEXT.KEYS_SAVE}
        </li>
      </ul>
    </div>
  );
}
