import type { Task } from '../hooks/types';
import { Button } from '@/shared/components/base/Button';
import { Panel } from '@/shared/components/base/Panel';
import { EmptyState } from '@/shared/components/base/StateViews';
import { formatDateTime } from '@/shared/utils/format';

import { DASHBOARD_TEXT } from '../constants/dashboard-text';

interface TodayTasksProps {
  tasks: Task[];
  completingId?: string;
  onComplete: (id: string) => void;
}

export function TodayTasks({
  tasks,
  completingId,
  onComplete,
}: TodayTasksProps) {
  return (
    <Panel title={DASHBOARD_TEXT.TODAY_LIST}>
      {tasks.length === 0 ? (
        <EmptyState text={DASHBOARD_TEXT.NO_TASKS_TODAY} />
      ) : (
        <ul className="divide-y divide-line">
          {tasks.map(task => (
            <li
              key={task.id}
              className="flex flex-wrap items-center justify-between gap-2 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{task.title}</p>
                <p className="text-xs text-muted">
                  {formatDateTime(task.dueAt)}
                  {task.contactName ? ` · ${task.contactName}` : ''}
                </p>
              </div>
              <Button
                variant="secondary"
                isBusy={completingId === task.id}
                onClick={() => onComplete(task.id)}
              >
                {DASHBOARD_TEXT.DONE}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
