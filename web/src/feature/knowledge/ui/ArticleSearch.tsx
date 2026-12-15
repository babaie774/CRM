'use client';

import { SelectField, TextField } from '@/shared/components/base/Field';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import type { KbCategory } from '../hooks/useKnowledge';

export function ArticleSearch({
  search,
  categoryId,
  categories,
  onSearch,
  onCategory,
}: {
  search: string;
  categoryId: string | null;
  categories: KbCategory[];
  onSearch: (value: string) => void;
  onCategory: (value: string | null) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <TextField
          label={TEXT.SEARCH}
          type="search"
          value={search}
          onChange={event => onSearch(event.target.value)}
        />
      </div>
      <SelectField
        label={TEXT.CATEGORY}
        options={categories.map(category => ({
          value: category.id,
          label: category.name,
        }))}
        placeholder={TEXT.ALL_CATEGORIES}
        value={categoryId ?? ''}
        onChange={event => onCategory(event.target.value || null)}
      />
    </div>
  );
}
