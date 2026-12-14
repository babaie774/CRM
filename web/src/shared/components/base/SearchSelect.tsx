'use client';

import { useId, useState } from 'react';

import type { SelectOption } from './Field';
import { COMMON_TEXT } from '@/shared/constants/common-text';

interface SearchSelectProps {
  label: string;
  options: SelectOption[];
  selected: SelectOption | null;
  emptyText: string;
  onSearch: (text: string) => void;
  onSelect: (option: SelectOption | null) => void;
}

/** Search box with a short result list; the caller loads options for the typed text. */
export function SearchSelect(props: SearchSelectProps) {
  const id = useId();
  const [text, setText] = useState('');

  if (props.selected) {
    return (
      <div className="flex flex-col gap-1">
        <span className="text-sm font-bold">{props.label}</span>
        <div className="flex min-h-9 items-center justify-between rounded-md border border-line bg-page px-3 text-sm">
          <span>{props.selected.label}</span>
          <button
            type="button"
            onClick={() => props.onSelect(null)}
            className="min-h-9 px-2 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            {COMMON_TEXT.CHANGE}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-bold">
        {props.label}
      </label>
      <input
        id={id}
        type="search"
        value={text}
        onChange={event => {
          setText(event.target.value);
          props.onSearch(event.target.value);
        }}
        className="min-h-9 w-full rounded-md border border-line bg-surface px-3 text-sm focus-visible:outline-2 focus-visible:outline-accent"
      />
      {text ? (
        <ul
          aria-label={props.label}
          className="max-h-48 overflow-y-auto rounded-md border border-line"
        >
          {props.options.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted">{props.emptyText}</li>
          ) : (
            props.options.map(option => (
              <li key={option.value}>
                <button
                  type="button"
                  onClick={() => props.onSelect(option)}
                  className="block min-h-9 w-full px-3 text-start text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {option.label}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
