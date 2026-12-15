import 'reflect-metadata';

import { AppModule } from '@modules/app.module';
import { API_GLOBAL_PREFIX } from '@modules/base/core/domain/constant';
import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';
import {
  PUBLIC_API_SPEC_PATH,
  buildSwaggerDocument,
  setupSwagger,
  toPublicApiSpec,
} from '@modules/base/swagger/infra/config';

import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { FastifyReply } from 'fastify';

/** /api/v1/... is the versioned path of the public API (16.04); v1 is today's API. */
const VERSIONED_PREFIX = `/${API_GLOBAL_PREFIX}/v1/`;
const toCurrentVersion = (request: { url?: string }): string => {
  const url = request.url ?? '/';
  return url.startsWith(VERSIONED_PREFIX)
    ? `/${API_GLOBAL_PREFIX}/${url.slice(VERSIONED_PREFIX.length)}`
    : url;
};

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ trustProxy: true, rewriteUrl: toCurrentVersion }),
    // Lead source webhooks check Meta's signature on the exact bytes (02.13).
    { rawBody: true }
  );
  const environment = app
    .get(ConfigService)
    .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY);

  await app.register(helmet);
  await app.register(cookie);
  // Attachments (15.12); each route sets its own file size limit.
  await app.register(multipart, {
    limits: { files: 1, fields: 0, parts: 1 },
  });
  app.setGlobalPrefix(API_GLOBAL_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );
  app.enableCors({ origin: environment.app.corsOrigins, credentials: true });
  app.enableShutdownHooks();

  const document = buildSwaggerDocument(app);
  if (environment.app.isSwaggerEnabled) {
    setupSwagger(app, document);
  }
  // The public API reference is always served: the docs page needs it (16.15).
  const publicSpec = toPublicApiSpec(document);
  app
    .getHttpAdapter()
    .get(PUBLIC_API_SPEC_PATH, (_request: unknown, reply: FastifyReply) => {
      void reply
        .header('cache-control', 'public, max-age=300')
        .send(publicSpec);
    });

  await app.listen(environment.app.port, environment.app.host);
  new Logger('Bootstrap').log(
    `API listening on ${environment.app.host}:${environment.app.port}`
  );
}

void bootstrap().catch((error: unknown) => {
  new Logger('Bootstrap').error(
    'Failed to start application',
    error instanceof Error ? error.stack : String(error)
  );
  process.exit(1);
});
