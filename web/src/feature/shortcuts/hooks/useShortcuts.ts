'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { GO_TARGETS } from '../constants/shortcuts-text';

const CHORD_MS = 1500;
/** KeyG stays the same key on a Persian keyboard. */
const GO_CODE = 'KeyG';

const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

const letterOf = (event: KeyboardEvent): string | null => {
  const match = /^Key([A-Z])$/.exec(event.code);
  return match ? (match[1] ?? '').toLowerCase() : null;
};

/** Panel-wide keys (15.08): "/" search, "?" help, "g" then a letter. */
export function useShortcuts() {
  const router = useRouter();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const goAt = useRef(0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTyping(event.target)) return;
      if (event.code === 'Slash' && event.shiftKey) {
        event.preventDefault();
        setIsHelpOpen(true);
        return;
      }
      if (event.code === 'Slash') {
        const box = document.querySelector<HTMLInputElement>(
          '[data-global-search]'
        );
        if (!box) return;
        event.preventDefault();
        box.focus();
        return;
      }
      if (event.code === GO_CODE) {
        goAt.current = Date.now();
        return;
      }
      const letter = letterOf(event);
      if (letter && Date.now() - goAt.current < CHORD_MS) {
        goAt.current = 0;
        const target = GO_TARGETS.find(item => item.key === letter);
        if (!target) return;
        event.preventDefault();
        router.push(target.href);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router]);

  return { isHelpOpen, closeHelp: () => setIsHelpOpen(false) };
}
