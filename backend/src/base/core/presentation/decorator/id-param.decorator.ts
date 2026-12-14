import { Param, ParseUUIDPipe } from '@nestjs/common';

/** A route parameter that must be a UUID; `id` unless named. */
export const IdParam = (name = 'id'): ParameterDecorator =>
  Param(name, ParseUUIDPipe);
