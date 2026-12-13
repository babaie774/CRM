import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { HttpStatus } from '@nestjs/common';

export const healthLiveEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'Liveness check',
  description:
    'Public. Answers while the process runs; touches no database or Redis. Used by the container health check.',
  responses: [{ status: HttpStatus.OK, description: 'The process is up.' }],
});

export const healthReadyEndpoint = (): ApiEndpointDescriptor => ({
  summary: 'Readiness check',
  description:
    'Public. Pings PostgreSQL. A load balancer sends traffic only while this answers 200.',
  responses: [
    { status: HttpStatus.OK, description: 'PostgreSQL answers.' },
    {
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description:
        'PostgreSQL does not answer. Error code SERVICE_UNAVAILABLE.',
    },
  ],
});
