import { API_GLOBAL_PREFIX } from '@modules/base/core/domain/constant';

import { OpenAPIObject } from '@nestjs/swagger';

/** Path of the public API reference that the docs page reads (16.15). */
export const PUBLIC_API_SPEC_PATH = `/${API_GLOBAL_PREFIX}/public/api-spec`;

/** The parts of the API that external systems use with an API key (16.04). */
export const PUBLIC_API_TAGS: readonly string[] = [
  'Contacts',
  'Leads',
  'Deals',
  'Pipelines',
  'Invoices',
  'Payments',
  'Tasks',
  'Appointments',
  'Activities',
  'Tickets',
  'Products',
  'Orders',
  'Cheques',
  'Webhooks',
];

const VERSIONED_PREFIX = `/${API_GLOBAL_PREFIX}/v1/`;
const PLAIN_PREFIX = `/${API_GLOBAL_PREFIX}/`;
const API_KEY_SCHEME = 'apiKey';

/**
 * Only the public parts, under their versioned paths, with the API key as
 * the way in.
 */
export const toPublicApiSpec = (document: OpenAPIObject): OpenAPIObject => {
  const paths: OpenAPIObject['paths'] = {};
  for (const [path, item] of Object.entries(document.paths)) {
    const operations = Object.entries(item).filter(([, operation]) => {
      const tags = (operation as { tags?: string[] }).tags ?? [];
      return tags.some(tag => PUBLIC_API_TAGS.includes(tag));
    });
    if (!operations.length) continue;
    const versioned = path.startsWith(PLAIN_PREFIX)
      ? `${VERSIONED_PREFIX}${path.slice(PLAIN_PREFIX.length)}`
      : path;
    paths[versioned] = Object.fromEntries(
      operations.map(([method, operation]) => [
        method,
        { ...(operation as object), security: [{ [API_KEY_SCHEME]: [] }] },
      ])
    );
  }
  return {
    ...document,
    info: { ...document.info, title: 'CRM public API', version: '1' },
    paths,
    tags: PUBLIC_API_TAGS.map(name => ({ name })),
  };
};
