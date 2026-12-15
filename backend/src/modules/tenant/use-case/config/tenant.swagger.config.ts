import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { HttpStatus } from '@nestjs/common';

const STAFF_ONLY = 'Platform staff (ADMIN, SUPPORT).';

export const createTenantEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'Create a tenant',
  description: `${STAFF_ONLY} Creates a customer business with its packages; core is always included. Add its owner with POST /users/support.`,
  responses: [
    { status: HttpStatus.CREATED, description: 'The new tenant.' },
    { status: HttpStatus.CONFLICT, description: 'The slug is taken.' },
  ],
});

export const updateTenantEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'Update a tenant',
  description: `${STAFF_ONLY} Changes name, packages, status, seat limit or subscription end. Users get the new packages at their next token refresh.`,
  responses: [
    { status: HttpStatus.OK, description: 'The updated tenant.' },
    { status: HttpStatus.NOT_FOUND, description: 'No such tenant.' },
  ],
});

export const listTenantsEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'List tenants',
  description: `${STAFF_ONLY} Search by name or slug.`,
  responses: [{ status: HttpStatus.OK, description: 'A page of tenants.' }],
});

export const currentTenantEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'The caller tenant',
  description:
    'Logged-in tenant users. Name, packages and limits of their own tenant.',
  responses: [{ status: HttpStatus.OK, description: 'The tenant.' }],
});
