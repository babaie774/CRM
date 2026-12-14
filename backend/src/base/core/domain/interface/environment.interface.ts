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

export interface Environment {
  app: AppEnvironment;
  database: DatabaseEnvironment;
  auth: AuthEnvironment;
  platformAdmin: PlatformAdminEnvironment;
  sms: SmsEnvironment;
  storage: StorageEnvironment;
}
