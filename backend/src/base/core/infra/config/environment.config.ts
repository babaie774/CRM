import { registerAs } from '@nestjs/config';

import {
  DEFAULT_API_HOST,
  DEFAULT_API_PORT,
  ENVIRONMENT_CONFIG_KEY,
} from '../../domain/constant';
import {
  Environment,
  InstallationEnvironment,
  PaymentEnvironment,
} from '../../domain/interface';

export { ENVIRONMENT_CONFIG_KEY } from '../../domain/constant';
export * from '../../domain/interface';

const DEFAULT_DATABASE_PORT = 5432;
const DEFAULT_ACCESS_TTL_SECONDS = 900;
const DEFAULT_REFRESH_TTL_SECONDS = 2_592_000;
const DEFAULT_UPLOAD_DIR = 'uploads';
const DEFAULT_PAYMENT_GATEWAY_URL = 'https://payment.zarinpal.com';

const readPayment = (): PaymentEnvironment => ({
  merchantId: process.env.PAYMENT_MERCHANT_ID ?? '',
  gatewayUrl: process.env.PAYMENT_GATEWAY_URL || DEFAULT_PAYMENT_GATEWAY_URL,
});

const DEFAULT_MACHINE_ID_FILE = '/etc/machine-id';

/** The PEM may come with literal \\n in a one-line .env value. */
const readInstallation = (): InstallationEnvironment => ({
  mode: process.env.DEPLOYMENT_MODE === 'onprem' ? 'onprem' : 'cloud',
  licensePublicKey: (process.env.LICENSE_PUBLIC_KEY ?? '').replaceAll(
    '\\n',
    '\n'
  ),
  machineIdFile: process.env.LICENSE_MACHINE_ID_FILE || DEFAULT_MACHINE_ID_FILE,
  usbKeyFile: process.env.LICENSE_USB_KEY_FILE ?? '',
  firstSetup: {
    orgName: process.env.ONPREM_ORG_NAME ?? '',
    orgSlug: process.env.ONPREM_ORG_SLUG ?? '',
    ownerName: process.env.ONPREM_OWNER_NAME ?? '',
    ownerPhone: process.env.ONPREM_OWNER_PHONE ?? '',
    ownerPassword: process.env.ONPREM_OWNER_PASSWORD ?? '',
    licenseFile: process.env.ONPREM_LICENSE_FILE ?? '',
  },
});

const readList = (value: string | undefined): string[] =>
  (value ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

const readNumber = (value: string | undefined, fallback: number): number =>
  value ? Number(value) : fallback;

/** WEB_URL, else the first CORS origin (the web app in the default setup). */
const readWebUrl = (): string =>
  process.env.WEB_URL || readList(process.env.CORS_ORIGINS)[0] || '';

/** The only place that reads process.env (.cursorrules 18.6). */
export const readEnvironment = (): Environment => ({
  app: {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    host: process.env.API_HOST ?? DEFAULT_API_HOST,
    port: readNumber(process.env.API_PORT, DEFAULT_API_PORT),
    isSwaggerEnabled: process.env.SWAGGER_ENABLED === 'true',
    corsOrigins: readList(process.env.CORS_ORIGINS),
    webUrl: readWebUrl(),
  },
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: readNumber(process.env.DB_PORT, DEFAULT_DATABASE_PORT),
    name: process.env.DB_NAME ?? '',
    user: process.env.DB_USER ?? '',
    password: process.env.DB_PASSWORD ?? '',
    isSslEnabled: process.env.DB_SSL === 'true',
  },
  auth: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? '',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? '',
    accessTtlSeconds: readNumber(
      process.env.JWT_ACCESS_TTL_SECONDS,
      DEFAULT_ACCESS_TTL_SECONDS
    ),
    refreshTtlSeconds: readNumber(
      process.env.JWT_REFRESH_TTL_SECONDS,
      DEFAULT_REFRESH_TTL_SECONDS
    ),
    isCookieSecure: process.env.COOKIE_SECURE === 'true',
  },
  platformAdmin: {
    phone: process.env.PLATFORM_ADMIN_PHONE ?? '',
    password: process.env.PLATFORM_ADMIN_PASSWORD ?? '',
  },
  sms: {
    apiKey: process.env.SMS_API_KEY ?? '',
    sender: process.env.SMS_SENDER ?? '',
  },
  storage: {
    uploadDir: process.env.UPLOAD_DIR || DEFAULT_UPLOAD_DIR,
  },
  telephony: {
    allowPrivateDialer: process.env.TELEPHONY_ALLOW_PRIVATE_DIALER === 'true',
  },
  ai: {
    allowPrivateEndpoint: process.env.AI_ALLOW_PRIVATE_ENDPOINT === 'true',
  },
  clinicLink: {
    allowPrivateEndpoint:
      process.env.CLINIC_LINK_ALLOW_PRIVATE_ENDPOINT === 'true',
  },
  messenger: {
    apiBaseOverride: process.env.MESSENGER_API_BASE_OVERRIDE ?? '',
  },
  payment: readPayment(),
  installation: readInstallation(),
});

export const environmentConfig = registerAs(
  ENVIRONMENT_CONFIG_KEY,
  readEnvironment
);
