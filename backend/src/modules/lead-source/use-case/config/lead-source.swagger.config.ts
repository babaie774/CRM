import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  forbiddenResponse,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const MANAGERS = 'OWNER and MANAGER, marketing add-on (02.13).';

export const listLeadSourcesEndpoint = () =>
  describeEndpoint(
    'Lead sources',
    `${MANAGERS} Instagram lead ads, Divar, Sheypoor and other webhooks, with their address, lead count and last error. Secrets are reported only as set or not.`,
    [okResponse('The sources.')]
  );

export const saveLeadSourceEndpoint = () =>
  describeEndpoint(
    'Save a lead source',
    `${MANAGERS} Instagram needs the Meta app secret, the verify token and a page token with leads_retrieval; the others need a shared secret of 16 characters or more. Leaving a secret out keeps the saved one.`,
    [
      createdResponse('The source.'),
      badRequestResponse('A needed secret is missing.'),
      notFoundResponse('No such source.'),
    ]
  );

export const deleteLeadSourceEndpoint = () =>
  describeEndpoint('Delete a lead source', MANAGERS, [
    okResponse('Deleted.'),
    notFoundResponse('No such source.'),
  ]);

export const leadSourceEventsEndpoint = () =>
  describeEndpoint(
    'Leads received by a source',
    `${MANAGERS} Newest first: created, duplicate (same outside id again) or failed, with the reason.`,
    [okResponse('A page of events.'), notFoundResponse('No such source.')]
  );

export const leadSourceWebhookEndpoint = () =>
  describeEndpoint(
    'Lead source webhook',
    'No login. Instagram: Meta leadgen changes signed with X-Hub-Signature-256; each lead is read from the Graph API. Divar, Sheypoor, other: x-webhook-secret header and JSON { id or externalId, name, phone, email, city, post_title, message } or { leads: [...] }. Each outside id makes one lead, once.',
    [
      okResponse('What happened to the leads.'),
      forbiddenResponse('Wrong signature or secret.'),
      notFoundResponse('Unknown or inactive source.'),
    ]
  );

export const leadSourceVerifyEndpoint = () =>
  describeEndpoint(
    'Meta webhook check',
    'No login. Echoes hub.challenge when hub.verify_token matches the Instagram source.',
    [okResponse('The challenge, as text.'), forbiddenResponse('Wrong token.')]
  );
