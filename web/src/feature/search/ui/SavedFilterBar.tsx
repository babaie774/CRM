'use client';

import { useState, type FormEvent } from 'react';

import type { SavedFilterScope } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';

import { FILTER_NAME_MAX_LENGTH, SEARCH_TEXT } from '../constants/search-text';
import { useSavedFilters } from '../hooks/useSavedFilters';

interface SavedFilterBarProps {
  scope: SavedFilterScope;
  keys: string[];
}

export function SavedFilterBar({ scope, keys }: SavedFilterBarProps) {
  const saved = useSavedFilters(scope, keys);
  const [chosen, setChosen] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState('');
  const [isShared, setIsShared] = useState(false);
  const chosenFilter = saved.filters.find(filter => filter.id === chosen);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    saved.save({ name: name.trim(), isShared }, () => {
      setIsSaving(false);
      setName('');
    });
  };

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="min-w-48">
        <SelectField
          label={SEARCH_TEXT.SAVED_FILTERS}
          placeholder={SEARCH_TEXT.CHOOSE_FILTER}
          options={saved.filters.map(filter => ({
            value: filter.id,
            label: filter.isShared
              ? `${filter.name} (${SEARCH_TEXT.SHARED})`
              : filter.name,
          }))}
          value={chosen}
          onChange={event => {
            setChosen(event.target.value);
            saved.apply(event.target.value);
          }}
        />
      </div>
      {chosenFilter?.isMine ? (
        <Button
          variant="ghost"
          isBusy={saved.isDeleting}
          onClick={() => {
            saved.remove(chosenFilter.id);
            setChosen('');
          }}
        >
          {SEARCH_TEXT.DELETE_FILTER}
        </Button>
      ) : null}
      <Button
        variant="secondary"
        disabled={!saved.hasCurrent}
        title={saved.hasCurrent ? undefined : SEARCH_TEXT.NOTHING_TO_SAVE}
        onClick={() => setIsSaving(true)}
      >
        {SEARCH_TEXT.SAVE_FILTER}
      </Button>
      <Modal
        title={SEARCH_TEXT.SAVE_FILTER}
        isOpen={isSaving}
        onClose={() => setIsSaving(false)}
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <TextField
            label={SEARCH_TEXT.FILTER_NAME}
            value={name}
            onChange={event => setName(event.target.value)}
            maxLength={FILTER_NAME_MAX_LENGTH}
            required
          />
          <label className="flex min-h-6 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isShared}
              onChange={event => setIsShared(event.target.checked)}
              className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
            />
            {SEARCH_TEXT.IS_SHARED}
          </label>
          {saved.saveError ? (
            <p role="alert" className="text-sm text-danger">
              {saved.saveError}
            </p>
          ) : null}
          <div className="flex justify-end">
            <Button type="submit" isBusy={saved.isSaving}>
              {SEARCH_TEXT.SAVE}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
