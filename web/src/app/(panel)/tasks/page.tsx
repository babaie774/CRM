import { Suspense } from 'react';

import { TaskBoard } from '@/feature/tasks/ui/TaskBoard';

export default function TasksPage() {
  return (
    <Suspense>
      <TaskBoard />
    </Suspense>
  );
}
