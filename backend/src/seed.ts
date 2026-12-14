import 'reflect-metadata';

import { AppModule } from '@modules/app.module';
import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';
import { PlatformStaffSeedService } from '@modules/identity/use-case/service';

import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

/** One-shot: creates the platform admin from PLATFORM_ADMIN_* if it is missing. Safe to run again. */
async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });
  const environment = app
    .get(ConfigService)
    .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY);
  await app
    .get(PlatformStaffSeedService)
    .ensureAdmin(
      environment.platformAdmin.phone,
      environment.platformAdmin.password
    );
  await app.close();
}

void seed().catch((error: unknown) => {
  new Logger('Seed').error(
    'Seed failed',
    error instanceof Error ? error.stack : String(error)
  );
  process.exit(1);
});
