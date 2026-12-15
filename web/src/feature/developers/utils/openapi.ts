import type {
  OpenApiOperation,
  OpenApiParameter,
  OpenApiSchema,
  OpenApiSpec,
} from '../hooks/types';

export type Schemas = Record<string, OpenApiSchema>;

export interface EndpointResponse {
  code: string;
  description: string;
}

export interface Endpoint {
  id: string;
  method: string;
  path: string;
  summary: string;
  description: string;
  parameters: OpenApiParameter[];
  bodyExample: unknown;
  responses: EndpointResponse[];
}

export interface EndpointGroup {
  tag: string;
  endpoints: Endpoint[];
}

const METHOD_ORDER = ['get', 'post', 'put', 'patch', 'delete'];
const MAX_DEPTH = 4;
const REF_PREFIX = '#/components/schemas/';
const SAMPLE_UUID = '3f2a9c1e-7b64-4d1a-9a52-0c5e8e1b2d77';
const SAMPLE_DATE = '2026-01-31T09:00:00.000Z';

const resolve = (schema: OpenApiSchema, schemas: Schemas): OpenApiSchema => {
  if (schema.$ref) return schemas[schema.$ref.replace(REF_PREFIX, '')] ?? {};
  if (schema.allOf?.[0]) return resolve(schema.allOf[0], schemas);
  return schema;
};

const scalarExample = (schema: OpenApiSchema): unknown => {
  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) return schema.default;
  if (schema.enum?.length) return schema.enum[0];
  if (schema.format === 'uuid') return SAMPLE_UUID;
  if (schema.format === 'date-time') return SAMPLE_DATE;
  if (schema.type === 'number' || schema.type === 'integer') return 0;
  if (schema.type === 'boolean') return false;
  return 'string';
};

/** A sample value built from a schema, following $ref a few levels deep. */
export const exampleOf = (
  raw: OpenApiSchema,
  schemas: Schemas,
  depth = 0
): unknown => {
  const schema = resolve(raw, schemas);
  if (schema.example !== undefined) return schema.example;
  if (schema.type === 'array') {
    return depth >= MAX_DEPTH || !schema.items
      ? []
      : [exampleOf(schema.items, schemas, depth + 1)];
  }
  if (schema.properties) {
    if (depth >= MAX_DEPTH) return {};
    return Object.fromEntries(
      Object.entries(schema.properties).map(([name, value]) => [
        name,
        exampleOf(value, schemas, depth + 1),
      ])
    );
  }
  return scalarExample(schema);
};

const toEndpoint = (
  path: string,
  method: string,
  operation: OpenApiOperation,
  schemas: Schemas
): Endpoint => {
  const body = operation.requestBody?.content?.['application/json']?.schema;
  return {
    id: `${method}-${path}`,
    method: method.toUpperCase(),
    path,
    summary: operation.summary ?? path,
    description: operation.description ?? '',
    parameters: (operation.parameters ?? []).filter(
      parameter => parameter.in !== 'header'
    ),
    bodyExample: body ? exampleOf(body, schemas) : undefined,
    responses: Object.entries(operation.responses ?? {}).map(
      ([code, value]) => ({ code, description: value.description ?? '' })
    ),
  };
};

/** Endpoints of the spec grouped by tag, in the spec's tag order. */
export const groupEndpoints = (spec: OpenApiSpec): EndpointGroup[] => {
  const schemas = spec.components?.schemas ?? {};
  const groups = new Map<string, Endpoint[]>();
  Object.entries(spec.paths).forEach(([path, operations]) => {
    METHOD_ORDER.forEach(method => {
      const operation = operations[method];
      if (!operation) return;
      const tag = operation.tags?.[0] ?? '';
      const list = groups.get(tag) ?? [];
      list.push(toEndpoint(path, method, operation, schemas));
      groups.set(tag, list);
    });
  });
  return [...groups].map(([tag, endpoints]) => ({ tag, endpoints }));
};

/** Puts path values in place and adds the query; the path is relative to the API base. */
export const buildTryPath = (
  path: string,
  values: Record<string, string>,
  parameters: OpenApiParameter[]
): string => {
  let filled = path.replace(/^\/api/, '');
  const query = new URLSearchParams();
  parameters.forEach(parameter => {
    const value = values[parameter.name]?.trim();
    if (!value) return;
    if (parameter.in === 'path') {
      filled = filled.replace(`{${parameter.name}}`, encodeURIComponent(value));
    } else {
      query.set(parameter.name, value);
    }
  });
  const search = query.toString();
  return search ? `${filled}?${search}` : filled;
};

export const matchesSearch = (endpoint: Endpoint, search: string): boolean => {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  return [endpoint.path, endpoint.summary, endpoint.method].some(value =>
    value.toLowerCase().includes(text)
  );
};
