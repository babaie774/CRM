/** Typed settings, read once from process.env by infra/config/environment.config.ts. */
export interface AppEnvironment {
  nodeEnv: string;
  host: string;
  port: number;
  isSwaggerEnabled: boolean;
  corsOrigins: string[];
  /** Origin of the web app, for links in messages (portal invites). */
  webUrl: string;
  /** Requests one API key may send per minute (16.04). */
  apiKeyRatePerMinute: number;
}

export interface DatabaseEnvironment {
  host: string;
  port: number;
  name: string;
  user: string;
  password: string;
  isSslEnabled: boolean;
}

export interface AuthEnvironment {
  accessSecret: string;
  refreshSecret: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
  isCookieSecure: boolean;
}

export interface PlatformAdminEnvironment {
  phone: string;
  password: string;
}

export interface SmsEnvironment {
  apiKey: string;
  sender: string;
}

export interface StorageEnvironment {
  /** Folder for uploaded attachments; relative paths start at the working directory. */
  uploadDir: string;
}

/** Phone system link (06.03). */
export interface TelephonyEnvironment {
  /** Let click to call reach a LAN address, where an on-site PBX usually is. */
  allowPrivateDialer: boolean;
}

/** AI model link (section 14). */
export interface AiEnvironment {
  /** Let the AI tools reach a model or a recording on a LAN address. */
  allowPrivateEndpoint: boolean;
}

/** Insurance and online booking links of the clinic add-on (28.14, 28.15). */
export interface ClinicLinkEnvironment {
  /** Let the insurance bridge be on a LAN address, as on a clinic's own server. */
  allowPrivateEndpoint: boolean;
}

/** Messenger channels of the inbox (06.17, 25.02). */
export interface MessengerEnvironment {
  /** Dev only: one base URL that replaces every messenger API host. */
  apiBaseOverride: string;
}

/** Online payment of subscription invoices (29.03), Zarinpal API v4. */
export interface PaymentEnvironment {
  /** Empty = online payment is off; staff record payments by hand. */
  merchantId: string;
  /** https://payment.zarinpal.com, or https://sandbox.zarinpal.com for tests. */
  gatewayUrl: string;
}

/** Cloud (many businesses, vendor panel) or a customer's own server (23.09, 23.14). */
export type DeploymentMode = 'cloud' | 'onprem';

export interface InstallationEnvironment {
  mode: DeploymentMode;
  /** The vendor's Ed25519 public key (PEM) that signs licenses and module files. */
  licensePublicKey: string;
  /** Read for the server fingerprint a machine-bound license names (23.13). */
  machineIdFile: string;
  /** A signed key file on a USB drive, for a USB-bound license (23.13). */
  usbKeyFile: string;
  /** The first business and owner the install script creates (23.09). */
  firstSetup: OnPremFirstSetup;
}

export interface OnPremFirstSetup {
  orgName: string;
  orgSlug: string;
  ownerName: string;
  ownerPhone: string;
  ownerPassword: string;
  /** Path of the signed license file to apply on first run; empty for none. */
  licenseFile: string;
}

/** Error and uptime monitoring for the tech team (16.17). */
export interface MonitoringEnvironment {
  /** Header token for GET /monitoring/metrics; empty turns the route off. */
  metricsToken: string;
  /** A request slower than this is kept as a slow-request event. */
  slowRequestMs: number;
  /** The worker checks this URL every minute (the API's live check). */
  healthUrl: string;
  /** Phone numbers that get an SMS on an alert. */
  alertPhones: string[];
  /** Bale or Telegram bot that posts alerts to a chat; empty token = off. */
  alertBotApiBase: string;
  alertBotToken: string;
  alertBotChatId: string;
}

export interface Environment {
  app: AppEnvironment;
  database: DatabaseEnvironment;
  auth: AuthEnvironment;
  platformAdmin: PlatformAdminEnvironment;
  sms: SmsEnvironment;
  storage: StorageEnvironment;
  telephony: TelephonyEnvironment;
  ai: AiEnvironment;
  clinicLink: ClinicLinkEnvironment;
  messenger: MessengerEnvironment;
  payment: PaymentEnvironment;
  installation: InstallationEnvironment;
  monitoring: MonitoringEnvironment;
}
