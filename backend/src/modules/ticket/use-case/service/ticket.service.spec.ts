import { AuditService } from '@modules/base/audit/use-case/service';
import { RoleType } from '@modules/base/auth/domain/enum';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import { ContactReferencePort } from '@modules/contact/use-case/port';
import { UserDirectoryPort } from '@modules/identity/use-case/port';
import { NotifierPort } from '@modules/notification/use-case/port';

import { TICKET_MESSAGES } from '../../domain/constant';
import { Ticket, TicketCategory } from '../../domain/entity';
import { TicketPriority, TicketStatus } from '../../domain/enum';
import {
  TicketCategoryRepositoryPort,
  TicketMessageRepositoryPort,
  TicketRepositoryPort,
} from '../../domain/interface';
import { CreateTicketRequestDto } from '../dto';

import { TicketService } from './ticket.service';

const ACTOR_ID = 'agent-1';
const OTHER_ID = 'agent-2';
const HOUR_MS = 3_600_000;
const SCORE = 4;

const ticket = (values: Partial<Ticket> = {}): Ticket =>
  Object.assign(new Ticket(), {
    id: 'ticket-1',
    tenantId: 'tenant-a',
    number: 7,
    subject: 'Printer',
    description: null,
    status: TicketStatus.OPEN,
    priority: TicketPriority.NORMAL,
    categoryId: null,
    contactId: null,
    assigneeUserId: null,
    createdByUserId: ACTOR_ID,
    createdAt: new Date(),
    firstResponseDueAt: new Date(Date.now() + HOUR_MS),
    resolveDueAt: new Date(Date.now() + HOUR_MS),
    firstRespondedAt: null,
    resolvedAt: null,
    closedAt: null,
    escalationLevel: 0,
    breachAlertedAt: null,
    satisfactionScore: null,
    satisfactionComment: null,
    dissatisfactionReason: null,
    ...values,
  });

function setup(role: RoleType = RoleType.AGENT, current = ticket()) {
  const tickets = {
    findById: jest.fn().mockResolvedValue(current),
    save: jest.fn(async (row: Ticket) => row),
    createNumbered: jest.fn(async (row: Partial<Ticket>) =>
      ticket({ ...row, id: 'ticket-1' })
    ),
    softDelete: jest.fn(),
  };
  const categories = {
    findById: jest.fn().mockResolvedValue(null),
    findNames: jest.fn().mockResolvedValue(new Map()),
  };
  const messages = {
    findForTicket: jest.fn().mockResolvedValue([]),
    create: jest.fn(),
  };
  const users = {
    findNames: jest.fn().mockResolvedValue(new Map()),
    isActiveMember: jest.fn().mockResolvedValue(true),
    findManagerIds: jest.fn().mockResolvedValue(['manager-1']),
  };
  const contacts = {
    exists: jest.fn().mockResolvedValue(true),
    findNames: jest.fn().mockResolvedValue(new Map()),
    touchActivity: jest.fn(),
  };
  const notifier = { notify: jest.fn() };
  const context = {
    getUserId: () => ACTOR_ID,
    getActor: () => ({ userId: ACTOR_ID, role }),
  };
  const audit = { recordChanges: jest.fn() };
  const service = new TicketService(
    tickets as unknown as TicketRepositoryPort,
    categories as unknown as TicketCategoryRepositoryPort,
    messages as unknown as TicketMessageRepositoryPort,
    users as unknown as UserDirectoryPort,
    contacts as unknown as ContactReferencePort,
    notifier as unknown as NotifierPort,
    context as unknown as RequestContextService,
    audit as unknown as AuditService
  );
  return { service, tickets, categories, messages, users, contacts, notifier };
}

const createInput = (values: Partial<CreateTicketRequestDto> = {}) =>
  Object.assign(new CreateTicketRequestDto(), {
    subject: ' Printer ',
    ...values,
  });

const expectError = (statusCode: number, message?: string) =>
  expect.objectContaining({
    statusCode,
    ...(message ? { message } : {}),
  });

describe('TicketService', () => {
  describe('create', () => {
    it('trims the subject, gives the category default assignee and tells them', async () => {
      const t = setup();
      t.categories.findById.mockResolvedValue(
        Object.assign(new TicketCategory(), {
          id: 'cat-1',
          defaultAssigneeUserId: OTHER_ID,
          responseHours: 1,
          resolveHours: 2,
        })
      );

      await t.service.create(createInput({ categoryId: 'cat-1' }));

      const row = t.tickets.createNumbered.mock.calls[0][0];
      expect(row).toMatchObject({
        subject: 'Printer',
        assigneeUserId: OTHER_ID,
        categoryId: 'cat-1',
        createdByUserId: ACTOR_ID,
      });
      expect(row.resolveDueAt?.getTime()).toBeGreaterThan(
        row.firstResponseDueAt?.getTime() ?? 0
      );
      expect(t.notifier.notify).toHaveBeenCalledWith(
        expect.objectContaining({ userIds: [OTHER_ID] })
      );
    });

    it('refuses an unknown category, contact or assignee', async () => {
      const t = setup();
      await expect(
        t.service.create(createInput({ categoryId: 'missing' }))
      ).rejects.toEqual(
        expectError(
          AppException.notFound().statusCode,
          TICKET_MESSAGES.CATEGORY_NOT_FOUND
        )
      );

      t.contacts.exists.mockResolvedValue(false);
      await expect(
        t.service.create(createInput({ contactId: 'other-tenant' }))
      ).rejects.toEqual(
        expectError(
          AppException.notFound().statusCode,
          TICKET_MESSAGES.CONTACT_NOT_FOUND
        )
      );

      t.users.isActiveMember.mockResolvedValue(false);
      await expect(
        t.service.create(createInput({ assigneeUserId: 'stranger' }))
      ).rejects.toEqual(
        expectError(
          AppException.badRequest().statusCode,
          TICKET_MESSAGES.ASSIGNEE_INVALID
        )
      );
      expect(t.tickets.createNumbered).not.toHaveBeenCalled();
    });

    it('does not notify the actor about their own ticket', async () => {
      const t = setup();
      await t.service.create(createInput({ assigneeUserId: ACTOR_ID }));
      expect(t.notifier.notify).not.toHaveBeenCalled();
    });
  });

  it('returns 404 for a ticket the repository cannot see', async () => {
    const t = setup();
    t.tickets.findById.mockResolvedValue(null);
    await expect(t.service.getDetail('ticket-x')).rejects.toEqual(
      expectError(AppException.notFound().statusCode, TICKET_MESSAGES.NOT_FOUND)
    );
  });

  describe('assign', () => {
    it('lets an agent take a ticket only for themselves', async () => {
      const t = setup(RoleType.AGENT);
      await expect(t.service.assign('ticket-1', OTHER_ID)).rejects.toEqual(
        expectError(AppException.forbidden().statusCode)
      );
      await t.service.assign('ticket-1', ACTOR_ID);
      expect(t.tickets.save).toHaveBeenCalledWith(
        expect.objectContaining({ assigneeUserId: ACTOR_ID })
      );
    });

    it('lets a manager hand a ticket to someone else', async () => {
      const t = setup(RoleType.MANAGER);
      await t.service.assign('ticket-1', OTHER_ID);
      expect(t.notifier.notify).toHaveBeenCalledWith(
        expect.objectContaining({ userIds: [OTHER_ID] })
      );
    });
  });

  describe('changeStatus', () => {
    it('refuses a move the flow does not allow', async () => {
      const t = setup(RoleType.AGENT, ticket({ status: TicketStatus.CLOSED }));
      await expect(
        t.service.changeStatus('ticket-1', TicketStatus.OPEN)
      ).rejects.toEqual(
        expectError(
          AppException.badRequest().statusCode,
          TICKET_MESSAGES.STATUS_NOT_ALLOWED
        )
      );
    });

    it('stamps closing and clears resolution when reopened', async () => {
      const closing = setup();
      await closing.service.changeStatus('ticket-1', TicketStatus.CLOSED);
      const closed = closing.tickets.save.mock.calls[0][0];
      expect(closed.closedAt).toBeInstanceOf(Date);
      expect(closed.resolvedAt).toBeInstanceOf(Date);

      const reopening = setup(
        RoleType.AGENT,
        ticket({ status: TicketStatus.RESOLVED, resolvedAt: new Date() })
      );
      await reopening.service.changeStatus(
        'ticket-1',
        TicketStatus.IN_PROGRESS
      );
      expect(reopening.tickets.save.mock.calls[0][0].resolvedAt).toBeNull();
    });
  });

  it('keeps a closed ticket read-only', async () => {
    const t = setup(RoleType.MANAGER, ticket({ status: TicketStatus.CLOSED }));
    const readOnly = expectError(
      AppException.badRequest().statusCode,
      TICKET_MESSAGES.CLOSED_READ_ONLY
    );
    await expect(
      t.service.update('ticket-1', { subject: 'x' })
    ).rejects.toEqual(readOnly);
    await expect(
      t.service.addMessage('ticket-1', { body: 'hi' })
    ).rejects.toEqual(readOnly);
    await expect(t.service.escalate('ticket-1', {})).rejects.toEqual(readOnly);
    expect(t.tickets.save).not.toHaveBeenCalled();
  });

  describe('addMessage', () => {
    it('a public reply starts the work and stamps the first response', async () => {
      const t = setup();
      await t.service.addMessage('ticket-1', { body: 'On it' });
      expect(t.tickets.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: TicketStatus.IN_PROGRESS,
          firstRespondedAt: expect.any(Date),
        })
      );
    });

    it('an internal note leaves the SLA clock alone', async () => {
      const t = setup();
      await t.service.addMessage('ticket-1', {
        body: 'note',
        isInternal: true,
      });
      expect(t.tickets.save).not.toHaveBeenCalled();
    });
  });

  it('escalates one level and tells managers, not the actor', async () => {
    const t = setup();
    t.users.findManagerIds.mockResolvedValue(['manager-1', ACTOR_ID]);
    await t.service.escalate('ticket-1', { note: 'urgent' });
    expect(t.tickets.save).toHaveBeenCalledWith(
      expect.objectContaining({ escalationLevel: 1 })
    );
    expect(t.messages.create).toHaveBeenCalledWith(
      expect.objectContaining({ isInternal: true })
    );
    expect(t.notifier.notify).toHaveBeenCalledWith(
      expect.objectContaining({ userIds: ['manager-1'] })
    );
  });

  it('takes satisfaction only after the ticket is resolved', async () => {
    const open = setup();
    await expect(
      open.service.rate('ticket-1', { score: SCORE })
    ).rejects.toEqual(
      expectError(
        AppException.badRequest().statusCode,
        TICKET_MESSAGES.RATE_NOT_ALLOWED
      )
    );

    const resolved = setup(
      RoleType.AGENT,
      ticket({ status: TicketStatus.RESOLVED })
    );
    await resolved.service.rate('ticket-1', { score: SCORE });
    expect(resolved.tickets.save).toHaveBeenCalledWith(
      expect.objectContaining({ satisfactionScore: SCORE })
    );
  });

  it('summarizes rates and returns null when nothing was resolved', async () => {
    const t = setup();
    const repo = t.tickets as unknown as { summarize: jest.Mock };
    repo.summarize = jest
      .fn()
      .mockResolvedValueOnce({
        activeCount: 3,
        unassignedCount: 1,
        breachedCount: 0,
        resolvedLastMonthCount: 4,
        resolvedOnTimeLastMonthCount: 3,
        ratedLastMonthCount: 3,
        scoreSumLastMonth: 13,
      })
      .mockResolvedValueOnce({
        activeCount: 0,
        unassignedCount: 0,
        breachedCount: 0,
        resolvedLastMonthCount: 0,
        resolvedOnTimeLastMonthCount: 0,
        ratedLastMonthCount: 0,
        scoreSumLastMonth: 0,
      });

    await expect(t.service.summarize()).resolves.toMatchObject({
      onTimeRatePercent: 75,
      averageSatisfaction: 4.3,
    });
    await expect(t.service.summarize()).resolves.toMatchObject({
      onTimeRatePercent: null,
      averageSatisfaction: null,
    });
  });
});
