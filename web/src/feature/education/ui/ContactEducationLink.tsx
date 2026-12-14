'use client';

import Link from 'next/link';

import { Panel } from '@/shared/components/base/Panel';
import { useSession } from '@/shared/hooks/auth/useSession';

import { EDU_PATHS, EDU_TEXT as TEXT } from '../constants/education-text';

import { linkClass } from './education-ui';

/** On the contact page: a way into the student record for education tenants. */
export function ContactEducationLink({ contactId }: { contactId: string }) {
  const session = useSession();
  if (!session.hasPackage('education')) return null;
  return (
    <Panel title={TEXT.RECORD_TITLE}>
      <Link
        href={EDU_PATHS.studentOf(contactId)}
        className={`${linkClass} text-sm`}
      >
        {TEXT.OPEN}
      </Link>
    </Panel>
  );
}
