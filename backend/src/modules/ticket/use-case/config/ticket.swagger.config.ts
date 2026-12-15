import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const SCOPE =
  'Tenant users. An AGENT sees its own tickets and the unassigned queue; OWNER and MANAGER see all.';
const MANAGERS = 'OWNER and MANAGER only.';

export const listTicketsEndpoint = () =>
  describeEndpoint(
    'Ticket queue',
    `${SCOPE} Views: active, mine, unassigned, breached (SLA passed), resolved, all (20.02). Filters: category, contact, assignee, priority, subject or number. Sorted by resolution due time.`,
    [okResponse('A page of tickets.')]
  );

export const summaryTicketsEndpoint = () =>
  describeEndpoint(
    'Ticket summary',
    `${SCOPE} Active, unassigned and breached counts, and for the last 30 days the share resolved within SLA and the average satisfaction (20.04, 20.07).`,
    [okResponse('The counts.')]
  );

export const getTicketEndpoint = () =>
  describeEndpoint(
    'Get a ticket',
    `${SCOPE} With every message, internal notes included (20.06, 20.10).`,
    [okResponse('The ticket and its messages.'), notFoundResponse()]
  );

export const createTicketEndpoint = () =>
  describeEndpoint(
    'Open a ticket',
    `${SCOPE} Gets the next ticket number. Due times come from the category's SLA hours scaled by priority (urgent x0.25, high x0.5, low x2); without a category, 4 h to answer and 48 h to resolve (20.04). Without an assignee it goes to the category's default owner or the shared queue.`,
    [
      createdResponse('The ticket.'),
      badRequestResponse('Invalid assignee.'),
      notFoundResponse('Contact or category not found.'),
    ]
  );

export const updateTicketEndpoint = () =>
  describeEndpoint(
    'Edit a ticket',
    `${SCOPE} A new priority or category re-times the SLA from the opening time. Closed tickets are read-only.`,
    [
      okResponse('The ticket.'),
      badRequestResponse('Closed.'),
      notFoundResponse(),
    ]
  );

export const assignTicketEndpoint = () =>
  describeEndpoint(
    'Assign a ticket',
    `${SCOPE} An AGENT can only take a ticket for itself; managers can hand it to anyone or back to the queue (null). The new owner is notified.`,
    [
      okResponse('The ticket.'),
      forbiddenResponse('An AGENT assigning to someone else.'),
    ]
  );

export const statusTicketEndpoint = () =>
  describeEndpoint(
    'Change ticket status',
    `${SCOPE} open -> in_progress / waiting_customer -> resolved -> closed. A resolved ticket can be reopened; closed is final.`,
    [okResponse('The ticket.'), badRequestResponse('Move not allowed.')]
  );

export const escalateTicketEndpoint = () =>
  describeEndpoint(
    'Escalate a ticket',
    `${SCOPE} Raises the escalation level, optionally hands it to someone else, saves the reason as an internal note and notifies managers (20.05).`,
    [okResponse('The ticket.')]
  );

export const messageTicketEndpoint = () =>
  describeEndpoint(
    'Add a message',
    `${SCOPE} A reply (not internal) stops the first-response clock and moves an open ticket to in_progress. Internal notes stay staff-only (20.10).`,
    [
      createdResponse('The ticket and its messages.'),
      badRequestResponse('Closed.'),
    ]
  );

export const rateTicketEndpoint = () =>
  describeEndpoint(
    'Record satisfaction',
    `${SCOPE} Score 1-5, a comment and a reason when unhappy, only on a resolved or closed ticket (20.07, 20.08).`,
    [okResponse('The ticket.'), badRequestResponse('Not resolved yet.')]
  );

export const deleteTicketEndpoint = () =>
  describeEndpoint(
    'Delete a ticket',
    `${MANAGERS} Moves it to the recycle bin.`,
    [okResponse('Deleted.'), notFoundResponse()]
  );

export const listTicketCategoriesEndpoint = () =>
  describeEndpoint(
    'Ticket categories',
    `${SCOPE} Active categories by name; includeInactive=true for the settings page (20.03).`,
    [okResponse('The categories.')]
  );

export const saveTicketCategoryEndpoint = () =>
  describeEndpoint(
    'Save a ticket category',
    `${MANAGERS} Name, SLA hours at normal priority (resolve >= response) and the default owner (20.03, 20.04).`,
    [
      okResponse('The category.'),
      badRequestResponse('Hours or owner invalid.'),
      conflictResponse('Name already used.'),
    ]
  );

export const deleteTicketCategoryEndpoint = () =>
  describeEndpoint(
    'Delete a ticket category',
    `${MANAGERS} Existing tickets keep their category name.`,
    [okResponse('Deleted.'), notFoundResponse()]
  );
