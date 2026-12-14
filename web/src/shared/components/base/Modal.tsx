'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { COMMON_TEXT } from '@/shared/constants/common-text';

interface ModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Native <dialog>: focus trap, Escape and the backdrop come from the browser. */
export function Modal({ title, isOpen, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-lg rounded-lg border border-line bg-surface p-0 text-ink backdrop:bg-ink/40"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 id={titleId} className="text-base font-bold">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="min-h-9 rounded-md px-3 text-sm text-muted hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
        >
          {COMMON_TEXT.CLOSE}
        </button>
      </div>
      <div className="p-4">{isOpen ? children : null}</div>
    </dialog>
  );
}
