'use client';

import { Modal } from '@/shared/components/base/Modal';

import {
  GO_TARGETS,
  SHORTCUTS_TEXT as TEXT,
} from '../constants/shortcuts-text';
import { useShortcuts } from '../hooks/useShortcuts';

const kbdClass = 'rounded border border-line px-2 font-mono text-xs';

/** Listens for the panel keys and shows their list on "?". */
export function KeyboardShortcuts() {
  const keys = useShortcuts();
  const rows: [string[], string][] = [
    [['/'], TEXT.SEARCH],
    [['?'], TEXT.HELP],
    ...GO_TARGETS.map((target): [string[], string] => [
      ['g', target.key],
      TEXT.GO(target.label),
    ]),
  ];
  return (
    <Modal title={TEXT.TITLE} isOpen={keys.isHelpOpen} onClose={keys.closeHelp}>
      <p className="mb-3 text-sm text-muted">{TEXT.HINT}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {rows.map(([combo, label]) => (
          <div key={label} className="contents">
            <dt dir="ltr" className="text-end">
              {combo.map((key, index) => (
                <span key={key}>
                  {index > 0 ? ` ${TEXT.THEN} ` : null}
                  <kbd className={kbdClass}>{key}</kbd>
                </span>
              ))}
            </dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
