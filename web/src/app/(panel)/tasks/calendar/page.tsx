import { Suspense } from 'react';

import { TaskCalendar } from '@/feature/tasks/ui/TaskCalendar';

export default function TaskCalendarRoute() {
  return (
    <Suspense>
      <TaskCalendar />
    </Suspense>
  );
}
