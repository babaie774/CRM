import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { METHOD_METADATA } from '@nestjs/common/constants';

const SRC_ROOT = join(__dirname, '..', '..', '..', '..');
// The metadata key of @ApiOperation; @nestjs/swagger does not export its constants.
const API_OPERATION_METADATA = 'swagger/apiOperation';

const findControllerFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return findControllerFiles(path);
    return entry.name.endsWith('.controller.ts') ? [path] : [];
  });

const listRouteHandlers = (): { route: string; handler: object }[] =>
  findControllerFiles(SRC_ROOT).flatMap(file => {
    // The list of controllers is only known at run time, so a static import cannot load them.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const exported = Object.values(require(file) as Record<string, unknown>);
    return exported
      .filter((value): value is { prototype: object; name: string } =>
        Boolean(value && typeof value === 'function' && 'prototype' in value)
      )
      .flatMap(controller =>
        Object.getOwnPropertyNames(controller.prototype)
          .map(name => ({
            route: `${controller.name}.${name}`,
            handler: (controller.prototype as Record<string, unknown>)[name],
          }))
          .filter(
            (entry): entry is { route: string; handler: object } =>
              typeof entry.handler === 'function' &&
              Reflect.getMetadata(METHOD_METADATA, entry.handler) !== undefined
          )
      );
  });

describe('Swagger coverage (swagger-docs.mdc)', () => {
  const routes = listRouteHandlers();

  it('finds the routes', () => {
    expect(routes.length).toBeGreaterThan(0);
  });

  it.each(routes)('$route has a summary and a description', ({ handler }) => {
    const operation = Reflect.getMetadata(API_OPERATION_METADATA, handler) as
      { summary?: string; description?: string } | undefined;

    expect(operation?.summary).toBeTruthy();
    expect(operation?.description).toBeTruthy();
  });
});
