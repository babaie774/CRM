import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { readEnvironment } from '@modules/base/core/infra/config';

import { DataSource } from 'typeorm';

import { buildTypeOrmDataSourceOptions } from './build-typeorm-datasource-options';

// The migration CLI runs outside Nest, so it loads .env itself.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

// The app finds entities through autoLoadEntities; the CLI needs a glob.
// Five levels up is the backend root (ts-node) or dist/ (compiled).
const ENTITY_GLOB = join(
  __dirname,
  '..',
  '..',
  '..',
  '..',
  '..',
  'src',
  '**',
  '*.entity.{ts,js}'
);

export default new DataSource({
  ...buildTypeOrmDataSourceOptions(readEnvironment().database),
  entities: [ENTITY_GLOB],
});
