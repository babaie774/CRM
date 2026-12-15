'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Chip } from '@/shared/components/base/Chip';
import { SelectField, TextField } from '@/shared/components/base/Field';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { formatDate, formatNumber } from '@/shared/utils/format';

import {
  CONTACTS_TEXT,
  ROLE_LABELS,
  STAGE_LABELS,
  STAGE_TONES,
} from '../constants/contacts-text';
import { useContactList } from '../hooks/useContactList';
import { CONTACT_ROLES } from '../utils/contact-form';

import { ContactForm } from './ContactForm';
import { SendSmsForm } from './SendSmsForm';
import { COMMON_TEXT } from '@/shared/constants/common-text';

const STAGE_OPTIONS = Object.entries(STAGE_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export function ContactList({ savedFilters }: { savedFilters?: ReactNode }) {
  const list = useContactList();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [isTexting, setIsTexting] = useState(false);
  const selectedCount = formatNumber(list.selected.length);
  const items = list.result?.items ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={CONTACTS_TEXT.TITLE}
        actions={
          <Button onClick={() => setIsCreating(true)}>
            {CONTACTS_TEXT.NEW}
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <TextField
            key={list.searchKey}
            label={CONTACTS_TEXT.SEARCH}
            type="search"
            defaultValue={list.search}
            onChange={event => list.setSearch(event.target.value)}
          />
        </div>
        <SelectField
          label={CONTACTS_TEXT.STAGE}
          options={STAGE_OPTIONS}
          placeholder={CONTACTS_TEXT.ALL_STAGES}
          value={list.stage}
          onChange={event => list.setStage(event.target.value)}
        />
        <SelectField
          label={CONTACTS_TEXT.ROLE}
          options={CONTACT_ROLES.map(value => ({
            value,
            label: ROLE_LABELS[value],
          }))}
          placeholder={CONTACTS_TEXT.ALL_ROLES}
          value={list.role}
          onChange={event => list.setRole(event.target.value)}
        />
        {savedFilters ? (
          <div className="sm:col-span-4">{savedFilters}</div>
        ) : null}
      </div>
      {list.selected.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-info-soft bg-info-soft p-3">
          <Button onClick={() => setIsTexting(true)}>
            {CONTACTS_TEXT.BULK_SMS(selectedCount)}
          </Button>
          <Button variant="ghost" onClick={list.clearSelection}>
            {CONTACTS_TEXT.CLEAR_SELECTION}
          </Button>
        </div>
      ) : null}
      <section
        aria-label={CONTACTS_TEXT.TITLE}
        className="overflow-x-auto rounded-lg border border-line bg-surface"
      >
        {list.isLoading ? <LoadingRows /> : null}
        {list.hasError ? <ErrorNote text={CONTACTS_TEXT.LOAD_ERROR} /> : null}
        {list.result && items.length === 0 ? (
          <EmptyState text={CONTACTS_TEXT.EMPTY} />
        ) : null}
        {items.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-page text-start text-muted">
              <tr>
                <th scope="col" className="w-10 px-4 py-2">
                  <input
                    type="checkbox"
                    aria-label={CONTACTS_TEXT.SELECT_ALL}
                    checked={list.isAllSelected}
                    onChange={list.toggleAll}
                    className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
                  />
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 text-start whitespace-nowrap"
                >
                  {CONTACTS_TEXT.NAME}
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 text-start whitespace-nowrap"
                >
                  {CONTACTS_TEXT.PHONE}
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 text-start whitespace-nowrap"
                >
                  {CONTACTS_TEXT.STAGE}
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 text-start whitespace-nowrap"
                >
                  {CONTACTS_TEXT.OWNER}
                </th>
                <th
                  scope="col"
                  className="px-4 py-2 text-start whitespace-nowrap"
                >
                  {CONTACTS_TEXT.LAST_ACTIVITY}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map(contact => (
                <tr key={contact.id} className="hover:bg-page">
                  <td className="px-4 py-2">
                    <input
                      type="checkbox"
                      aria-label={CONTACTS_TEXT.SELECT_ONE(contact.name)}
                      checked={list.selected.includes(contact.id)}
                      onChange={() => list.toggle(contact.id)}
                      className="size-6 focus-visible:outline-2 focus-visible:outline-accent"
                    />
                  </td>
                  <td className="px-4 py-2 font-bold whitespace-nowrap">
                    <Link
                      href={`/contacts/${contact.id}`}
                      className="inline-flex min-h-6 min-w-6 items-center hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {contact.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap" dir="ltr">
                    {contact.phones[0] ?? CONTACTS_TEXT.NONE}
                  </td>
                  <td className="px-4 py-2">
                    <Chip
                      label={STAGE_LABELS[contact.lifecycleStage]}
                      tone={STAGE_TONES[contact.lifecycleStage]}
                    />
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    {contact.ownerName ?? CONTACTS_TEXT.NONE}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap text-muted">
                    {formatDate(contact.lastActivityAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>
      {list.result ? (
        <>
          <p className="text-xs text-muted">
            {COMMON_TEXT.CONTACT_COUNT(formatNumber(list.result.total))}
          </p>
          <Pagination
            page={list.page}
            limit={list.result.limit}
            total={list.result.total}
            onChange={list.setPage}
          />
        </>
      ) : null}
      <Modal
        title={CONTACTS_TEXT.BULK_SMS(selectedCount)}
        isOpen={isTexting}
        onClose={() => setIsTexting(false)}
      >
        <SendSmsForm target={{ contactIds: list.selected }} />
      </Modal>
      <Modal
        title={CONTACTS_TEXT.NEW}
        isOpen={isCreating}
        onClose={() => setIsCreating(false)}
      >
        <ContactForm
          onSaved={contact => router.push(`/contacts/${contact.id}`)}
        />
      </Modal>
    </div>
  );
}
