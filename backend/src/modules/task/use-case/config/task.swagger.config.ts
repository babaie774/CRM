import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE =
  'Tenant users. An AGENT sees only tasks assigned to it; OWNER and MANAGER see all.';

export const listTasksEndpoint = () =>
  describeEndpoint(
    'Task inbox',
    `${SCOPE} Views: today (07.05), overdue (07.06), upcoming, open, done, all. Filters: assignee, contact, related record, priority, text.`,
    [okResponse('A page of tasks.')]
  );

export const calendarTasksEndpoint = () =>
  describeEndpoint(
    'Task calendar',
    `${SCOPE} Tasks due in [from, to), at most 500 (07.04).`,
    [okResponse('Tasks by due time.')]
  );

export const summaryTasksEndpoint = () =>
  describeEndpoint(
    'Task summary',
    `${SCOPE} Counts for today, overdue, open, done this week, and the on-time rate of the last 30 days (07.13).`,
    [okResponse('The counts.')]
  );

export const getTaskEndpoint = () =>
  describeEndpoint('Get a task', SCOPE, [
    okResponse('The task.'),
    notFoundResponse(),
  ]);

export const createTaskEndpoint = () =>
  describeEndpoint(
    'Create a task',
    `${SCOPE} The assignee is notified when it is someone else (07.07). remindAt must be before dueAt.`,
    [
      createdResponse('The task.'),
      badRequestResponse('Invalid assignee or reminder time.'),
    ]
  );

export const updateTaskEndpoint = () =>
  describeEndpoint(
    'Update a task',
    `${SCOPE} Changes go to the history; a new assignee is notified.`,
    [okResponse('The task.'), notFoundResponse()]
  );

export const completeTaskEndpoint = () =>
  describeEndpoint(
    'Complete a task',
    `${SCOPE} Stores the result note (07.11). A repeating task gets its next occurrence (07.03).`,
    [okResponse('The task.'), badRequestResponse('Already closed.')]
  );

export const cancelTaskEndpoint = () =>
  describeEndpoint('Cancel a task', SCOPE, [
    okResponse('The task.'),
    badRequestResponse('Already closed.'),
  ]);

export const reopenTaskEndpoint = () =>
  describeEndpoint('Reopen a task', SCOPE, [
    okResponse('The task.'),
    notFoundResponse(),
  ]);

export const deleteTaskEndpoint = () =>
  describeEndpoint('Delete a task', `${SCOPE} Moves it to the recycle bin.`, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);
