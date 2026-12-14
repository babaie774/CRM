'use client';

import { PageHeader } from '@/shared/components/base/PageHeader';
import { ErrorNote, LoadingRows } from '@/shared/components/base/StateViews';

import { LICENSE_TEXT as TEXT } from '../constants/installation-text';
import { useLicensePage } from '../hooks/useLicensePage';

import { ActivationList } from './ActivationList';
import { LicenseSummary } from './LicenseSummary';
import { SignedFileForm } from './SignedFileForm';

/** License, server lock and module activation files (23.12–23.14). */
export function LicensePage() {
  const page = useLicensePage();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TEXT.TITLE} />
      {page.isLoading ? <LoadingRows /> : null}
      {page.hasError ? <ErrorNote text={TEXT.LOAD_ERROR} /> : null}
      {page.isCloud ? (
        <p className="text-sm text-muted">{TEXT.CLOUD_ONLY}</p>
      ) : null}
      {page.status ? (
        <>
          <p className="text-sm text-muted">{TEXT.HINT}</p>
          <LicenseSummary status={page.status} />
          <div className="grid gap-4 lg:grid-cols-2">
            <SignedFileForm
              title={TEXT.UPLOAD_LICENSE}
              label={TEXT.LICENSE_FILE}
              hint={TEXT.LICENSE_FILE_HINT}
              button={TEXT.SAVE_LICENSE}
              action={page.upload}
            />
            {page.status.license ? (
              <SignedFileForm
                title={TEXT.ACTIVATE}
                label={TEXT.ACTIVATION_FILE}
                hint={TEXT.ACTIVATION_HINT}
                button={TEXT.ACTIVATE_BUTTON}
                action={page.activate}
              />
            ) : null}
          </div>
          {page.status.license ? (
            <ActivationList items={page.status.activations} />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
