'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { ConfirmModal } from '@/shared/components/base/ConfirmModal';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Panel } from '@/shared/components/base/Panel';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import {
  formatDateTime,
  formatNumber,
  formatTomans,
} from '@/shared/utils/format';

import {
  CONTACTS_TEXT,
  MESSENGER_LABELS,
  ROLE_LABELS,
  STAGE_LABELS,
  STAGE_TONES,
} from '../constants/contacts-text';
import { useContactDial } from '../hooks/useContactDial';
import { useContactProfile } from '../hooks/useContactProfile';

import { ActivityTimeline } from './ActivityTimeline';
import { ContactForm } from './ContactForm';
import { SendSmsForm } from './SendSmsForm';
import { COMMON_TEXT } from '@/shared/constants/common-text';

interface ContactProfileProps {
  id: string;
  /** Record panels composed by the route (custom fields, files). */
  aside?: ReactNode;
}

export function ContactProfile({ id, aside }: ContactProfileProps) {
  const profile = useContactProfile(id);
  const dial = useContactDial(id);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTexting, setIsTexting] = useState(false);
  const contact = profile.contact;

  if (profile.isLoading) return <LoadingRows />;
  if (profile.hasError || !contact)
    return <ErrorNote text={CONTACTS_TEXT.NOT_FOUND} />;

  const details: [string, string][] = [
    [
      CONTACTS_TEXT.PHONES,
      contact.phones.join(COMMON_TEXT.LIST_SEPARATOR) || CONTACTS_TEXT.NONE,
    ],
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
    <div className="flex flex-col gap-4">
      <PageHeader
        title={contact.name}
        actions={
          <>
            {contact.phones.length ? (
              <Button isBusy={dial.isBusy} onClick={dial.run}>
                {CONTACTS_TEXT.CALL}
              </Button>
            ) : null}
            {contact.phones.length ? (
              <Button variant="secondary" onClick={() => setIsTexting(true)}>
                {CONTACTS_TEXT.SMS}
              </Button>
            ) : null}
            <Button variant="secondary" onClick={() => setIsEditing(true)}>
              {CONTACTS_TEXT.EDIT}
            </Button>
            <Button variant="danger" onClick={() => setIsDeleting(true)}>
              {CONTACTS_TEXT.DELETE}
            </Button>
          </>
        }
      />
      {dial.message ? (
        <p
          role={dial.isError ? 'alert' : 'status'}
          className={`text-sm ${dial.isError ? 'text-danger' : 'text-good'}`}
        >
          {dial.message}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Panel title={CONTACTS_TEXT.DETAILS}>
            <div className="mb-3">
              <Chip
                label={STAGE_LABELS[contact.lifecycleStage]}
                tone={STAGE_TONES[contact.lifecycleStage]}
              />
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="whitespace-nowrap text-muted">{label}</dt>
                  <dd className="min-w-0 break-words">{value}</dd>
                </div>
              ))}
            </dl>
            {contact.description ? (
              <p className="mt-3 text-sm">{contact.description}</p>
            ) : null}
          </Panel>
          <Panel title={CONTACTS_TEXT.OPEN_TASKS}>
            {profile.tasks.length === 0 ? (
              <EmptyState text={CONTACTS_TEXT.NO_TASKS} />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {profile.tasks.map(task => (
                  <li key={task.id} className="py-2">
                    <p className="font-bold">{task.title}</p>
                    <p
                      className={`text-xs ${task.isOverdue ? 'text-danger' : 'text-muted'}`}
                    >
                      {formatDateTime(task.dueAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title={CONTACTS_TEXT.INVOICES}>
            {profile.invoices.length === 0 ? (
              <EmptyState text={CONTACTS_TEXT.NO_INVOICES} />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {profile.invoices.map(invoice => (
                  <li
                    key={invoice.id}
                    className="flex justify-between gap-2 py-2"
                  >
                    <Link
                      href={`/invoices/${invoice.id}`}
                      className="inline-flex min-h-6 items-center font-bold hover:underline"
                    >
                      {invoice.kind === 'quote'
                        ? COMMON_TEXT.QUOTE
                        : COMMON_TEXT.INVOICE}{' '}
                      {formatNumber(invoice.number)}
                    </Link>
                    <span className="whitespace-nowrap">
                      {formatTomans(invoice.total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-2">
          <ActivityTimeline
            activities={profile.activities}
            users={profile.users}
            isLogging={profile.isLogging}
            error={profile.logError}
            onLog={profile.logActivity}
          />
          {aside}
        </div>
      </div>
      <Modal
        title={CONTACTS_TEXT.EDIT}
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
      >
        <ContactForm contact={contact} onSaved={() => setIsEditing(false)} />
      </Modal>
      <ConfirmModal
        title={CONTACTS_TEXT.DELETE_TITLE}
        message={CONTACTS_TEXT.DELETE_MESSAGE(contact.name)}
        confirmLabel={CONTACTS_TEXT.DELETE}
        isOpen={isDeleting}
        isBusy={profile.isDeleting}
        error={profile.deleteError}
        onConfirm={profile.deleteContact}
        onClose={() => setIsDeleting(false)}
      />
      <Modal
        title={CONTACTS_TEXT.SMS}
        isOpen={isTexting}
        onClose={() => setIsTexting(false)}
      >
        {isTexting ? <SendSmsForm target={{ contactId: contact.id }} /> : null}
      </Modal>
    </div>
  );
}
