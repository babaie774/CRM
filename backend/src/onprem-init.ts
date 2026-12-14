import 'reflect-metadata';

import { readFile } from 'node:fs/promises';

import { AppModule } from '@modules/app.module';
import {
  ENVIRONMENT_CONFIG_KEY,
  Environment,
} from '@modules/base/core/infra/config';
import { OnPremSetupService } from '@modules/installation/use-case/service';

import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';

const logger = new Logger('OnPremInit');

/**
 * One-shot, run by the install script on a customer's server: creates the one
 * business and its owner from ONPREM_*, and applies the license file if given.
 * Safe to run again; it does nothing once a business exists.
 */
async function init(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });
  const { installation } = app
    .get(ConfigService)
    .getOrThrow<Environment>(ENVIRONMENT_CONFIG_KEY);
  const setup = installation.firstSetup;
  if (installation.mode !== 'onprem') {
    throw new Error('DEPLOYMENT_MODE must be onprem');
  }
  const missing = (
    ['orgName', 'orgSlug', 'ownerName', 'ownerPhone', 'ownerPassword'] as const
  ).filter(key => !setup[key]);
  if (missing.length > 0) {
    throw new Error(`Missing ONPREM_* settings: ${missing.join(', ')}`);
  }
  const licenseText = setup.licenseFile
    ? await readFile(setup.licenseFile, 'utf8')
    : null;
  const result = await app.get(OnPremSetupService).ensureOrganization({
    name: setup.orgName,
    slug: setup.orgSlug,
    ownerFullName: setup.ownerName,
    ownerPhone: setup.ownerPhone,
    ownerPassword: setup.ownerPassword,
    licenseText,
  });
  logger.log(`Organization ${result}`);
  await app.close();
}

void init().catch((error: unknown) => {
  logger.error(
    'On-prem init failed',
    error instanceof Error ? error.stack : String(error)
  );
  process.exit(1);
});
