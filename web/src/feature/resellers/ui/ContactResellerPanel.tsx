'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';

import {
  RESELLER_PATHS,
  RESELLER_TEXT as TEXT,
} from '../constants/resellers-text';
import { useContactReseller } from '../hooks/useResellers';

const linkClass =
  'inline-flex min-h-6 items-center text-accent-strong underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent';

/** Which reseller serves this customer, or that they are a reseller. */
export function ContactResellerPanel({ contactId }: { contactId: string }) {
  const panel = useContactReseller(contactId);
  if (!panel.isOn || !panel.link) return null;
  const { asReseller, servedBy } = panel.link;

  return (
    <Panel title={TEXT.PANEL}>
      <div className="flex flex-col gap-2 text-sm">
        {asReseller ? (
          <p>
            {TEXT.IS_RESELLER}
            {panel.isManager ? (
              <>
                {' · '}
                <Link
                  href={RESELLER_PATHS.detail(asReseller.id)}
                  className={linkClass}
                >
                  {TEXT.OPEN}
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
        {servedBy ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted">{TEXT.SERVED_BY}:</span>
            {panel.isManager ? (
              <Link
                href={RESELLER_PATHS.detail(servedBy.id)}
                className={linkClass}
              >
                {servedBy.contactName ?? '—'}
              </Link>
            ) : (
              <span>{servedBy.contactName ?? '—'}</span>
            )}
            {servedBy.region ? (
              <span className="text-muted">{servedBy.region}</span>
            ) : null}
            {panel.isManager ? (
              <Button
                variant="ghost"
                isBusy={panel.release.isBusy}
                onClick={() => panel.release.run(contactId)}
              >
                {TEXT.RELEASE}
              </Button>
            ) : null}
          </div>
        ) : null}
        {!asReseller && !servedBy ? (
          <p className="text-muted">{TEXT.NONE}</p>
        ) : null}
        {panel.release.error ? (
          <p role="alert" className="text-danger">
            {panel.release.error}
          </p>
        ) : null}
      </div>
    </Panel>
  );
}
