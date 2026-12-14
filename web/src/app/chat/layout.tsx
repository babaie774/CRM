import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'گفت‌وگوی آنلاین',
  robots: { index: false, follow: false },
};

export default function WebChatLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col p-3">
      <div className="flex flex-1 flex-col rounded-lg border border-line bg-surface p-3">
        {children}
      </div>
    </main>
  );
}
