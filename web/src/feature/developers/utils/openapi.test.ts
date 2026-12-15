import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { OpenApiSpec } from '../hooks/types';

import { buildTryPath, exampleOf, groupEndpoints } from './openapi';

const spec: OpenApiSpec = {
  info: { title: 'CRM', version: '1' },
  paths: {
    '/api/v1/contacts': {
      get: { summary: 'List contacts', tags: ['Contacts'] },
      post: {
        summary: 'Create a contact',
        tags: ['Contacts'],
        requestBody: {
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateContact' },
            },
          },
        },
        responses: { '201': { description: 'The contact.' } },
      },
    },
    '/api/v1/deals/{id}': { get: { summary: 'One deal', tags: ['Deals'] } },
  },
  components: {
    schemas: {
      CreateContact: {
        type: 'object',
        properties: {
          name: { type: 'string', example: 'Ali' },
          type: { type: 'string', enum: ['person', 'organization'] },
          tags: { type: 'array', items: { type: 'string' } },
          ownerId: { type: 'string', format: 'uuid' },
        },
      },
    },
  },
};

test('groups endpoints by tag in spec order', () => {
  const groups = groupEndpoints(spec);
  assert.deepEqual(
    groups.map(group => [group.tag, group.endpoints.length]),
    [
      ['Contacts', 2],
      ['Deals', 1],
    ]
  );
  assert.equal(groups[0]?.endpoints[1]?.method, 'POST');
});

test('builds a request example from the schema', () => {
  const example = exampleOf(
    { $ref: '#/components/schemas/CreateContact' },
    spec.components?.schemas ?? {}
  ) as Record<string, unknown>;
  assert.equal(example.name, 'Ali');
  assert.equal(example.type, 'person');
  assert.deepEqual(example.tags, ['string']);
  assert.match(String(example.ownerId), /^[0-9a-f-]{36}$/);
});

test('fills the path and query for try it', () => {
  assert.equal(
    buildTryPath('/api/v1/deals/{id}', { id: 'a b', limit: '5', search: '' }, [
      { name: 'id', in: 'path' },
      { name: 'limit', in: 'query' },
      { name: 'search', in: 'query' },
    ]),
    '/v1/deals/a%20b?limit=5'
  );
});
