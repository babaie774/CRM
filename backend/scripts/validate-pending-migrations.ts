/**
 * Prints applied/pending migrations and fails when any file is not applied.
 * Usage: npm run migration:validate
 *
 * TypeORM `migration:show` always exits 0, so pre-commit cannot rely on it.
 */
import dataSource from '../src/base/repository/infra/config/typeorm.config';

async function main(): Promise<void> {
  try {
    await dataSource.initialize();
    const hasPending = await dataSource.showMigrations();
    if (!hasPending) {
      return;
    }

    console.error(
      'Pending migrations found. Run `npm run migration:run` and fix SQL errors before commit.'
    );
    process.exitCode = 1;
  } catch (error) {
    console.error(
      'migration validate failed',
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

void main();
