import Link from 'next/link';
import type { ReactNode } from 'react';

import type { Contact } from '../hooks/types';
import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { COMMON_TEXT } from '@/shared/constants/common-text';
import { formatDate } from '@/shared/utils/format';

import {
  CONTACTS_TEXT,
  MESSENGER_LABELS,
  ROLE_LABELS,
  STAGE_LABELS,
  STAGE_TONES,
} from '../constants/contacts-text';

export function ContactDetailsPanel({ contact }: { contact: Contact }) {
  const optional = (label: string, value: string | null) =>
    value ? [[label, value] as [string, ReactNode]] : [];
  const details: [string, ReactNode][] = [
    [
      CONTACTS_TEXT.PHONES,
      contact.phones.length
        ? contact.phones
            .map((phone, index) =>
              index === 0 ? `${phone} (${CONTACTS_TEXT.PRIMARY})` : phone
            )
            .join(COMMON_TEXT.LIST_SEPARATOR)
        : CONTACTS_TEXT.NONE,
    ],
    ...(contact.organizationId
      ? [
          [
            CONTACTS_TEXT.ORGANIZATION_OF,
            <Link
              key="org"
              href={`/contacts/${contact.organizationId}`}
              className="inline-flex min-h-6 items-center text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {contact.organizationName ?? CONTACTS_TEXT.ORGANIZATION}
            </Link>,
          ] as [string, ReactNode],
        ]
      : []),
    ...optional(CONTACTS_TEXT.JOB_TITLE, contact.jobTitle),
    ...optional(CONTACTS_TEXT.NATIONAL_ID, contact.nationalId),
    ...optional(
      CONTACTS_TEXT.BIRTH_DATE,
      contact.birthDate ? formatDate(contact.birthDate) : null
    ),
    ...optional(CONTACTS_TEXT.ADDRESS, contact.address),
    [
      CONTACTS_TEXT.EMAILS,
      contact.emails.join(COMMON_TEXT.LIST_SEPARATOR) || CONTACTS_TEXT.NONE,
    ],
    [CONTACTS_TEXT.CITY, contact.city ?? CONTACTS_TEXT.NONE],
    [CONTACTS_TEXT.SOURCE, contact.source ?? CONTACTS_TEXT.NONE],
    [CONTACTS_TEXT.OWNER, contact.ownerName ?? CONTACTS_TEXT.NONE],
    [
      CONTACTS_TEXT.TAGS,
      contact.tags.join(COMMON_TEXT.LIST_SEPARATOR) || CONTACTS_TEXT.NONE,
    ],
    [
      CONTACTS_TEXT.ROLES,
      contact.roles
        .map(role => ROLE_LABELS[role])
        .join(COMMON_TEXT.LIST_SEPARATOR) || CONTACTS_TEXT.NONE,
    ],
    ...contact.messengers.map((item): [string, string] => [
      MESSENGER_LABELS[item.app],
      item.handle,
    ]),
  ];

  return (
    <Panel title={CONTACTS_TEXT.DETAILS}>
      <div className="mb-3 flex flex-wrap gap-2">
        <Chip
          label={STAGE_LABELS[contact.lifecycleStage]}
          tone={STAGE_TONES[contact.lifecycleStage]}
        />
        {contact.hasMarketingConsent ? (
          <Chip label={CONTACTS_TEXT.CONSENT_YES} tone="good" />
        ) : null}
        {contact.isDoNotContact ? (
          <Chip label={CONTACTS_TEXT.DO_NOT_CONTACT_ON} tone="bad" />
        ) : null}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {details.map(([label, value]) => (
          <div key={String(label)} className="contents">
            <dt className="whitespace-nowrap text-muted">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {contact.description ? (
        <p className="mt-3 text-sm">{contact.description}</p>
      ) : null}
    </Panel>
  );
}
