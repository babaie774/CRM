import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER.';
const STAFF =
  'Any staff role. Agents see their own chats and the unowned queue.';
const PUBLIC = 'Public: the channel token in the path is the secret.';

export const listChannelsEndpoint = () =>
  describeEndpoint('Inbox channels', MANAGERS, [
    okResponse('Loaded; secrets are never returned.'),
  ]);

export const saveChannelEndpoint = () =>
  describeEndpoint(
    'Save an inbox channel',
    `${MANAGERS} Website chat, Telegram, Bale, Eitaa, Rubika or WhatsApp (06.11, 06.17, 25.02), with an optional chatbot (25.03) and operators who take new chats in turn. Empty secrets keep the saved ones.`,
    [
      okResponse('Saved.'),
      createdResponse('Created with a new token.'),
      badRequestResponse('A member is not an active user.'),
      notFoundResponse('No such channel.'),
    ]
  );

export const listConversationsEndpoint = () =>
  describeEndpoint(
    'Conversations',
    `${STAFF} scope mine | queue | all (managers); filter by status, channel or contact (the contact history, 06.17).`,
    [
      okResponse('A page, newest activity first.'),
      forbiddenResponse('scope=all for an agent.'),
    ]
  );

export const getConversationEndpoint = () =>
  describeEndpoint(
    'One conversation',
    `${STAFF} Messages, notes and the hand-over history (06.12).`,
    [
      okResponse('Loaded.'),
      notFoundResponse('No such chat, or another agent owns it.'),
    ]
  );

export const sendMessageEndpoint = () =>
  describeEndpoint(
    'Reply or add a note',
    `${STAFF} A reply goes out through the messenger and takes an unowned chat; a failed send is kept with its error. A note stays inside the team.`,
    [
      okResponse('The conversation.'),
      conflictResponse('The chat is closed.'),
      forbiddenResponse('Another agent owns the chat.'),
    ]
  );

export const claimEndpoint = () =>
  describeEndpoint('Take a chat from the queue', STAFF, [
    okResponse('Now yours.'),
    forbiddenResponse('Another agent owns it.'),
  ]);

export const transferEndpoint = () =>
  describeEndpoint(
    'Pass a chat to a colleague',
    `${STAFF} Kept in the history with the note; the colleague is notified (06.12).`,
    [okResponse('Passed on.'), badRequestResponse('Not an active user.')]
  );

export const closeEndpoint = () =>
  describeEndpoint(
    'Close or reopen a chat',
    `${STAFF} A new customer message reopens it too.`,
    [okResponse('Done.')]
  );

export const linkContactEndpoint = () =>
  describeEndpoint('Link a chat to a contact', STAFF, [
    okResponse('Linked.'),
    notFoundResponse('No such contact for the caller.'),
  ]);

export const webhookEndpoint = () =>
  describeEndpoint(
    'Messenger webhook',
    `${PUBLIC} Set it as the bot webhook of Telegram or Bale, the endpoint of a Rubika bot, the WhatsApp Cloud API callback, or the target of an Eitaa bridge posting { chat_id, text, message_id?, name?, phone? }. Updates without text are ignored.`,
    [
      okResponse('How many messages were read.'),
      notFoundResponse('Unknown or paused channel.'),
    ]
  );

export const verifyWebhookEndpoint = () =>
  describeEndpoint(
    'WhatsApp webhook check',
    `${PUBLIC} Echoes hub.challenge when hub.verify_token matches.`,
    [
      okResponse('The challenge, as text.'),
      forbiddenResponse('Wrong verify token.'),
    ]
  );

export const visitorChatEndpoint = () =>
  describeEndpoint(
    'Website chat of one visitor',
    `${PUBLIC} The visitor id is a random id kept in the browser.`,
    [
      okResponse('Greeting and messages, notes left out.'),
      notFoundResponse('Unknown channel or bad visitor id.'),
    ]
  );

export const visitorSendEndpoint = () =>
  describeEndpoint(
    'Visitor writes in the website chat',
    `${PUBLIC} At most 20 messages a minute per visitor.`,
    [
      createdResponse('The chat with the bot answer, if any.'),
      notFoundResponse('Unknown channel or bad visitor id.'),
    ]
  );
