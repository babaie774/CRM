import { registerAs } from '@nestjs/config';

import { DEFAULT_API_HOST, DEFAULT_API_PORT } from '../../domain/constant';

export const ENVIRONMENT_CONFIG_KEY = 'environment';

export interface AppEnvironment {
  nodeEnv: string;
  host: string;
  port: number;
  isSwaggerEnabled: boolean;
  corsOrigins: string[];
}

export interface DatabaseEnvironment {
  host: string;
  port: number;
  name: string;
  user: string;
  password: string;
  isSslEnabled: boolean;
}

export interface Environment {
  app: AppEnvironment;
  database: DatabaseEnvironment;
}

const DEFAULT_DATABASE_PORT = 5432;

const readList = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

const readNumber = (value: string | undefined, fallback: number): number =>
  value ? Number(value) : fallback;

/** The only place that reads process.env (.cursorrules 18.6). */
export const readEnvironment = (): Environment => ({
  app: {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    host: process.env.API_HOST ?? DEFAULT_API_HOST,
    port: readNumber(process.env.API_PORT, DEFAULT_API_PORT),
    isSwaggerEnabled: process.env.SWAGGER_ENABLED === 'true',
    corsOrigins: readList(process.env.CORS_ORIGINS),
  },
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: readNumber(process.env.DB_PORT, DEFAULT_DATABASE_PORT),
    name: process.env.DB_NAME ?? '',
    user: process.env.DB_USER ?? '',
    password: process.env.DB_PASSWORD ?? '',
    isSslEnabled: process.env.DB_SSL === 'true',
  },
});

export const environmentConfig = registerAs(
  ENVIRONMENT_CONFIG_KEY,
  readEnvironment
);
