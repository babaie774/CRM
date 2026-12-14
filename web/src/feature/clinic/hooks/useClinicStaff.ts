'use client';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { useClinicMembersQuery, useClinicServicesQuery } from '@/api';
import type { SelectOption } from '@/shared/components/base/Field';
import { useSession } from '@/shared/hooks/auth/useSession';

/** Who I am in the clinic, the doctors to pick from and the active services. */
export function useClinicStaff() {
  const session = useSession();
  const members = useClinicMembersQuery();
  const services = useClinicServicesQuery(true);
  const list = members.data ?? [];
  const me = list.find(row => row.userId === session.profile?.userId) ?? null;
  const doctors: SelectOption[] = list
    .filter(row => row.role === 'doctor')
    .map(row => ({
      value: row.userId,
      label: row.department
        ? `${row.userName ?? ''}${COMMON_TEXT.LIST_SEPARATOR}${row.department}`
        : (row.userName ?? ''),
    }));
  const departments = [
    ...new Set(list.map(row => row.department).filter(Boolean)),
  ] as string[];
  return {
    isReady: !members.isPending && !services.isPending,
    me,
    myUserId: session.profile?.userId ?? '',
    isManager: session.isManager,
    isDoctor: me?.role === 'doctor',
    canSeeClinical: Boolean(me?.canSeeClinical),
    doctors,
    departments,
    services: services.data ?? [],
    serviceOptions: (services.data ?? []).map(row => ({
      value: row.id,
      label: row.name,
    })),
  };
}

export type ClinicStaff = ReturnType<typeof useClinicStaff>;
