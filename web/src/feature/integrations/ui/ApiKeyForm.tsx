'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { SECTION_LABELS } from '@/shared/constants/access-sections';

import {
  INTEGRATIONS_TEXT,
  KEY_NAME_MAX_LENGTH,
} from '../constants/integrations-text';
import type { CreateApiKeyInput } from '../hooks/types';

const checkboxClass =
  'size-6 focus-visible:outline-2 focus-visible:outline-accent';

interface ApiKeyFormProps {
  sections: readonly string[];
  isBusy: boolean;
  onCreate: (input: CreateApiKeyInput) => void;
}

/** Name, write access, test key and the sections a new key may use (16.04). */
export function ApiKeyForm({ sections, isBusy, onCreate }: ApiKeyFormProps) {
  const [name, setName] = useState('');
  const [canWrite, setCanWrite] = useState(false);
  const [isTest, setIsTest] = useState(false);
  const [chosen, setChosen] = useState<string[]>([]);

  const toggle = (section: string, isOn: boolean) =>
    setChosen(current =>
      isOn ? [...current, section] : current.filter(item => item !== section)
    );

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onCreate({
      name: name.trim(),
      canWrite: canWrite && !isTest,
      isTest,
      ...(chosen.length ? { sections: chosen } : {}),
    });
    setName('');
    setCanWrite(false);
    setIsTest(false);
    setChosen([]);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="mb-4 grid gap-3 border-b border-line pb-4"
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1">
          <TextField
            label={INTEGRATIONS_TEXT.KEY_NAME}
            value={name}
            maxLength={KEY_NAME_MAX_LENGTH}
            onChange={event => setName(event.target.value)}
            required
          />
        </div>
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={canWrite && !isTest}
            disabled={isTest}
            onChange={event => setCanWrite(event.target.checked)}
            className={checkboxClass}
          />
          {INTEGRATIONS_TEXT.CAN_WRITE}
        </label>
        <label className="flex min-h-9 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isTest}
            onChange={event => setIsTest(event.target.checked)}
            className={checkboxClass}
          />
          {INTEGRATIONS_TEXT.IS_TEST}
        </label>
      </div>
      <fieldset>
        <legend className="mb-1 text-sm font-bold">
          {INTEGRATIONS_TEXT.SECTIONS}
        </legend>
        <p className="mb-2 text-xs text-muted">
          {INTEGRATIONS_TEXT.SECTIONS_HINT}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {sections.map(section => (
            <label
              key={section}
              className="flex min-h-9 items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={chosen.includes(section)}
                onChange={event => toggle(section, event.target.checked)}
                className={checkboxClass}
              />
              {SECTION_LABELS[section] ?? section}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <Button type="submit" isBusy={isBusy}>
          {INTEGRATIONS_TEXT.CREATE}
        </Button>
      </div>
    </form>
  );
}
