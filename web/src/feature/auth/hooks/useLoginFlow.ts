'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  ApiError,
  TWO_FACTOR_REQUIRED,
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

  /** The password was right; the authenticator code is asked next (12.09). */
  const [needsCode, setNeedsCode] = useState(false);
  const isCodeAsked =
    login.error instanceof ApiError &&
    login.error.errorCode === TWO_FACTOR_REQUIRED;

  const submit = (input: {
    tenantSlug: string;
    phone: string;
    password: string;
    otp: string;
  }) =>
    login.mutate(
      {
        tenantSlug: input.tenantSlug.trim() || undefined,
        phone: input.phone,
        password: input.password,
        otp: needsCode && input.otp.trim() ? input.otp.trim() : undefined,
      },
      {
        onSuccess: goOn,
        onError: error => {
          if (
            error instanceof ApiError &&
            error.errorCode === TWO_FACTOR_REQUIRED
          )
            setNeedsCode(true);
        },
      }
    );

  return {
    isResuming: !hasTriedResume,
    isSubmitting: login.isPending,
    needsCode,
    /** "Code needed" is the next step, not an error. */
    error: isCodeAsked ? undefined : login.error?.message,
    submit,
  };
}
