'use client';

import { useRouter } from 'next/navigation';

import { PageHeader } from '@/shared/components/base/PageHeader';

import { TASK_PATHS, TASKS_TEXT } from '../constants/tasks-text';

import { TaskEditor } from './TaskEditor';

export function NewTaskPage() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={TASKS_TEXT.NEW} />
      <TaskEditor
        initial={null}
        onSaved={id => router.push(TASK_PATHS.one(id))}
      />
    </div>
  );
}
