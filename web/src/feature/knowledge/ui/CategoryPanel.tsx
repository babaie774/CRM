'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';

import { KNOWLEDGE_TEXT as TEXT } from '../constants/knowledge-text';
import type { KnowledgeBaseState } from '../hooks/useKnowledge';

/** Managers add, rename and remove categories. */
export function CategoryPanel({ state }: { state: KnowledgeBaseState }) {
  const [name, setName] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    state.saveCategory.run(
      { id: null, name: name.trim(), sortOrder: state.categories.length },
      () => setName('')
    );
  };
  return (
    <Panel title={TEXT.CATEGORIES}>
      <ul className="mb-3 flex flex-col gap-1">
        {state.categories.map(category => (
          <li
            key={category.id}
            className="flex items-center justify-between gap-2 text-sm"
          >
            <span>{category.name}</span>
            <Button
              variant="ghost"
              isBusy={state.deleteCategory.isBusy}
              onClick={() => state.deleteCategory.run(category.id)}
            >
              {TEXT.DELETE}
            </Button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex items-end gap-2">
        <div className="flex-1">
          <TextField
            label={TEXT.CATEGORY_NAME}
            required
            value={name}
            onChange={event => setName(event.target.value)}
          />
        </div>
        <Button
          type="submit"
          variant="secondary"
          isBusy={state.saveCategory.isBusy}
        >
          {TEXT.ADD_CATEGORY}
        </Button>
      </form>
      {(state.saveCategory.error ?? state.deleteCategory.error) ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {state.saveCategory.error ?? state.deleteCategory.error}
        </p>
      ) : null}
    </Panel>
  );
}
