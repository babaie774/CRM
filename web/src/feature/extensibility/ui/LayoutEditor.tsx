'use client';

import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { CheckboxField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';

import { EXT_TEXT as TEXT, ROLE_LABELS } from '../constants/ext-text';
import type { LayoutSection, RecordLayoutInfo } from '../hooks/types';
import { useLayoutEditor } from '../hooks/useTypeSettings';
import { joinList, splitList } from '../utils/record-values';

import { ErrorLine, Hint, RowBox } from './ext-ui';

function RoleLayout({
  layout,
  isSaving,
  onSave,
}: {
  layout: RecordLayoutInfo;
  isSaving: boolean;
  onSave: (sections: LayoutSection[], isSummary: boolean) => void;
}) {
  const [sections, setSections] = useState(layout.sections);
  const [isSummary, setSummary] = useState(layout.isSummary);
  const update = (index: number, next: LayoutSection) =>
    setSections(current =>
      current.map((item, at) => (at === index ? next : item))
    );
  return (
    <div className="flex flex-col gap-2 border-b border-line pb-4 last:border-b-0">
      <h3 className="text-sm font-bold">
        {ROLE_LABELS[layout.role] ?? layout.role} ·{' '}
        <span className="font-normal text-muted">
          {layout.isSaved ? TEXT.SAVED_LAYOUT : TEXT.DEFAULT_LAYOUT}
        </span>
      </h3>
      {sections.map((section, index) => (
        <RowBox
          key={index}
          removeLabel={TEXT.REMOVE}
          onRemove={() =>
            setSections(current => current.filter((_, at) => at !== index))
          }
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <TextField
              label={TEXT.SECTION_TITLE}
              value={section.title}
              onChange={event =>
                update(index, { ...section, title: event.target.value })
              }
            />
            <TextField
              label={TEXT.SECTION_FIELDS}
              dir="ltr"
              defaultValue={joinList(section.fieldKeys)}
              onBlur={event =>
                update(index, {
                  ...section,
                  fieldKeys: splitList(event.target.value),
                })
              }
            />
          </div>
        </RowBox>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={() =>
            setSections(current => [...current, { title: '', fieldKeys: [] }])
          }
        >
          {TEXT.ADD_SECTION}
        </Button>
        <CheckboxField
          label={TEXT.SUMMARY_ONLY}
          checked={isSummary}
          onChange={setSummary}
        />
        <Button isBusy={isSaving} onClick={() => onSave(sections, isSummary)}>
          {TEXT.SAVE}
        </Button>
      </div>
    </div>
  );
}

/** One layout per role: which fields, in which sections (24.03). */
export function LayoutEditor({ typeKey }: { typeKey: string }) {
  const page = useLayoutEditor(typeKey);
  return (
    <Panel title={TEXT.LAYOUTS}>
      <div className="flex flex-col gap-4">
        <Hint>{TEXT.LAYOUTS_HINT}</Hint>
        {page.isLoading ? <LoadingRows /> : null}
        {page.layouts.map(layout => (
          <RoleLayout
            key={`${layout.role}-${layout.version}`}
            layout={layout}
            isSaving={page.save.isBusy}
            onSave={(sections, isSummary) =>
              page.save.run({ role: layout.role, sections, isSummary })
            }
          />
        ))}
        <ErrorLine text={page.save.error} />
      </div>
    </Panel>
  );
}
