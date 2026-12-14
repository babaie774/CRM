import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { Ticket, TicketCategory, TicketMessage } from '../entity';
import { TicketPriority, TicketView } from '../enum';

export interface TicketListFilter {
  view: TicketView;
  now: Date;
  actorUserId: string;
  categoryId?: string;
  contactId?: string;
  assigneeUserId?: string;
  priority?: TicketPriority;
  search?: string;
}

export interface TicketSummary {
  activeCount: number;
  unassignedCount: number;
  breachedCount: number;
  resolvedLastMonthCount: number;
  resolvedOnTimeLastMonthCount: number;
  ratedLastMonthCount: number;
  /** Sum of scores, so the service can return the average. */
  scoreSumLastMonth: number;
}

export interface TicketRepositoryPort {
  findPage(filter: TicketListFilter, page: PageRequest): Promise<Page<Ticket>>;
  summarize(now: Date): Promise<TicketSummary>;
  findById(id: string): Promise<Ticket | null>;
  /** Gives the next per-tenant number inside one transaction. */
  createNumbered(values: Partial<Ticket>): Promise<Ticket>;
  save(ticket: Ticket): Promise<Ticket>;
  softDelete(id: string): Promise<void>;
  moveContact(fromId: string, toId: string): Promise<void>;
}

export const TICKET_REPOSITORY_TOKEN = Symbol('TICKET_REPOSITORY_TOKEN');

export interface TicketCategoryRepositoryPort {
  findAll(shouldIncludeInactive: boolean): Promise<TicketCategory[]>;
  findById(id: string): Promise<TicketCategory | null>;
  findByName(name: string): Promise<TicketCategory | null>;
  findNames(ids: string[]): Promise<Map<string, string>>;
  create(values: Partial<TicketCategory>): Promise<TicketCategory>;
  save(category: TicketCategory): Promise<TicketCategory>;
  softDelete(id: string): Promise<void>;
}

export const TICKET_CATEGORY_REPOSITORY_TOKEN = Symbol(
  'TICKET_CATEGORY_REPOSITORY_TOKEN'
);

export interface TicketMessageRepositoryPort {
  findForTicket(
    ticketId: string,
    includeInternal: boolean
  ): Promise<TicketMessage[]>;
  create(values: Partial<TicketMessage>): Promise<TicketMessage>;
}

export const TICKET_MESSAGE_REPOSITORY_TOKEN = Symbol(
  'TICKET_MESSAGE_REPOSITORY_TOKEN'
);

/** Worker only: crosses tenants on purpose and returns tenantId on each row. */
export interface TicketJobRepositoryPort {
  findBreachedNotAlerted(now: Date, limit: number): Promise<Ticket[]>;
  markBreachAlerted(ids: string[], at: Date): Promise<void>;
}

export const TICKET_JOB_REPOSITORY_TOKEN = Symbol(
  'TICKET_JOB_REPOSITORY_TOKEN'
);
