'use client';

import { useState, type FormEvent } from 'react';

import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { COMMON_TEXT } from '@/shared/constants/common-text';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import type {
  KbArticle,
  KbCategory,
  KnowledgeBaseState,
} from '../hooks/useKnowledge';

const BODY_ROWS = 12;

export function ArticleForm({
  article,
  categories,
  save,
  onDone,
}: {
  article: KbArticle | null;
  categories: KbCategory[];
  save: KnowledgeBaseState['saveArticle'];
  onDone: () => void;
}) {
  const [title, setTitle] = useState(article?.title ?? '');
  const [body, setBody] = useState(article?.body ?? '');
  const [categoryId, setCategoryId] = useState(article?.categoryId ?? '');
  const [tags, setTags] = useState(
    article?.tags.join(COMMON_TEXT.LIST_SEPARATOR) ?? ''
  );
  const [isPublished, setIsPublished] = useState(article?.isPublished ?? true);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.run(
      {
        id: article?.id ?? null,
        body: {
          title: title.trim(),
          body,
          categoryId: categoryId || null,
          tags: tags
            .split(/[,،]/)
            .map(tag => tag.trim())
            .filter(Boolean),
          isPublished,
        },
      },
      onDone
    );
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <TextField
        label={TEXT.ARTICLE_TITLE}
        required
        value={title}
        onChange={event => setTitle(event.target.value)}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <SelectField
          label={TEXT.CATEGORY}
          options={categories.map(category => ({
            value: category.id,
            label: category.name,
          }))}
          placeholder={TEXT.NO_CATEGORY}
          value={categoryId}
          onChange={event => setCategoryId(event.target.value)}
        />
        <TextField
          label={TEXT.TAGS}
          hint={TEXT.TAGS_HINT}
          value={tags}
          onChange={event => setTags(event.target.value)}
        />
      </div>
      <TextAreaField
        label={TEXT.BODY}
        rows={BODY_ROWS}
        required
        value={body}
        onChange={event => setBody(event.target.value)}
      />
      <CheckboxField
        label={TEXT.PUBLISHED}
        checked={isPublished}
        onChange={setIsPublished}
      />
      <FormFooter label={TEXT.SAVE} isSaving={save.isBusy} error={save.error} />
    </form>
  );
}
