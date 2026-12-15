import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { COMMON_TEXT } from '@/shared/constants/common-text';
import { localizedTitle } from '@/shared/i18n/locale-server';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: await localizedTitle(COMMON_TEXT.TITLE_CHAT),
    robots: { index: false, follow: false },
  };
}

export default function WebChatLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col p-3">
      <div className="flex flex-1 flex-col rounded-lg border border-line bg-surface p-3">
        {children}
      </div>
    </main>
  );
}
