'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  useLoginMutation,
  useResumeSessionMutation,
  type Profile,
} from '@/api';

import { DEFAULT_AFTER_LOGIN, VENDOR_HOME } from '../constants/auth-text';

/** Only same-panel paths are followed after login, never a full URL. */
const safeNextPath = (value: string | null): string =>
  value && value.startsWith('/') && !value.startsWith('//')
    ? value
    : DEFAULT_AFTER_LOGIN;

export function useLoginFlow() {
  const router = useRouter();
  const nextPath = safeNextPath(useSearchParams().get('next'));
  const login = useLoginMutation();
  const resume = useResumeSessionMutation();
  const [hasTriedResume, setHasTriedResume] = useState(false);
  const { mutate: tryResume } = resume;
  /** Platform staff have no tenant panel: they land in the vendor panel. */
  const goOn = (profile: Profile) =>
    router.replace(profile.isPlatformStaff ? VENDOR_HOME : nextPath);

  useEffect(() => {
    tryResume(undefined, {
      onSuccess: profile =>
        router.replace(profile.isPlatformStaff ? VENDOR_HOME : nextPath),
      onSettled: () => setHasTriedResume(true),
    });
  }, [tryResume, router, nextPath]);

  const submit = (input: {
    tenantSlug: string;
    phone: string;
    password: string;
  }) =>
    login.mutate(
      { ...input, tenantSlug: input.tenantSlug.trim() || undefined },
      { onSuccess: goOn }
    );

  return {
    isResuming: !hasTriedResume,
    isSubmitting: login.isPending,
    error: login.error?.message,
    submit,
  };
}
