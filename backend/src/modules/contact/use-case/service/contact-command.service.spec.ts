import { AuditService } from '@modules/base/audit/use-case/service';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { UserDirectoryPort } from '@modules/identity/use-case/port';

import { EventEmitter2 } from '@nestjs/event-emitter';

import { CONTACT_MESSAGES } from '../../domain/constant';
import { Contact } from '../../domain/entity';
import { ContactType } from '../../domain/enum';
import { CONTACT_MERGED_EVENT } from '../../domain/event';
import {
  ContactRelationRepositoryPort,
  ContactRepositoryPort,
} from '../../domain/interface';
import { CreateContactRequestDto } from '../dto';

import { ContactCommandService } from './contact-command.service';

const ACTOR_ID = 'agent-1';

const contact = (values: Partial<Contact> = {}): Contact =>
  Object.assign(new Contact(), {
    id: 'contact-1',
    tenantId: 'tenant-a',
    type: ContactType.PERSON,
    name: 'Ali',
    phones: ['09120000001'],
    emails: [],
    tags: [],
    primaryPhone: '09120000001',
    organizationId: null,
    jobTitle: null,
    city: null,
    address: null,
    nationalId: null,
    birthDate: null,
    source: null,
    description: null,
    mergedIntoId: null,
    ...values,
  });

function setup(role: RoleType = RoleType.MANAGER) {
  const store = new Map<string, Contact>([
    ['contact-1', contact()],
    [
      'contact-2',
      contact({
        id: 'contact-2',
        phones: ['09120000002', '09120000001'],
        tags: ['vip'],
        city: 'Tehran',
        description: 'old note',
      }),
    ],
    [
      'org-1',
      contact({ id: 'org-1', type: ContactType.ORGANIZATION, name: 'Acme' }),
    ],
  ]);
  const contacts = {
    findById: jest.fn(async (id: string) => store.get(id) ?? null),
    findDuplicates: jest.fn().mockResolvedValue([]),
    create: jest.fn(async (row: Partial<Contact>) => contact(row)),
    save: jest.fn(async (row: Contact) => row),
    softDelete: jest.fn(),
    movePeople: jest.fn(),
    deletedAt: jest.fn().mockResolvedValue(null),
    restore: jest.fn(),
  };
  const relations = { moveContact: jest.fn() };
  const users = { isActiveMember: jest.fn().mockResolvedValue(true) };
  const audit = { recordEvent: jest.fn(), recordChanges: jest.fn() };
  const context = {
    getUserId: () => ACTOR_ID,
    getActor: () => ({ userId: ACTOR_ID, role }),
    getTenantId: () => 'tenant-a',
  };
  const events = { emitAsync: jest.fn() };
  const service = new ContactCommandService(
    contacts as unknown as ContactRepositoryPort,
    relations as unknown as ContactRelationRepositoryPort,
    users as unknown as UserDirectoryPort,
    audit as unknown as AuditService,
    context as unknown as RequestContextService,
    events as unknown as EventEmitter2
  );
  return { service, contacts, relations, users, events };
}

const input = (values: Partial<CreateContactRequestDto> = {}) =>
  Object.assign(new CreateContactRequestDto(), {
    type: ContactType.PERSON,
    name: ' Sara ',
    phones: ['09121112233', '09121112233'],
    ...values,
  });

const badRequest = AppException.badRequest().statusCode;

describe('ContactCommandService', () => {
  it('creates a contact owned by the actor with one copy of each phone', async () => {
    const t = setup();
    await t.service.create(input());
    expect(t.contacts.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Sara',
        phones: ['09121112233'],
        primaryPhone: '09121112233',
        ownerUserId: ACTOR_ID,
      })
    );
  });

  it('refuses a duplicate unless the user allows it', async () => {
    const t = setup();
    t.contacts.findDuplicates.mockResolvedValue([contact()]);
    await expect(t.service.create(input())).rejects.toMatchObject({
      statusCode: AppException.conflict().statusCode,
      message: CONTACT_MESSAGES.DUPLICATE_FOUND,
    });
    await t.service.create(input({ isDuplicateAllowed: true }));
    expect(t.contacts.create).toHaveBeenCalledTimes(1);
  });

  it('refuses a person organization that is not an organization, or an outside owner', async () => {
    const t = setup();
    await expect(
      t.service.create(input({ organizationId: 'contact-2' }))
    ).rejects.toMatchObject({
      statusCode: badRequest,
      message: CONTACT_MESSAGES.ORGANIZATION_INVALID,
    });
    t.users.isActiveMember.mockResolvedValue(false);
    await expect(
      t.service.create(input({ ownerUserId: 'stranger' }))
    ).rejects.toMatchObject({
      statusCode: badRequest,
      message: CONTACT_MESSAGES.OWNER_INVALID,
    });
  });

  it('lets only a manager hand a contact to someone else (12.06)', async () => {
    const t = setup(RoleType.AGENT);
    await expect(
      t.service.create(input({ ownerUserId: 'user-2' }))
    ).rejects.toMatchObject({
      statusCode: AppException.forbidden().statusCode,
      message: CONTACT_MESSAGES.ONLY_MANAGERS_TRANSFER,
    });
    await t.service.create(input({ ownerUserId: ACTOR_ID }));
    expect(t.contacts.create).toHaveBeenCalled();
  });

  describe('merge', () => {
    it('refuses merging a contact with itself', async () => {
      const t = setup();
      await expect(
        t.service.merge('contact-1', 'contact-1')
      ).rejects.toMatchObject({
        statusCode: badRequest,
        message: CONTACT_MESSAGES.CANNOT_MERGE_SELF,
      });
    });

    it('keeps the target, fills its gaps and moves the rest', async () => {
      const t = setup();
      const merged = await t.service.merge('contact-1', 'contact-2');
      expect(merged).toMatchObject({
        phones: ['09120000001', '09120000002'],
        tags: ['vip'],
        city: 'Tehran',
        description: 'old note',
      });
      expect(t.contacts.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'contact-2',
          mergedIntoId: 'contact-1',
        })
      );
      expect(t.contacts.softDelete).toHaveBeenCalledWith('contact-2');
      expect(t.relations.moveContact).toHaveBeenCalledWith(
        'contact-2',
        'contact-1'
      );
      expect(t.contacts.movePeople).not.toHaveBeenCalled();
      expect(t.events.emitAsync).toHaveBeenCalledWith(CONTACT_MERGED_EVENT, {
        tenantId: 'tenant-a',
        sourceId: 'contact-2',
        targetId: 'contact-1',
      });
    });
  });

  it('restores only a contact that is in the bin', async () => {
    const t = setup();
    await expect(t.service.restore('contact-1')).rejects.toMatchObject({
      statusCode: AppException.notFound().statusCode,
    });
    expect(t.contacts.restore).not.toHaveBeenCalled();
  });
});
