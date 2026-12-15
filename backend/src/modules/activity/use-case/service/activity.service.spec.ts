import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { ContactReferencePort } from '@modules/contact/use-case/port';
import { UserDirectoryPort } from '@modules/identity/use-case/port';
import { NotifierPort } from '@modules/notification/use-case/port';

import { EventEmitter2 } from '@nestjs/event-emitter';

import { ACTIVITY_MESSAGES } from '../../domain/constant';
import { Activity } from '../../domain/entity';
import { ActivityType } from '../../domain/enum';
import { ACTIVITY_LOGGED_EVENT } from '../../domain/event';
import { ActivityRepositoryPort } from '../../domain/interface';
import { SaveActivityRequestDto } from '../dto';

import { ActivityService } from './activity.service';

const AUTHOR_ID = 'agent-1';
const OTHER_ID = 'agent-2';

const activity = (values: Partial<Activity> = {}): Activity =>
  Object.assign(new Activity(), {
    id: 'activity-1',
    tenantId: 'tenant-a',
    type: ActivityType.NOTE,
    direction: null,
    subject: null,
    body: 'Called back',
    outcome: null,
    occurredAt: new Date(),
    durationMinutes: null,
    relatedType: null,
    relatedId: null,
    ownerUserId: AUTHOR_ID,
    contactId: 'contact-1',
    mentionedUserIds: [],
    createdAt: new Date(),
    ...values,
  });

function setup(role: RoleType = RoleType.AGENT, actorId = AUTHOR_ID) {
  const activities = {
    create: jest.fn(async (row: Partial<Activity>) => activity(row)),
    findById: jest.fn().mockResolvedValue(activity()),
    save: jest.fn(async (row: Activity) => row),
    softDelete: jest.fn(),
  };
  const contacts = {
    exists: jest.fn().mockResolvedValue(true),
    touchActivity: jest.fn(),
  };
  const users = {
    findNames: jest.fn().mockResolvedValue(new Map()),
    isActiveMember: jest.fn().mockResolvedValue(true),
  };
  const notifier = { notify: jest.fn() };
  const context = {
    getUserId: () => actorId,
    getActor: () => ({ userId: actorId, role }),
  };
  const events = { emitAsync: jest.fn() };
  const service = new ActivityService(
    activities as unknown as ActivityRepositoryPort,
    contacts as unknown as ContactReferencePort,
    users as unknown as UserDirectoryPort,
    notifier as unknown as NotifierPort,
    context as unknown as RequestContextService,
    events as unknown as EventEmitter2
  );
  return { service, activities, contacts, users, notifier, events };
}

const input = (values: Partial<SaveActivityRequestDto> = {}) =>
  Object.assign(new SaveActivityRequestDto(), {
    type: ActivityType.NOTE,
    body: 'Called back',
    contactId: 'contact-1',
    ...values,
  });

describe('ActivityService', () => {
  it('needs a contact or a related record', async () => {
    const t = setup();
    await expect(
      t.service.create(input({ contactId: undefined }))
    ).rejects.toMatchObject({ message: ACTIVITY_MESSAGES.TARGET_REQUIRED });
    t.contacts.exists.mockResolvedValue(false);
    await expect(t.service.create(input())).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
      message: ACTIVITY_MESSAGES.CONTACT_NOT_FOUND,
    });
    expect(t.activities.create).not.toHaveBeenCalled();
  });

  it('refuses a mention of someone outside the organization', async () => {
    const t = setup();
    t.users.isActiveMember.mockResolvedValue(false);
    await expect(
      t.service.create(input({ mentionedUserIds: ['stranger'] }))
    ).rejects.toMatchObject({ message: ACTIVITY_MESSAGES.MENTION_INVALID });
  });

  it('saves, touches the contact, emits and tells mentioned people once', async () => {
    const t = setup();
    await t.service.create(
      input({ mentionedUserIds: [OTHER_ID, OTHER_ID, AUTHOR_ID] })
    );
    expect(t.activities.create).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerUserId: AUTHOR_ID,
        mentionedUserIds: [OTHER_ID, AUTHOR_ID],
      })
    );
    expect(t.contacts.touchActivity).toHaveBeenCalledWith(
      'contact-1',
      expect.any(Date)
    );
    expect(t.events.emitAsync).toHaveBeenCalledWith(
      ACTIVITY_LOGGED_EVENT,
      expect.objectContaining({ tenantId: 'tenant-a' })
    );
    expect(t.notifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({ userIds: [OTHER_ID] })
    );
  });

  it('notifies only people added by an edit', async () => {
    const t = setup();
    t.activities.findById.mockResolvedValue(
      activity({ mentionedUserIds: [OTHER_ID] })
    );
    await t.service.update(
      'activity-1',
      input({ mentionedUserIds: [OTHER_ID, 'agent-3'] })
    );
    expect(t.notifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({ userIds: ['agent-3'] })
    );
  });

  it("lets only the author or a manager change someone's entry", async () => {
    const stranger = setup(RoleType.AGENT, OTHER_ID);
    await expect(stranger.service.remove('activity-1')).rejects.toMatchObject({
      statusCode: AppException.forbidden().statusCode,
    });
    expect(stranger.activities.softDelete).not.toHaveBeenCalled();

    const manager = setup(RoleType.MANAGER, OTHER_ID);
    await manager.service.remove('activity-1');
    expect(manager.activities.softDelete).toHaveBeenCalledWith('activity-1');
  });

  it('returns 404 for an entry the repository cannot see', async () => {
    const t = setup(RoleType.OWNER);
    t.activities.findById.mockResolvedValue(null);
    await expect(t.service.remove('x')).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
    });
  });
});
