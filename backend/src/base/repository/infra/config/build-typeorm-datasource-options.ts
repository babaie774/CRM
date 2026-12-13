import { join } from 'node:path';

import { DatabaseEnvironment } from '@modules/base/core/infra/config';

import { DataSourceOptions } from 'typeorm';

const BACKEND_ROOT = join(__dirname, '..', '..', '..', '..', '..');

/**
 * One source for the app connection and the migration CLI.
 * Schema changes go through migrations only: synchronize stays off.
 */
export const buildTypeOrmDataSourceOptions = (
  database: DatabaseEnvironment
): DataSourceOptions => ({
  type: 'postgres',
  host: database.host,
  port: database.port,
  database: database.name,
  username: database.user,
  password: database.password,
  ssl: database.isSslEnabled ? { rejectUnauthorized: true } : false,
  synchronize: false,
  migrationsRun: false,
  migrations: [join(BACKEND_ROOT, 'migrations', '*.{ts,js}')],
});
