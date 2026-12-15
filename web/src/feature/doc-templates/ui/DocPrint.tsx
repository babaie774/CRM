'use client';

import Image from 'next/image';
import { Button } from '@/shared/components/base/Button';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { DOC_TEMPLATE_TEXT as TEXT } from '../constants/doc-templates-text';
import { useDocPrint } from '../hooks/useDocTemplates';
import type { DocItemRow } from '../hooks/types';

/** A logo is an inline data URL; the box only reserves its space. */
const LOGO_WIDTH = 160;
const LOGO_HEIGHT = 64;
const cell = 'border border-ink px-2 py-1';
const COLUMN_KEYS: (keyof DocItemRow)[] = [
  'description',
  'quantity',
  'unitPrice',
  'discount',
  'tax',
  'total',
];

/** A template filled from one record, ready for the browser's print (25.01). */
export function DocPrint({
  templateId,
  recordId,
}: {
  templateId: string;
  recordId: string;
}) {
  const view = useDocPrint(templateId, recordId);
  const doc = view.doc;
  if (view.isLoading) return <LoadingRows />;
  if (view.hasError || !doc) return <ErrorNote text={TEXT.RENDER_ERROR} />;

  return (
    <article className="flex flex-col gap-3 bg-surface p-4 text-ink print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Button variant="secondary" onClick={() => window.history.back()}>
          {TEXT.BACK}
        </Button>
        <Button onClick={() => window.print()}>{TEXT.PRINT_NOW}</Button>
      </div>
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold">{doc.name}</h1>
        {doc.logoData ? (
          <Image
            src={doc.logoData}
            alt={TEXT.LOGO_ALT}
            width={LOGO_WIDTH}
            height={LOGO_HEIGHT}
            unoptimized
            className="h-16 w-auto"
          />
        ) : null}
      </header>
      {doc.sections.map((section, index) =>
        section.type === 'text' ? (
          <p key={index} className="text-sm whitespace-pre-line" dir="auto">
            {section.text}
          </p>
        ) : (
          <div key={index} className="relative overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-page">
                  <th scope="col" className={cell}>
                    {TEXT.ROW}
                  </th>
                  {COLUMN_KEYS.map(key => (
                    <th key={key} scope="col" className={cell}>
                      {doc.columns[key]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row, at) => (
                  <tr key={at}>
                    <td className={cell}>{at + 1}</td>
                    {COLUMN_KEYS.map(key => (
                      <td key={key} className={cell}>
                        {row[key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </article>
  );
}
