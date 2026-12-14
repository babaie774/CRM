import { HttpStatus } from '@nestjs/common';

import {
  ApiEndpointDescriptor,
  ApiEndpointResponse,
} from '../../domain/interface';

/** Short builders for the swagger config files of business modules. */
export const describeEndpoint = (
  summary: string,
  description: string,
  responses: ApiEndpointResponse[]
): ApiEndpointDescriptor => ({ summary, description, responses });

export const okResponse = (description: string): ApiEndpointResponse => ({
  status: HttpStatus.OK,
  description,
});

export const createdResponse = (description: string): ApiEndpointResponse => ({
  status: HttpStatus.CREATED,
  description,
});

export const notFoundResponse = (
  description = 'Not found in the caller scope.'
): ApiEndpointResponse => ({
  status: HttpStatus.NOT_FOUND,
  description,
});

export const forbiddenResponse = (
  description = 'Role or package not allowed.'
): ApiEndpointResponse => ({
  status: HttpStatus.FORBIDDEN,
  description,
});

export const conflictResponse = (description: string): ApiEndpointResponse => ({
  status: HttpStatus.CONFLICT,
  description,
});

export const badRequestResponse = (
  description: string
): ApiEndpointResponse => ({
  status: HttpStatus.BAD_REQUEST,
  description,
});

export const unauthorizedResponse = (
  description = 'Not signed in, or the session ended.'
): ApiEndpointResponse => ({
  status: HttpStatus.UNAUTHORIZED,
  description,
});
