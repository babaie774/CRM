import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { localizedTitle } from '@/shared/i18n/locale-server';

export async function generateMetadata(): Promise<Metadata> {
  return { title: await localizedTitle(COMMON_TEXT.TITLE_DEVELOPERS) };
}

export default function DevelopersLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-5xl min-w-0 p-4">{children}</main>
  );
}
