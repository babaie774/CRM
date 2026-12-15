import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const EVERYONE =
  'Every user of the business; each sees only their own conversations.';
const STAFF = 'Platform staff (ADMIN, SUPPORT).';

export const myThreadsEndpoint = () =>
  describeEndpoint(
    'My support conversations',
    `${EVERYONE} Newest first (29.07).`,
    [okResponse('The conversations.')]
  );

export const myUnreadEndpoint = () =>
  describeEndpoint(
    'Unread support answers',
    `${EVERYONE} How many of my conversations have an answer I have not read.`,
    [okResponse('The count.')]
  );

export const openThreadEndpoint = () =>
  describeEndpoint(
    'Ask support',
    `${EVERYONE} Opens a conversation with the vendor's support team; the panel sends the page and version with it.`,
    [
      createdResponse('The conversation.'),
      badRequestResponse('Too many open conversations.'),
    ]
  );

export const myThreadEndpoint = () =>
  describeEndpoint(
    'One support conversation',
    `${EVERYONE} The messages; marks the answers read.`,
    [okResponse('The conversation.'), notFoundResponse('Not yours or no such.')]
  );

export const myReplyEndpoint = () =>
  describeEndpoint(
    'Write to support',
    `${EVERYONE} Adds a message to an open conversation.`,
    [
      createdResponse('The conversation.'),
      badRequestResponse('The conversation is closed.'),
      notFoundResponse('Not yours or no such.'),
    ]
  );

export const deskListEndpoint = () =>
  describeEndpoint(
    'Support desk',
    `${STAFF} Every business's conversations, unread first, with the business name (29.07).`,
    [okResponse('The page.')]
  );

export const deskUnreadEndpoint = () =>
  describeEndpoint(
    'Unread support conversations',
    `${STAFF} Conversations waiting for the support team.`,
    [okResponse('The count.')]
  );

export const deskThreadEndpoint = () =>
  describeEndpoint(
    'A customer conversation',
    `${STAFF} The messages with each customer message's page and version; marks it read.`,
    [okResponse('The conversation.'), notFoundResponse('No such conversation.')]
  );

export const deskReplyEndpoint = () =>
  describeEndpoint(
    'Answer a customer',
    `${STAFF} The customer sees it in the panel.`,
    [
      createdResponse('The conversation.'),
      notFoundResponse('No such conversation.'),
    ]
  );

export const deskCloseEndpoint = () =>
  describeEndpoint(
    'Close a conversation',
    `${STAFF} The customer opens a new one for a new question.`,
    [okResponse('The conversation.'), notFoundResponse('No such conversation.')]
  );
