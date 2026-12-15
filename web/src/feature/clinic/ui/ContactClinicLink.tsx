'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { useSession } from '@/shared/hooks/auth/useSession';

import { CLINIC_PATHS, CLINIC_TEXT as TEXT } from '../constants/clinic-text';

import { linkClass } from './clinic-ui';

/** On the contact page: a way into the patient file for clinic tenants. */
export function ContactClinicLink({ contactId }: { contactId: string }) {
  const session = useSession();
  if (!session.hasPackage('clinic')) return null;
  return (
    <Panel title={TEXT.CLINIC_LINK}>
      <Link
        href={CLINIC_PATHS.patientOf(contactId)}
        className={`${linkClass} text-sm`}
      >
        {TEXT.OPEN}
      </Link>
    </Panel>
  );
}
