import { existsSync } from 'node:fs';

import { readEnvironment } from '@modules/base/core/infra/config';

import { DataSource } from 'typeorm';

import { buildTypeOrmDataSourceOptions } from './build-typeorm-datasource-options';

// The migration CLI runs outside Nest, so it loads .env itself.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default new DataSource(
  buildTypeOrmDataSourceOptions(readEnvironment().database)
);
