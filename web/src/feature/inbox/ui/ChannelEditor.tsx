'use client';

import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  CheckboxField,
  SelectField,
  TextAreaField,
  TextField,
  type SelectOption,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import type { MutationState } from '@/shared/hooks/mutation-state';

import {
  BOT_FIELD_LABELS,
  INBOX_TEXT as TEXT,
  KIND_LABELS,
  KIND_SECRETS,
  SECRET_LABELS,
} from '../constants/inbox-text';
import type {
  BotField,
  ChannelKind,
  ChannelSecret,
  InboxChannelInfo,
  SaveInboxChannelInput,
} from '../hooks/types';

const KIND_OPTIONS = Object.entries(KIND_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const FIELD_OPTIONS = Object.entries(BOT_FIELD_LABELS).map(
  ([value, label]) => ({ value, label })
);

const isKind = (value: string): value is ChannelKind => value in KIND_LABELS;
const isField = (value: string): value is BotField => value in BOT_FIELD_LABELS;

const emptyDraft = (): SaveInboxChannelInput => ({
  name: '',
  kind: 'website',
  isActive: true,
  isBotEnabled: true,
  greeting: null,
  handoffText: null,
  botQuestions: [
    { field: 'name', prompt: '' },
    { field: 'phone', prompt: '' },
  ],
  memberIds: [],
});

/** Create or edit one channel; secrets are write-only. */
export function ChannelEditor({
  channel,
  users,
  save,
  onDone,
}: {
  channel: InboxChannelInfo | null;
  users: SelectOption[];
  save: MutationState<{ id?: string; body: SaveInboxChannelInput }>;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState<SaveInboxChannelInput>(
    channel
      ? {
          name: channel.name,
          kind: channel.kind,
          isActive: channel.isActive,
          isBotEnabled: channel.isBotEnabled,
          greeting: channel.greeting,
          handoffText: channel.handoffText,
          botQuestions: channel.botQuestions,
          memberIds: channel.memberIds,
        }
      : emptyDraft()
  );
  const [secrets, setSecrets] = useState<
    Partial<Record<ChannelSecret, string>>
  >({});
  const patch = (changes: Partial<SaveInboxChannelInput>) =>
    setDraft(current => ({ ...current, ...changes }));
  const saved: readonly ChannelSecret[] = channel?.savedSecrets ?? [];

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const filled = Object.fromEntries(
      Object.entries(secrets).filter(([, value]) => value?.trim())
    );
    save.run(
      {
        id: channel?.id,
        body: {
          ...draft,
          greeting: draft.greeting?.trim() || null,
          handoffText: draft.handoffText?.trim() || null,
          botQuestions: draft.botQuestions.filter(q => q.prompt.trim()),
          credentials: Object.keys(filled).length > 0 ? filled : undefined,
        },
      },
      onDone
    );
  };

  return (
    <form
      onSubmit={submit}
      aria-label={channel ? TEXT.EDIT_CHANNEL : TEXT.NEW_CHANNEL}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4"
    >
      <div className="grid gap-3 md:grid-cols-2">
        <TextField
          label={TEXT.NAME}
          required
          value={draft.name}
          onChange={event => patch({ name: event.target.value })}
        />
        <SelectField
          label={TEXT.KIND}
          options={KIND_OPTIONS}
          disabled={Boolean(channel)}
          value={draft.kind}
          onChange={event => {
            if (isKind(event.target.value)) patch({ kind: event.target.value });
          }}
        />
      </div>
      <CheckboxField
        label={TEXT.IS_ACTIVE}
        checked={draft.isActive}
        onChange={isActive => patch({ isActive })}
      />
      {KIND_SECRETS[draft.kind].length > 0 ? (
        <fieldset className="flex flex-col gap-2 rounded-md border border-line p-3">
          <legend className="px-1 text-sm font-bold">{TEXT.SECRETS}</legend>
          {KIND_SECRETS[draft.kind].map(key => (
            <TextField
              key={key}
              label={SECRET_LABELS[key]}
              type="password"
              autoComplete="off"
              dir="ltr"
              hint={
                saved.includes(key) ? TEXT.SECRET_SAVED : TEXT.SECRET_MISSING
              }
              value={secrets[key] ?? ''}
              onChange={event =>
                setSecrets(current => ({
                  ...current,
                  [key]: event.target.value,
                }))
              }
            />
          ))}
        </fieldset>
      ) : null}
      <TextAreaField
        label={TEXT.GREETING}
        rows={2}
        value={draft.greeting ?? ''}
        onChange={event => patch({ greeting: event.target.value })}
      />
      <CheckboxField
        label={TEXT.BOT_ENABLED}
        checked={draft.isBotEnabled}
        onChange={isBotEnabled => patch({ isBotEnabled })}
      />
      {draft.isBotEnabled ? (
        <BotQuestions
          questions={draft.botQuestions}
          onChange={botQuestions => patch({ botQuestions })}
        />
      ) : null}
      <TextAreaField
        label={TEXT.HANDOFF}
        rows={2}
        value={draft.handoffText ?? ''}
        onChange={event => patch({ handoffText: event.target.value })}
      />
      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-bold">{TEXT.MEMBERS}</legend>
        <p className="text-xs text-muted">{TEXT.MEMBERS_HINT}</p>
        <div className="grid gap-1 sm:grid-cols-2">
          {users.map(user => (
            <CheckboxField
              key={user.value}
              label={user.label}
              checked={draft.memberIds.includes(user.value)}
              onChange={isOn =>
                patch({
                  memberIds: isOn
                    ? [...draft.memberIds, user.value]
                    : draft.memberIds.filter(id => id !== user.value),
                })
              }
            />
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-start gap-2">
        <FormFooter
          label={TEXT.SAVE}
          isSaving={save.isBusy}
          error={save.error}
        />
        <Button variant="ghost" onClick={onDone}>
          {TEXT.CANCEL}
        </Button>
      </div>
    </form>
  );
}

function BotQuestions({
  questions,
  onChange,
}: {
  questions: SaveInboxChannelInput['botQuestions'];
  onChange: (next: SaveInboxChannelInput['botQuestions']) => void;
}) {
  const update = (
    index: number,
    changes: Partial<(typeof questions)[number]>
  ) =>
    onChange(
      questions.map((question, at) =>
        at === index ? { ...question, ...changes } : question
      )
    );
  return (
    <fieldset className="flex flex-col gap-2 rounded-md border border-line p-3">
      <legend className="px-1 text-sm font-bold">{TEXT.QUESTIONS}</legend>
      {questions.map((question, index) => (
        <div
          key={index}
          className="grid items-end gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_auto]"
        >
          <SelectField
            label={TEXT.FIELD}
            options={FIELD_OPTIONS}
            value={question.field}
            onChange={event => {
              if (isField(event.target.value)) {
                update(index, { field: event.target.value });
              }
            }}
          />
          <TextField
            label={TEXT.PROMPT}
            value={question.prompt}
            onChange={event => update(index, { prompt: event.target.value })}
          />
          <Button
            variant="ghost"
            onClick={() => onChange(questions.filter((_, at) => at !== index))}
          >
            {TEXT.REMOVE}
          </Button>
        </div>
      ))}
      <div>
        <Button
          variant="secondary"
          onClick={() =>
            onChange([...questions, { field: 'need', prompt: '' }])
          }
        >
          {TEXT.ADD_QUESTION}
        </Button>
      </div>
    </fieldset>
  );
}
