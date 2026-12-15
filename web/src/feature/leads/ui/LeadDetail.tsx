'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/shared/components/base/Button';
import { Modal } from '@/shared/components/base/Modal';
import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { LEAD_DETAIL_TEXT, LEADS_TEXT } from '../constants/leads-text';
import { useLeadDetail } from '../hooks/useLeadDetail';

import { LeadAssignForm } from './LeadAssignForm';
import { LeadEditForm } from './LeadEditForm';
import { LeadHistory } from './LeadHistory';
import { LeadInfoPanel, LeadNeedsPanel } from './LeadPanels';
import { LeadStatusForm } from './LeadStatusForm';

type Dialog = 'edit' | 'status' | 'assign' | null;

export function LeadDetail({ id }: { id: string }) {
  const detail = useLeadDetail(id);
  const [dialog, setDialog] = useState<Dialog>(null);
  const lead = detail.lead;
  const close = () => setDialog(null);

  if (detail.isLoading) return <LoadingRows />;
  if (detail.hasError || !lead)
    return <ErrorNote text={LEAD_DETAIL_TEXT.LOAD_ERROR} />;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/leads"
        className="inline-flex min-h-6 w-fit items-center text-sm text-muted hover:underline"
      >
        {LEAD_DETAIL_TEXT.BACK}
      </Link>
      <PageHeader
        title={lead.contactName ?? LEADS_TEXT.TITLE}
        actions={
          <>
            {detail.canTake ? (
              <Button isBusy={detail.isAssigning} onClick={detail.take}>
                {LEAD_DETAIL_TEXT.TAKE}
              </Button>
            ) : null}
            {detail.isManager ? (
              <Button variant="secondary" onClick={() => setDialog('assign')}>
                {LEAD_DETAIL_TEXT.ASSIGN}
              </Button>
            ) : null}
            <Button variant="secondary" onClick={() => setDialog('status')}>
              {LEAD_DETAIL_TEXT.CHANGE_STATUS}
            </Button>
            <Button onClick={() => setDialog('edit')}>
              {LEAD_DETAIL_TEXT.EDIT}
            </Button>
          </>
        }
      />
      {detail.assignError && dialog === null ? (
        <ErrorNote text={detail.assignError} />
      ) : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <LeadInfoPanel lead={lead} campaignName={detail.campaignName} />
        <LeadNeedsPanel lead={lead} />
      </div>
      <LeadHistory entries={detail.history} />
      <Modal
        title={LEAD_DETAIL_TEXT.EDIT}
        isOpen={dialog === 'edit'}
        onClose={close}
      >
        <LeadEditForm
          lead={lead}
          isSaving={detail.isSaving}
          error={detail.saveError}
          onSubmit={values => detail.save(values, close)}
        />
      </Modal>
      <Modal
        title={LEAD_DETAIL_TEXT.CHANGE_STATUS}
        isOpen={dialog === 'status'}
        onClose={close}
      >
        <LeadStatusForm
          current={lead.status}
          reasonOptions={detail.reasonOptions}
          isSaving={detail.isChangingStatus}
          error={detail.statusError}
          onSubmit={input => detail.changeStatus(input, close)}
        />
      </Modal>
      <Modal
        title={LEAD_DETAIL_TEXT.ASSIGN}
        isOpen={dialog === 'assign'}
        onClose={close}
      >
        <LeadAssignForm
          currentUserId={lead.ownerUserId}
          users={detail.users}
          isSaving={detail.isAssigning}
          error={detail.assignError}
          onSubmit={input => detail.assignTo(input, close)}
        />
      </Modal>
    </div>
  );
}
