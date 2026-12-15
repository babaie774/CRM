'use client';

import Link from 'next/link';

import type { Contact } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Modal } from '@/shared/components/base/Modal';
import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';
import { COMMON_TEXT } from '@/shared/constants/common-text';

import { CONTACTS_TEXT as TEXT } from '../constants/contacts-text';
import { useContactDuplicates } from '../hooks/useContactLinks';

const linkClass =
  'inline-flex min-h-6 items-center text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

const list = (values: string[]) =>
  values.join(COMMON_TEXT.LIST_SEPARATOR) || TEXT.NONE;

const ROWS: [string, (contact: Contact) => string][] = [
  [TEXT.NAME, contact => contact.name],
  [TEXT.PHONES, contact => list(contact.phones)],
  [TEXT.EMAILS, contact => list(contact.emails)],
  [TEXT.ORGANIZATION_OF, contact => contact.organizationName ?? TEXT.NONE],
  [TEXT.JOB_TITLE, contact => contact.jobTitle ?? TEXT.NONE],
  [TEXT.CITY, contact => contact.city ?? TEXT.NONE],
  [TEXT.ADDRESS, contact => contact.address ?? TEXT.NONE],
  [TEXT.NATIONAL_ID, contact => contact.nationalId ?? TEXT.NONE],
  [TEXT.SOURCE, contact => contact.source ?? TEXT.NONE],
  [TEXT.OWNER, contact => contact.ownerName ?? TEXT.NONE],
  [TEXT.TAGS, contact => list(contact.tags)],
];

function MergeTable({ kept, removed }: { kept: Contact; removed: Contact }) {
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="sr-only">{TEXT.MERGE_TITLE}</caption>
        <thead className="border-b border-line text-muted">
          <tr>
            <th scope="col" className="px-2 py-2 text-start">
              {TEXT.FIELD}
            </th>
            <th scope="col" className="px-2 py-2 text-start">
              {TEXT.KEEP}
            </th>
            <th scope="col" className="px-2 py-2 text-start">
              {TEXT.REMOVED}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ROWS.map(([label, read]) => {
            const left = read(kept);
            const right = read(removed);
            const isConflict =
              left !== TEXT.NONE && right !== TEXT.NONE && left !== right;
            return (
              <tr key={label} className={isConflict ? 'bg-warn-soft' : ''}>
                <th scope="row" className="px-2 py-2 text-start font-normal">
                  {isConflict ? `${label} (${TEXT.CONFLICT})` : label}
                </th>
                <td className="px-2 py-2 break-words">{left}</td>
                <td className="px-2 py-2 break-words text-muted">{right}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Contacts with the same phone or email, with a reviewed merge (01.08, 01.09). */
export function ContactDuplicatesPanel({ contact }: { contact: Contact }) {
  const state = useContactDuplicates(contact);
  return (
    <Panel title={TEXT.DUPLICATES}>
      {state.isLoading ? <LoadingRows /> : null}
      {!state.isLoading && state.items.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.NO_DUPLICATES}</p>
      ) : null}
      <ul className="flex flex-col gap-2 text-sm">
        {state.items.map(item => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <Link href={`/contacts/${item.id}`} className={linkClass}>
              {item.phones[0] ? `${item.name} · ${item.phones[0]}` : item.name}
            </Link>
            <Button variant="secondary" onClick={() => state.open(item)}>
              {TEXT.MERGE}
            </Button>
          </li>
        ))}
      </ul>
      <Modal
        title={TEXT.MERGE_TITLE}
        isOpen={state.other !== null}
        onClose={state.close}
      >
        {state.removed ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">{TEXT.MERGE_HINT}</p>
            <MergeTable kept={state.kept} removed={state.removed} />
            {state.merge.error ? (
              <p role="alert" className="text-sm text-danger">
                {state.merge.error}
              </p>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" onClick={state.swap}>
                {TEXT.SWAP}
              </Button>
              <Button isBusy={state.merge.isBusy} onClick={state.merge.run}>
                {TEXT.MERGE_CONFIRM}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </Panel>
  );
}
