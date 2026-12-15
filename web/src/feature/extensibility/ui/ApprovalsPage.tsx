'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import { Button } from '@/shared/components/base/Button';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '@/shared/components/base/Field';
import { FormFooter } from '@/shared/components/base/FormFooter';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { Pagination } from '@/shared/components/base/Pagination';
import {
  EmptyState,
  ErrorNote,
  LoadingRows,
} from '@/shared/components/base/StateViews';
import { tomansToRials } from '@/shared/utils/format';

import {
  APPROVAL_STATUS_LABELS,
  EXT_PATHS,
  EXT_TEXT as TEXT,
  SCOPE_LABELS,
} from '../constants/ext-text';
import { useApprovalsPage } from '../hooks/useApprovals';

import { ApprovalCard } from './ApprovalCard';
import { Hint, linkClass } from './ext-ui';

const STATUS_OPTIONS = Object.entries(APPROVAL_STATUS_LABELS).map(
  ([value, label]) => ({ value, label })
);

/** Approval requests: mine to decide, mine sent, or all (24.07). */
export function ApprovalsPage() {
  const page = useApprovalsPage();
  const [isCreating, setCreating] = useState(false);
  const items = page.result?.items ?? [];

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = String(form.get('amount') ?? '').trim();
    const note = String(form.get('note') ?? '').trim();
    page.create.run(
      {
        flowKey: String(form.get('flowKey') ?? ''),
        title: String(form.get('title') ?? '').trim(),
        amount: amount ? tomansToRials(Number(amount)) : undefined,
        note: note || undefined,
      },
      () => {
        setCreating(false);
        page.setScope('mine');
      }
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={TEXT.APPROVALS_TITLE}
        actions={
          page.flows.length > 0 ? (
            <Button onClick={() => setCreating(true)}>
              {TEXT.NEW_APPROVAL}
            </Button>
          ) : null
        }
      />
      <Hint>{TEXT.APPROVALS_HINT}</Hint>
      <Link href={EXT_PATHS.flows} className={linkClass}>
        {TEXT.FLOWS_TITLE}
      </Link>
      <div role="tablist" className="flex flex-wrap gap-2 border-b border-line">
        {Object.entries(SCOPE_LABELS).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={page.scope === value}
            onClick={() => page.setScope(value)}
            className={`min-h-9 border-b-2 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-accent ${
              page.scope === value
                ? 'border-accent text-ink'
                : 'border-transparent text-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="max-w-xs">
        <SelectField
          label={TEXT.STATE}
          placeholder={TEXT.ALL}
          options={STATUS_OPTIONS}
          value={page.status}
          onChange={event => page.setStatus(event.target.value)}
        />
      </div>
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.result && items.length === 0 ? (
        <EmptyState text={TEXT.NO_APPROVALS} />
      ) : null}
      <div className="flex flex-col gap-3">
        {items.map(item => (
          <ApprovalCard
            key={item.id}
            item={item}
            myId={page.myId}
            decide={page.decide}
            cancel={page.cancel}
          />
        ))}
      </div>
      {page.result ? (
        <Pagination
          page={page.page}
          limit={page.result.limit}
          total={page.result.total}
          onChange={page.setPage}
        />
      ) : null}
      <Modal
        title={TEXT.NEW_APPROVAL}
        isOpen={isCreating}
        onClose={() => setCreating(false)}
      >
        <form onSubmit={submit} className="flex flex-col gap-3">
          <SelectField
            name="flowKey"
            label={TEXT.FLOW}
            required
            options={page.flows.map(flow => ({
              value: flow.key,
              label: flow.name,
            }))}
          />
          <TextField name="title" label={TEXT.TITLE} required />
          <TextField
            name="amount"
            label={TEXT.AMOUNT_TOMANS}
            type="number"
            min={0}
            dir="ltr"
          />
          <TextAreaField name="note" label={TEXT.NOTE} />
          <FormFooter
            label={TEXT.SEND_REQUEST}
            isSaving={page.create.isBusy}
            error={page.create.error}
          />
        </form>
      </Modal>
    </div>
  );
}
