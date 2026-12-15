'use client';

import { useEffect, useRef } from 'react';

/** Alt+1…Alt+9 are kept for the first nine choices of a result form. */
export const RESULT_KEY_LIMIT = 9;

const digitOf = (event: KeyboardEvent): number | null => {
  // event.code stays "Digit3" on a Persian keyboard, where event.key is a Persian digit.
  const match = /^(?:Digit|Numpad)([1-9])$/.exec(event.code);
  return match ? Number(match[1]) : null;
};

/**
 * Keyboard use of a result form (15.08): Alt+number picks a choice and
 * Ctrl+Enter (Cmd+Enter on a Mac) sends the form.
 */
export function useResultKeys(
  choices: string[],
  pick: (value: string) => void
) {
  const formRef = useRef<HTMLFormElement>(null);
  const latest = useRef({ choices, pick });
  useEffect(() => {
    latest.current = { choices, pick };
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        const digit = digitOf(event);
        const value = digit ? latest.current.choices[digit - 1] : undefined;
        if (value === undefined) return;
        event.preventDefault();
        latest.current.pick(value);
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return formRef;
}
