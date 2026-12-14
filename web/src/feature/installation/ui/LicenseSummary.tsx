import { Chip } from '@/shared/components/base/Chip';
import { Panel } from '@/shared/components/base/Panel';
import { PACKAGE_LABELS } from '@/shared/constants/subscription-labels';
import { formatDate, formatNumber } from '@/shared/utils/format';

import { LICENSE_TEXT as TEXT } from '../constants/installation-text';
import type { LicenseStatus } from '../hooks/types';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm font-bold break-all">{value}</dd>
    </div>
  );
}

export function LicenseSummary({ status }: { status: LicenseStatus }) {
  const license = status.license;
  return (
    <Panel title={TEXT.STATUS}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip
            tone={status.isValid ? 'good' : 'bad'}
            label={status.isValid ? TEXT.VALID : TEXT.INVALID}
          />
          {status.problem ? (
            <p role="alert" className="text-sm text-danger">
              {status.problem}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted">{TEXT.FINGERPRINT}</p>
          <code
            dir="ltr"
            className="w-fit rounded-md border border-line bg-page px-2 py-1 text-sm"
          >
            {status.serverFingerprint ?? TEXT.NO_FINGERPRINT}
          </code>
          <p className="text-xs text-muted">{TEXT.FINGERPRINT_HINT}</p>
        </div>
        {license ? (
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Row label={TEXT.CUSTOMER} value={license.customer} />
            <Row label={TEXT.LICENSE_ID} value={license.licenseId} />
            <Row
              label={TEXT.EXPIRES}
              value={
                license.expiresAt ? formatDate(license.expiresAt) : TEXT.NO_END
              }
            />
            <Row
              label={TEXT.MAX_USERS}
              value={formatNumber(license.maxUsers)}
            />
            <Row
              label={TEXT.MAX_STORAGE}
              value={formatNumber(license.maxStorageMb)}
            />
            <Row
              label={TEXT.MAX_SMS}
              value={formatNumber(license.maxSmsPerMonth)}
            />
            <Row
              label={TEXT.BINDING}
              value={
                license.binding === 'usb'
                  ? TEXT.BINDING_USB
                  : TEXT.BINDING_MACHINE
              }
            />
          </dl>
        ) : null}
        <div className="flex flex-col gap-1">
          <p className="text-xs text-muted">{TEXT.MODULES}</p>
          <ul className="flex flex-wrap gap-2">
            {status.modules.map(module => (
              <li key={module}>
                <Chip tone="info" label={PACKAGE_LABELS[module]} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}
