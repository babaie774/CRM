'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { SearchSelect } from '@/shared/components/base/SearchSelect';
import { LoadingRows } from '@/shared/components/base/StateViews';

import { CONTACTS_TEXT as TEXT } from '../constants/contacts-text';
import { useContactRelations } from '../hooks/useContactLinks';

const linkClass =
  'inline-flex min-h-6 items-center text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Parents, payers, colleagues and other people tied to this contact (01.04). */
export function ContactRelationsPanel({ contactId }: { contactId: string }) {
  const state = useContactRelations(contactId);
  return (
    <Panel title={TEXT.RELATIONS}>
      {state.isLoading ? <LoadingRows /> : null}
      {!state.isLoading && state.items.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.NO_RELATIONS}</p>
      ) : null}
      <ul className="flex flex-col gap-2 text-sm">
        {state.items.map(item => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span>
              <Link
                href={`/contacts/${item.relatedContactId}`}
                className={linkClass}
              >
                {item.relatedContactName}
              </Link>
              <span className="text-muted">{` · ${item.relationType}`}</span>
            </span>
            <Button
              variant="ghost"
              aria-label={TEXT.REMOVE_RELATION(item.relatedContactName)}
              isBusy={state.remove.isBusy}
              onClick={() => state.remove.run(item.id)}
            >
              {TEXT.REMOVE}
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex flex-col gap-2"
        onSubmit={event => {
          event.preventDefault();
          state.add.run();
        }}
      >
        <SearchSelect
          label={TEXT.RELATED}
          options={state.related.options.filter(
            option => option.value !== contactId
          )}
          selected={state.related.selected}
          emptyText={TEXT.EMPTY}
          onSearch={state.related.setSearch}
          onSelect={state.related.setSelected}
        />
        <TextField
          label={TEXT.RELATION_TYPE}
          hint={TEXT.RELATION_HINT}
          value={state.relationType}
          onChange={event => state.setRelationType(event.target.value)}
        />
        {state.add.error ? (
          <p role="alert" className="text-sm text-danger">
            {state.add.error}
          </p>
        ) : null}
        <div>
          <Button
            type="submit"
            variant="secondary"
            disabled={!state.canAdd}
            isBusy={state.add.isBusy}
          >
            {TEXT.ADD_RELATION}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
