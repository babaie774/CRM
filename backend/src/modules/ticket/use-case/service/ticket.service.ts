import { AuditService } from '@modules/base/audit/use-case/service';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';
import {
  NOTIFIER_PORT,
  NotifierPort,
} from '@modules/notification/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  TICKET_AUDIT_ENTITY,
  TICKET_LINK_PREFIX,
  TICKET_MESSAGES,
} from '../../domain/constant';
import { Ticket, TicketCategory } from '../../domain/entity';
import { TicketChannel, TicketPriority, TicketStatus } from '../../domain/enum';
import {
  TICKET_CATEGORY_REPOSITORY_TOKEN,
  TICKET_MESSAGE_REPOSITORY_TOKEN,
  TICKET_REPOSITORY_TOKEN,
  TicketCategoryRepositoryPort,
  TicketMessageRepositoryPort,
  TicketRepositoryPort,
} from '../../domain/interface';
import { canMoveTicket, computeSlaDueTimes } from '../../domain/util';
import {
  AddTicketMessageRequestDto,
  CreateTicketRequestDto,
  EscalateTicketRequestDto,
  RateTicketRequestDto,
  TicketDetailResponseDto,
  TicketListQueryRequestDto,
  TicketMessageResponseDto,
  TicketResponseDto,
  TicketSummaryResponseDto,
  UpdateTicketRequestDto,
} from '../dto';

const PERCENT = 100;
const SCORE_DECIMALS = 10;

/** The support queue: tickets, SLA, messages and satisfaction (section 20). */
@Injectable()
export class TicketService {
  constructor(
    @Inject(TICKET_REPOSITORY_TOKEN)
    private readonly tickets: TicketRepositoryPort,
    @Inject(TICKET_CATEGORY_REPOSITORY_TOKEN)
    private readonly categories: TicketCategoryRepositoryPort,
    @Inject(TICKET_MESSAGE_REPOSITORY_TOKEN)
    private readonly messages: TicketMessageRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort,
    @Inject(NOTIFIER_PORT) private readonly notifier: NotifierPort,
    private readonly context: RequestContextService,
    private readonly audit: AuditService
  ) {}

  async findPage(
    query: TicketListQueryRequestDto
  ): Promise<Page<TicketResponseDto>> {
    const page = await this.tickets.findPage(
      { ...query, now: new Date(), actorUserId: this.context.getUserId() },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  async summarize(): Promise<TicketSummaryResponseDto> {
    const summary = await this.tickets.summarize(new Date());
    return {
      activeCount: summary.activeCount,
      unassignedCount: summary.unassignedCount,
      breachedCount: summary.breachedCount,
      resolvedLastMonthCount: summary.resolvedLastMonthCount,
      onTimeRatePercent: summary.resolvedLastMonthCount
        ? Math.round(
            (summary.resolvedOnTimeLastMonthCount /
              summary.resolvedLastMonthCount) *
              PERCENT
          )
        : null,
      averageSatisfaction: summary.ratedLastMonthCount
        ? Math.round(
            (summary.scoreSumLastMonth / summary.ratedLastMonthCount) *
              SCORE_DECIMALS
          ) / SCORE_DECIMALS
        : null,
    };
  }

  async getDetail(id: string): Promise<TicketDetailResponseDto> {
    const ticket = await this.getById(id);
    const [response] = await this.toResponses([ticket]);
    const messages = await this.messages.findForTicket(id, true);
    const authors = await this.users.findNames(
      messages.map(message => message.authorUserId ?? '')
    );
    return {
      ...response,
      messages: messages.map(message =>
        TicketMessageResponseDto.fromEntity(
          message,
          message.authorUserId
            ? (authors.get(message.authorUserId) ?? null)
            : null
        )
      ),
    };
  }

  async create(
    input: CreateTicketRequestDto
  ): Promise<TicketDetailResponseDto> {
    const category = await this.findCategory(input.categoryId ?? null);
    await this.checkContact(input.contactId ?? null);
    const assigneeUserId =
      input.assigneeUserId ?? category?.defaultAssigneeUserId ?? null;
    await this.checkAssignee(assigneeUserId);
    const priority = input.priority ?? TicketPriority.NORMAL;
    const ticket = await this.tickets.createNumbered({
      subject: input.subject.trim(),
      description: input.description ?? null,
      priority,
      channel: input.channel ?? TicketChannel.PHONE,
      categoryId: category?.id ?? null,
      contactId: input.contactId ?? null,
      assigneeUserId,
      createdByUserId: this.context.getUserId(),
      ...computeSlaDueTimes(new Date(), priority, category),
    });
    if (ticket.contactId)
      await this.contacts.touchActivity(ticket.contactId, new Date());
    await this.notifyAssignee(ticket);
    return this.getDetail(ticket.id);
  }

  /** Subject, priority, category or contact; a new priority or category re-times the SLA. */
  async update(
    id: string,
    input: UpdateTicketRequestDto
  ): Promise<TicketDetailResponseDto> {
    const ticket = await this.getEditable(id);
    const before = { ...ticket };
    if (input.subject !== undefined) ticket.subject = input.subject.trim();
    if (input.contactId !== undefined) {
      await this.checkContact(input.contactId);
      ticket.contactId = input.contactId;
    }
    const isCategoryChanged =
      input.categoryId !== undefined && input.categoryId !== ticket.categoryId;
    const isPriorityChanged =
      input.priority !== undefined && input.priority !== ticket.priority;
    if (isCategoryChanged) ticket.categoryId = input.categoryId ?? null;
    if (isPriorityChanged && input.priority) ticket.priority = input.priority;
    if (isCategoryChanged || isPriorityChanged) {
      const category = await this.findCategory(ticket.categoryId);
      Object.assign(
        ticket,
        computeSlaDueTimes(ticket.createdAt, ticket.priority, category)
      );
      ticket.breachAlertedAt = null;
    }
    const saved = await this.tickets.save(ticket);
    await this.audit.recordChanges(TICKET_AUDIT_ENTITY, before, saved);
    return this.getDetail(id);
  }

  /** Picks up or hands over a ticket; an AGENT may only take it for itself. */
  async assign(
    id: string,
    assigneeUserId: string | null
  ): Promise<TicketDetailResponseDto> {
    const ticket = await this.getEditable(id);
    const actor = this.context.getActor();
    if (
      !TENANT_WIDE_ROLES.includes(actor.role) &&
      assigneeUserId !== actor.userId
    ) {
      throw AppException.forbidden();
    }
    await this.checkAssignee(assigneeUserId);
    const before = { ...ticket };
    ticket.assigneeUserId = assigneeUserId;
    const saved = await this.tickets.save(ticket);
    await this.audit.recordChanges(TICKET_AUDIT_ENTITY, before, saved);
    await this.notifyAssignee(saved);
    return this.getDetail(id);
  }

  async changeStatus(
    id: string,
    status: TicketStatus
  ): Promise<TicketDetailResponseDto> {
    const ticket = await this.getById(id);
    if (!canMoveTicket(ticket.status, status)) {
      throw AppException.badRequest(TICKET_MESSAGES.STATUS_NOT_ALLOWED);
    }
    const before = { ...ticket };
    const now = new Date();
    if (status === TicketStatus.RESOLVED) ticket.resolvedAt = now;
    if (status === TicketStatus.CLOSED) {
      ticket.closedAt = now;
      ticket.resolvedAt ??= now;
    }
    if (
      ticket.status === TicketStatus.RESOLVED &&
      status !== TicketStatus.CLOSED
    ) {
      ticket.resolvedAt = null;
      ticket.breachAlertedAt = null;
    }
    ticket.status = status;
    const saved = await this.tickets.save(ticket);
    await this.audit.recordChanges(TICKET_AUDIT_ENTITY, before, saved);
    return this.getDetail(id);
  }

  /** Raises the level, hands it to a manager and tells managers (20.05). */
  async escalate(
    id: string,
    input: EscalateTicketRequestDto
  ): Promise<TicketDetailResponseDto> {
    const ticket = await this.getEditable(id);
    if (input.assigneeUserId) {
      await this.checkAssignee(input.assigneeUserId);
      ticket.assigneeUserId = input.assigneeUserId;
    }
    ticket.escalationLevel += 1;
    await this.tickets.save(ticket);
    if (input.note) {
      await this.messages.create({
        ticketId: id,
        body: input.note,
        isInternal: true,
        authorUserId: this.context.getUserId(),
      });
    }
    const managerIds = await this.users.findManagerIds();
    await this.notifier.notify({
      userIds: [...managerIds, ticket.assigneeUserId ?? '']
        .filter(Boolean)
        .filter(userId => userId !== this.context.getUserId()),
      title: TICKET_MESSAGES.ESCALATED,
      body: `#${ticket.number} ${ticket.subject}`,
      link: `${TICKET_LINK_PREFIX}${ticket.id}`,
    });
    return this.getDetail(id);
  }

  /** A staff reply stops the first-response clock and starts the work (20.06). */
  async addMessage(
    id: string,
    input: AddTicketMessageRequestDto
  ): Promise<TicketDetailResponseDto> {
    const ticket = await this.getEditable(id);
    const isInternal = input.isInternal ?? false;
    await this.messages.create({
      ticketId: id,
      body: input.body,
      isInternal,
      authorUserId: this.context.getUserId(),
    });
    if (!isInternal) {
      ticket.firstRespondedAt ??= new Date();
      if (ticket.status === TicketStatus.OPEN)
        ticket.status = TicketStatus.IN_PROGRESS;
      await this.tickets.save(ticket);
    }
    if (
      ticket.assigneeUserId &&
      ticket.assigneeUserId !== this.context.getUserId()
    ) {
      await this.notifier.notify({
        userIds: [ticket.assigneeUserId],
        title: TICKET_MESSAGES.REPLY_TITLE,
        body: `#${ticket.number} ${ticket.subject}`,
        link: `${TICKET_LINK_PREFIX}${ticket.id}`,
      });
    }
    return this.getDetail(id);
  }

  /** Satisfaction after the service (20.07, 20.08). */
  async rate(
    id: string,
    input: RateTicketRequestDto
  ): Promise<TicketDetailResponseDto> {
    const ticket = await this.getById(id);
    if (
      ticket.status !== TicketStatus.RESOLVED &&
      ticket.status !== TicketStatus.CLOSED
    ) {
      throw AppException.badRequest(TICKET_MESSAGES.RATE_NOT_ALLOWED);
    }
    ticket.satisfactionScore = input.score;
    ticket.satisfactionComment = input.comment ?? null;
    ticket.dissatisfactionReason = input.dissatisfactionReason ?? null;
    await this.tickets.save(ticket);
    return this.getDetail(id);
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.tickets.softDelete(id);
  }

  private async getById(id: string): Promise<Ticket> {
    const ticket = await this.tickets.findById(id);
    if (!ticket) throw AppException.notFound(TICKET_MESSAGES.NOT_FOUND);
    return ticket;
  }

  private async getEditable(id: string): Promise<Ticket> {
    const ticket = await this.getById(id);
    if (ticket.status === TicketStatus.CLOSED) {
      throw AppException.badRequest(TICKET_MESSAGES.CLOSED_READ_ONLY);
    }
    return ticket;
  }

  private async findCategory(
    id: string | null
  ): Promise<TicketCategory | null> {
    if (!id) return null;
    const category = await this.categories.findById(id);
    if (!category)
      throw AppException.notFound(TICKET_MESSAGES.CATEGORY_NOT_FOUND);
    return category;
  }

  private async checkContact(contactId: string | null): Promise<void> {
    if (contactId && !(await this.contacts.exists(contactId))) {
      throw AppException.notFound(TICKET_MESSAGES.CONTACT_NOT_FOUND);
    }
  }

  private async checkAssignee(userId: string | null): Promise<void> {
    if (userId && !(await this.users.isActiveMember(userId))) {
      throw AppException.badRequest(TICKET_MESSAGES.ASSIGNEE_INVALID);
    }
  }

  private async notifyAssignee(ticket: Ticket): Promise<void> {
    if (
      !ticket.assigneeUserId ||
      ticket.assigneeUserId === this.context.getUserId()
    )
      return;
    await this.notifier.notify({
      userIds: [ticket.assigneeUserId],
      title: TICKET_MESSAGES.ASSIGNED_TITLE,
      body: `#${ticket.number} ${ticket.subject}`,
      link: `${TICKET_LINK_PREFIX}${ticket.id}`,
    });
  }

  private async toResponses(tickets: Ticket[]): Promise<TicketResponseDto[]> {
    const [users, contacts, categories] = await Promise.all([
      this.users.findNames(tickets.map(ticket => ticket.assigneeUserId ?? '')),
      this.contacts.findNames(tickets.map(ticket => ticket.contactId ?? '')),
      this.categories.findNames(tickets.map(ticket => ticket.categoryId ?? '')),
    ]);
    const now = new Date();
    return tickets.map(ticket =>
      TicketResponseDto.fromEntity(
        ticket,
        {
          assigneeName: ticket.assigneeUserId
            ? (users.get(ticket.assigneeUserId) ?? null)
            : null,
          contactName: ticket.contactId
            ? (contacts.get(ticket.contactId) ?? null)
            : null,
          categoryName: ticket.categoryId
            ? (categories.get(ticket.categoryId) ?? null)
            : null,
        },
        now
      )
    );
  }
}
