'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';

import {
  DOC_TEMPLATE_PATHS,
  DOC_TEMPLATE_TEXT as TEXT,
} from '../constants/doc-templates-text';
import { usePrintMenu } from '../hooks/useDocTemplates';
import type { DocTemplateKind } from '../hooks/types';

const linkClass =
  'text-sm text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Links that print this record with each template of its kind (25.01). */
export function PrintMenuPanel({
  kind,
  recordId,
}: {
  kind: DocTemplateKind;
  recordId: string;
}) {
  const menu = usePrintMenu(kind);
  return (
    <Panel title={TEXT.PRINT_PANEL}>
      {menu.isLoading ? <LoadingRows /> : null}
      {!menu.isLoading && menu.templates.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.PRINT_NONE}</p>
      ) : null}
      <ul className="flex flex-col gap-1">
        {menu.templates.map(template => (
          <li key={template.id}>
            <Link
              href={DOC_TEMPLATE_PATHS.print(template.id, recordId)}
              className={linkClass}
            >
              {template.name}
            </Link>
          </li>
        ))}
        {menu.canEdit ? (
          <li>
            <Link href={DOC_TEMPLATE_PATHS.settings} className={linkClass}>
              {TEXT.PRINT_SETTINGS}
            </Link>
          </li>
        ) : null}
      </ul>
    </Panel>
  );
}
