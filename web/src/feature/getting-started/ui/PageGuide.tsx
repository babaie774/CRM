'use client';

import { START_TEXT as TEXT } from '../constants/start-text';
import { usePageGuide } from '../hooks/usePageGuide';

/** A short guide at the top of a main page until the user closes it (15.10). */
export function PageGuide() {
  const guide = usePageGuide();
  if (!guide.text) return null;
  return (
    <aside
      aria-label={TEXT.GUIDE_LABEL}
      className="flex flex-wrap items-start justify-between gap-2 border-b border-line bg-info-soft px-4 py-2 text-sm md:px-6"
    >
      <p className="min-w-0 flex-1">{guide.text}</p>
      <button
        type="button"
        onClick={guide.close}
        className="min-h-9 rounded-md border border-line bg-surface px-3 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
      >
        {TEXT.GUIDE_CLOSE}
      </button>
    </aside>
  );
}
