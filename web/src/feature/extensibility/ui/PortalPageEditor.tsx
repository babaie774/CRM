'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';

import { BLOCK_TYPE_LABELS, EXT_TEXT as TEXT } from '../constants/ext-text';
import type {
  ObjectTypeInfo,
  PortalBlock,
  PortalBlockType,
  PortalPageInfo,
} from '../hooks/types';

import { RowBox } from './ext-ui';

const BLOCK_OPTIONS = Object.entries(BLOCK_TYPE_LABELS).map(
  ([value, label]) => ({ value, label })
);
const NEW_BLOCK: PortalBlock = {
  type: 'text',
  title: '',
  text: null,
  typeKey: null,
};
const NEEDS_TYPE: PortalBlockType[] = ['records', 'request_form'];

interface PageBody {
  key: string;
  title: string;
  blocks: PortalBlock[];
  sortOrder: number;
  isPublished: boolean;
}

/** Title, blocks and publish switch of one portal page (24.11). */
export function PortalPageEditor({
  page,
  types,
  save,
  onDone,
}: {
  page: PortalPageInfo | null;
  types: ObjectTypeInfo[];
  save: MutationState<{ id?: string; body: PageBody }>;
  onDone: () => void;
}) {
  const [blocks, setBlocks] = useState<PortalBlock[]>(
    page?.blocks ?? [NEW_BLOCK]
  );
  const [isPublished, setPublished] = useState(page?.isPublished ?? false);
  const update = (index: number, next: PortalBlock) =>
    setBlocks(current =>
      current.map((item, at) => (at === index ? next : item))
    );
  const typeOptions = types.map(type => ({
    value: type.key,
    label: type.name,
  }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    save.run(
      {
        id: page?.id,
        body: {
          key: page?.key ?? String(form.get('key') ?? '').trim(),
          title: String(form.get('title') ?? '').trim(),
          sortOrder: Number(form.get('sortOrder') ?? 0) || 0,
          isPublished,
          blocks: blocks.map(block => ({
            type: block.type,
            title: block.title,
            text: block.type === 'text' ? block.text : null,
            typeKey: NEEDS_TYPE.includes(block.type) ? block.typeKey : null,
          })),
        },
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {!page ? (
        <TextField
          name="key"
          label={TEXT.KEY}
          hint={TEXT.KEY_HINT}
          dir="ltr"
          required
        />
      ) : null}
      <TextField
        name="title"
        label={TEXT.TITLE}
        required
        defaultValue={page?.title ?? ''}
      />
      <TextField
        name="sortOrder"
        label={TEXT.SORT_ORDER}
        type="number"
        min={0}
        dir="ltr"
        defaultValue={page?.sortOrder ?? 0}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-bold">{TEXT.BLOCKS}</legend>
        {blocks.map((block, index) => (
          <RowBox
            key={index}
            removeLabel={TEXT.REMOVE}
            onRemove={
              blocks.length > 1
                ? () =>
                    setBlocks(current =>
                      current.filter((_, at) => at !== index)
                    )
                : undefined
            }
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <SelectField
                label={TEXT.BLOCK_TYPE}
                options={BLOCK_OPTIONS}
                value={block.type}
                onChange={event =>
                  update(index, {
                    ...block,
                    type: event.target.value as PortalBlockType,
                  })
                }
              />
              <TextField
                label={TEXT.TITLE}
                required
                value={block.title}
                onChange={event =>
                  update(index, { ...block, title: event.target.value })
                }
              />
            </div>
            {block.type === 'text' ? (
              <TextAreaField
                label={TEXT.BLOCK_TEXT}
                value={block.text ?? ''}
                onChange={event =>
                  update(index, { ...block, text: event.target.value })
                }
              />
            ) : null}
            {NEEDS_TYPE.includes(block.type) ? (
              <SelectField
                label={TEXT.BLOCK_RECORD_TYPE}
                required
                placeholder={TEXT.CHOOSE}
                options={typeOptions}
                value={block.typeKey ?? ''}
                onChange={event =>
                  update(index, {
                    ...block,
                    typeKey: event.target.value || null,
                  })
                }
              />
            ) : null}
          </RowBox>
        ))}
        <div>
          <Button
            variant="secondary"
            onClick={() => setBlocks(current => [...current, NEW_BLOCK])}
          >
            {TEXT.ADD_BLOCK}
          </Button>
        </div>
      </fieldset>
      <CheckboxField
        label={TEXT.PUBLISH}
        checked={isPublished}
        onChange={setPublished}
      />
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
