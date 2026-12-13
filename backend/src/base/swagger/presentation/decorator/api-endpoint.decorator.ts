import { ApiEndpointDescriptor } from '@modules/base/swagger/domain/interface';

import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

/** The one way to document a route (swagger-docs.mdc). */
export const ApiEndpoint = (
  descriptor: ApiEndpointDescriptor
): MethodDecorator =>
  applyDecorators(
    ApiOperation({
      summary: descriptor.summary,
      description: descriptor.description,
      deprecated: descriptor.isDeprecated,
    }),
    ...descriptor.responses.map(response => ApiResponse(response))
  );
