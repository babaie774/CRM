import {
  badRequestResponse,
  createdResponse,
  describeEndpoint,
  notFoundResponse,
  okResponse,
} from '@modules/base/swagger/use-case/util';

const OWNER = 'OWNER only, from a login (not from an API key).';

export const listApiKeysEndpoint = () =>
  describeEndpoint('API keys', `${OWNER} Never returns the keys themselves.`, [
    okResponse('The keys.'),
  ]);

export const createApiKeyEndpoint = () =>
  describeEndpoint(
    'Create an API key',
    `${OWNER} The whole key is in this response only. An external system sends it in the X-Api-Key header and acts as a MANAGER of the tenant for the creator; without canWrite only GET works (16.04).`,
    [createdResponse('The key.'), badRequestResponse('Limit reached.')]
  );

export const revokeApiKeyEndpoint = () =>
  describeEndpoint('Revoke an API key', `${OWNER} Takes effect at once.`, [
    okResponse('The key.'),
    notFoundResponse(),
  ]);

export const webhookEventsEndpoint = () =>
  describeEndpoint(
    'Webhook event names',
    `${OWNER} <record>.<action> names an endpoint can subscribe to; "*" means all.`,
    [okResponse('The names.')]
  );

export const listWebhooksEndpoint = () =>
  describeEndpoint('Webhooks', `${OWNER} The signing secret is not returned.`, [
    okResponse('The endpoints.'),
  ]);

export const saveWebhookEndpoint = () =>
  describeEndpoint(
    'Create or edit a webhook',
    `${OWNER} Public https URL only. Each change of a subscribed record is POSTed as JSON with X-CRM-Event, X-CRM-Delivery, X-CRM-Timestamp and X-CRM-Signature: sha256=HMAC(secret, "<timestamp>.<body>"). Failures are retried after 1, 5, 30, 120 and 720 minutes (16.05).`,
    [
      createdResponse('The endpoint (with secret on create).'),
      badRequestResponse('URL or events invalid.'),
    ]
  );

export const rotateWebhookSecretEndpoint = () =>
  describeEndpoint(
    'Rotate a webhook secret',
    `${OWNER} Returns the new secret once.`,
    [okResponse('The endpoint with secret.'), notFoundResponse()]
  );

export const deleteWebhookEndpoint = () =>
  describeEndpoint('Delete a webhook', OWNER, [
    okResponse('Deleted.'),
    notFoundResponse(),
  ]);

export const testWebhookEndpoint = () =>
  describeEndpoint('Send a test event', `${OWNER} Queues webhook.test.`, [
    createdResponse('The delivery.'),
    notFoundResponse(),
  ]);

export const webhookDeliveriesEndpoint = () =>
  describeEndpoint('Delivery log of a webhook', `${OWNER} Newest first.`, [
    okResponse('A page of deliveries.'),
    notFoundResponse(),
  ]);

export const redeliverWebhookEndpoint = () =>
  describeEndpoint('Send a delivery again', `${OWNER} Resets its retries.`, [
    okResponse('The delivery.'),
    notFoundResponse(),
  ]);
