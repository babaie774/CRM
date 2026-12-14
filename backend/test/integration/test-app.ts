import 'reflect-metadata';

import { AppModule } from '@modules/app.module';
import { API_GLOBAL_PREFIX } from '@modules/base/core/domain/constant';

import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';

/** The real API, wired like main.ts, against the database in DB_* env. */
export async function createTestApp(): Promise<NestFastifyApplication> {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    { logger: ['error'] }
  );
  await app.register(cookie);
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
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}

interface Reply {
  status: number;
  body: string;
  data: unknown;
}

/** A signed-in caller that keeps its session cookies between requests. */
export class TestClient {
  private cookies = new Map<string, string>();

  constructor(private readonly app: NestFastifyApplication) {}

  async send(method: string, path: string, payload?: unknown): Promise<Reply> {
    const response = await this.app.inject({
      method: method as 'GET',
      url: `/${API_GLOBAL_PREFIX}${path}`,
      payload: payload as object | undefined,
      headers: {
        cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; '),
      },
    });
    const setCookie = response.headers['set-cookie'];
    for (const line of Array.isArray(setCookie)
      ? setCookie
      : setCookie
        ? [setCookie]
        : []) {
      const [pair] = line.split(';');
      const index = pair.indexOf('=');
      this.cookies.set(pair.slice(0, index), pair.slice(index + 1));
    }
    let data: unknown = null;
    try {
      data = (JSON.parse(response.body) as { data?: unknown }).data ?? null;
    } catch {
      data = null;
    }
    return { status: response.statusCode, body: response.body, data };
  }

  /** Sends and fails loudly when the API does not answer 2xx. */
  async must<T>(method: string, path: string, payload?: unknown): Promise<T> {
    const reply = await this.send(method, path, payload);
    if (reply.status >= 300)
      throw new Error(`${method} ${path} -> ${reply.status} ${reply.body}`);
    return reply.data as T;
  }
}
