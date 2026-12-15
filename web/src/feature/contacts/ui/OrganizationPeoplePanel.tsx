'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { LoadingRows } from '@/shared/components/base/StateViews';

import { CONTACTS_TEXT as TEXT } from '../constants/contacts-text';
import { useOrganizationPeople } from '../hooks/useOrganizationPeople';

/** The people who work at this organization (01.02). */
export function OrganizationPeoplePanel({
  organizationId,
}: {
  organizationId: string;
}) {
  const people = useOrganizationPeople(organizationId);
  return (
    <Panel title={TEXT.PEOPLE}>
      {people.isLoading ? <LoadingRows /> : null}
      {!people.isLoading && people.items.length === 0 ? (
        <p className="text-sm text-muted">{TEXT.EMPTY}</p>
      ) : null}
      <ul className="flex flex-col gap-2 text-sm">
        {people.items.map(person => (
          <li key={person.id}>
            <Link
              href={`/contacts/${person.id}`}
              className="inline-flex min-h-6 items-center text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {person.jobTitle
                ? `${person.name} · ${person.jobTitle}`
                : person.name}
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
