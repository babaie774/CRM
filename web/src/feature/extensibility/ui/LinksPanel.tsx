'use client';

import Link from 'next/link';
import type { FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState, LoadingRows } from '@/shared/components/base/StateViews';

import {
  CONTACT_SIDE,
  EXT_PATHS,
  EXT_TEXT as TEXT,
} from '../constants/ext-text';
import { useRecordLinks } from '../hooks/useLinks';

import { ErrorLine, Hint, linkClass } from './ext-ui';

const contactPath = (id: string) => `/contacts/${id}`;

/** Links of a record to other records or contacts (24.02). */
export function LinksPanel({
  recordId,
  typeKey,
  canEdit,
}: {
  recordId: string;
  typeKey: string;
  canEdit: boolean;
}) {
  const links = useRecordLinks(recordId, typeKey);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const relationTypeId = String(data.get('relationTypeId') ?? '');
    const other = String(data.get('otherId') ?? '').trim();
    const relation = links.relations.find(item => item.id === relationTypeId);
    if (!relation || !other) return;
    const isFrom = relation.fromSide === typeKey;
    links.create.run(
      {
        relationTypeId,
        fromId: isFrom ? recordId : other,
        toId: isFrom ? other : recordId,
      },
      () => form.reset()
    );
  };

  return (
    <Panel title={TEXT.LINKS}>
      <div className="flex flex-col gap-3">
        {links.isLoading ? <LoadingRows /> : null}
        {!links.isLoading && links.links.length === 0 ? (
          <EmptyState text={TEXT.NO_LINKS} />
        ) : null}
        <ul className="divide-y divide-line text-sm">
          {links.links.map(link => (
            <li
              key={link.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2"
            >
              <span>
                <span className="text-muted">{link.label}: </span>
                <Link
                  href={
                    link.otherSide === CONTACT_SIDE
                      ? contactPath(link.otherId)
                      : EXT_PATHS.record(link.otherSide, link.otherId)
                  }
                  className={`${linkClass} font-bold`}
                >
                  {link.otherTitle}
                </Link>
              </span>
              {canEdit ? (
                <Button
                  variant="ghost"
                  isBusy={links.remove.isBusy}
                  onClick={() => links.remove.run(link.id)}
                >
                  {TEXT.REMOVE}
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
        <ErrorLine text={links.remove.error} />
        {canEdit && links.relations.length > 0 ? (
          <form onSubmit={submit} className="flex flex-col gap-2">
            <SelectField
              name="relationTypeId"
              label={TEXT.RELATION}
              required
              options={links.relations.map(relation => ({
                value: relation.id,
                label:
                  relation.fromSide === typeKey
                    ? relation.label
                    : relation.inverseLabel,
              }))}
            />
            <TextField
              name="otherId"
              label={TEXT.TARGET_ID}
              dir="ltr"
              required
            />
            <Hint>{TEXT.TARGET_HINT}</Hint>
            <ErrorLine text={links.create.error} />
            <div className="flex justify-end">
              <Button type="submit" isBusy={links.create.isBusy}>
                {TEXT.ADD_LINK}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </Panel>
  );
}
