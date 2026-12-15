import { useMutation, useQuery } from '@tanstack/react-query';

import { apiRaw, apiTry, type HttpMethod } from '../http/request';

/** The part of OpenAPI 3 the developer docs read. */
export interface OpenApiSchema {
  $ref?: string;
  type?: string;
  format?: string;
  enum?: unknown[];
  example?: unknown;
  default?: unknown;
  description?: string;
  items?: OpenApiSchema;
  properties?: Record<string, OpenApiSchema>;
  required?: string[];
  nullable?: boolean;
  allOf?: OpenApiSchema[];
  maxLength?: number;
  maximum?: number;
  minimum?: number;
}

export interface OpenApiParameter {
  name: string;
  in: 'query' | 'path' | 'header';
  required?: boolean;
  description?: string;
  schema?: OpenApiSchema;
}

export interface OpenApiOperation {
  summary?: string;
  description?: string;
  tags?: string[];
  parameters?: OpenApiParameter[];
  requestBody?: {
    content?: Record<string, { schema?: OpenApiSchema }>;
  };
  responses?: Record<string, { description?: string }>;
}

export interface OpenApiSpec {
  info: { title: string; version: string; description?: string };
  paths: Record<string, Partial<Record<string, OpenApiOperation>>>;
  components?: { schemas?: Record<string, OpenApiSchema> };
}

export interface TryCallInput {
  /** GET, POST, PUT, PATCH or DELETE, as the spec names it. */
  method: string;
  path: string;
  apiKey: string;
  body?: unknown;
}

export type { TryResult } from '../http/request';

const SPEC_PATH = '/public/api-spec';
const SPEC_STALE_MS = 300_000;

/** The public API contract; public, no session (16.15). */
export const usePublicApiSpecQuery = () =>
  useQuery({
    queryKey: ['public-api-spec'],
    queryFn: () => apiRaw<OpenApiSpec>(SPEC_PATH),
    staleTime: SPEC_STALE_MS,
  });

/** "Try it" with a test key; the path already starts with /v1. */
export const useTryApiMutation = () =>
  useMutation({
    mutationFn: (input: TryCallInput) =>
      apiTry(
        input.method.toUpperCase() as HttpMethod,
        input.path,
        input.apiKey,
        input.body
      ),
  });
