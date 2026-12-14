/** Typed settings, read once from process.env by infra/config/environment.config.ts. */
export interface AppEnvironment {
  nodeEnv: string;
  host: string;
  port: number;
  isSwaggerEnabled: boolean;
  corsOrigins: string[];
  /** Origin of the web app, for links in messages (portal invites). */
  webUrl: string;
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

export interface Environment {
  app: AppEnvironment;
  database: DatabaseEnvironment;
  auth: AuthEnvironment;
  platformAdmin: PlatformAdminEnvironment;
  sms: SmsEnvironment;
  storage: StorageEnvironment;
  telephony: TelephonyEnvironment;
  ai: AiEnvironment;
  messenger: MessengerEnvironment;
  payment: PaymentEnvironment;
}
