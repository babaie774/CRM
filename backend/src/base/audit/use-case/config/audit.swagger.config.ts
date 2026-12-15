import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { HttpStatus } from '@nestjs/common';

export const auditHistoryEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'Change history of one record',
  description:
    'Logged-in tenant users. One row per changed field, newest first, only from the caller tenant.',
  responses: [
    { status: HttpStatus.OK, description: 'A page of history rows.' },
    { status: HttpStatus.UNAUTHORIZED, description: 'Not logged in.' },
  ],
});

export const securityEventsEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'Security events of the tenant',
  description:
    'OWNER and MANAGER. Logins, failed logins and logouts of the tenant users, newest first (12.08).',
  responses: [
    { status: HttpStatus.OK, description: 'A page of events.' },
    { status: HttpStatus.FORBIDDEN, description: 'Role not allowed.' },
  ],
});
