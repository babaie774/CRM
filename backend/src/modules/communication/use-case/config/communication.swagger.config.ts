import {
  badRequestResponse,
  conflictResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const USERS = 'Tenant users.';
const MANAGERS = 'OWNER and MANAGER only.';

export const listTemplatesEndpoint = () =>
  describeEndpoint(
    'Message templates',
    `${USERS} SMS and email templates by name, with the placeholders each one uses (06.16). Optional ?channel=sms|email.`,
    [okResponse('The templates.')]
  );

export const saveTemplateEndpoint = () =>
  describeEndpoint(
    'Save a message template',
    `${MANAGERS} Placeholders are written like {{name}}; name is filled from the contact, the rest come with the send request.`,
    [okResponse('The template.'), conflictResponse('Name already used.')]
  );

export const deleteTemplateEndpoint = () =>
  describeEndpoint('Delete a message template', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const sendSmsEndpoint = () =>
  describeEndpoint(
    'Send one SMS',
    `${USERS} To a phone or a contact's first phone, from a template or free text (06.16). Every attempt is logged (06.10). Without SMS_API_KEY on the server the message is logged as skipped and nothing is sent.`,
    [
      createdResponse('The log row, with status sent, failed or skipped.'),
      badRequestResponse(
        'No recipient, no text, or a placeholder without a value.'
      ),
      notFoundResponse('Contact or template not found.'),
    ]
  );

export const listMessagesEndpoint = () =>
  describeEndpoint(
    'Message log',
    `${USERS} Sent messages, newest first; filter by contact, related record or channel (06.10).`,
    [okResponse('A page of messages.')]
  );

export const bulkSmsEndpoint = () =>
  describeEndpoint(
    'Bulk SMS',
    'OWNER and MANAGER. Up to 500 contacts; a template or a text with {{name}} filled per contact. Contacts without a phone, marked do-not-contact or not visible are skipped. The SMS are queued and the worker sends them within a minute; each one shows in the message log (15.13).',
    [
      createdResponse('Queued and skipped counts.'),
      badRequestResponse('No text, or a variable is missing.'),
    ]
  );
