import { RequestContextService } from '@modules/base/request-context/use-case/service';

import {
  NOTIFICATION_BODY_MAX_LENGTH,
  NOTIFICATION_TITLE_MAX_LENGTH,
} from '../../domain/constant';
import {
  NotificationRepositoryPort,
  NotificationStorePort,
} from '../../domain/interface';

import { NotificationService } from './notification.service';

const USER_ID = 'user-1';

function setup() {
  const notifications = {
    createMany: jest.fn(),
    markRead: jest.fn(),
    markAllRead: jest.fn(),
    countUnread: jest.fn().mockResolvedValue(0),
  };
  const preferences = {
    findAll: jest
      .fn()
      .mockResolvedValue([
        { userId: 'b', mutedCategories: ['tickets', 'tasks'] },
      ]),
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn(),
    save: jest.fn(),
  };
  const store = { of: () => preferences };
  const context = { getUserId: () => USER_ID };
  const service = new NotificationService(
    notifications as unknown as NotificationRepositoryPort,
    store as unknown as NotificationStorePort,
    context as unknown as RequestContextService
  );
  return { service, notifications, preferences };
}

describe('NotificationService', () => {
  it('writes one row per distinct user and cuts long text', async () => {
    const t = setup();
    await t.service.notify({
      userIds: ['a', 'a', '', 'b'],
      title: 'x'.repeat(NOTIFICATION_TITLE_MAX_LENGTH + 1),
      body: 'y'.repeat(NOTIFICATION_BODY_MAX_LENGTH + 1),
    });
    const rows = t.notifications.createMany.mock.calls[0][0];
    expect(rows.map((row: { userId: string }) => row.userId)).toEqual([
      'a',
      'b',
    ]);
    expect(rows[0].title).toHaveLength(NOTIFICATION_TITLE_MAX_LENGTH);
    expect(rows[0].body).toHaveLength(NOTIFICATION_BODY_MAX_LENGTH);
    expect(rows[0].link).toBeNull();
  });

  it('skips users who muted the kind, but never an essential kind', async () => {
    const t = setup();
    await t.service.notify({
      userIds: ['a', 'b'],
      title: 'ticket',
      link: '/tickets/1',
    });
    await t.service.notify({
      userIds: ['a', 'b'],
      title: 'task',
      link: '/tasks?id=1',
    });
    const ids = (call: number) =>
      t.notifications.createMany.mock.calls[call][0].map(
        (row: { userId: string }) => row.userId
      );
    expect(ids(0)).toEqual(['a']);
    expect(ids(1)).toEqual(['a', 'b']);
  });

  it('never stores an essential kind as muted', async () => {
    const t = setup();
    await t.service.saveMySettings({
      mutedCategories: ['tasks', 'tickets'] as never,
    });
    expect(t.preferences.create).toHaveBeenCalledWith({
      userId: USER_ID,
      mutedCategories: ['tickets'],
    });
  });

  it('marks only the signed-in user rows as read', async () => {
    const t = setup();
    await t.service.markRead('n-1');
    await t.service.markAllRead();
    await t.service.countMineUnread();
    expect(t.notifications.markRead).toHaveBeenCalledWith('n-1', USER_ID);
    expect(t.notifications.markAllRead).toHaveBeenCalledWith(USER_ID);
    expect(t.notifications.countUnread).toHaveBeenCalledWith(USER_ID);
  });
});
