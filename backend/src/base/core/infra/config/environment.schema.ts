import * as Joi from 'joi';

/** Fails startup when a required value is missing or malformed. */
export const environmentSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'staging', 'production')
    .default('development'),
  API_HOST: Joi.string().hostname(),
  API_PORT: Joi.number().port(),
  SWAGGER_ENABLED: Joi.boolean().default(false),
  CORS_ORIGINS: Joi.string().allow(''),
  WEB_URL: Joi.string().uri().allow(''),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_NAME: Joi.string().required(),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_SSL: Joi.boolean().default(false),
  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_TTL_SECONDS: Joi.number().integer().positive(),
  JWT_REFRESH_TTL_SECONDS: Joi.number().integer().positive(),
  COOKIE_SECURE: Joi.boolean().default(false),
  PLATFORM_ADMIN_PHONE: Joi.string().allow(''),
  PLATFORM_ADMIN_PASSWORD: Joi.string().allow(''),
  SMS_API_KEY: Joi.string().allow(''),
  SMS_SENDER: Joi.string().allow(''),
  UPLOAD_DIR: Joi.string().allow(''),
  TELEPHONY_ALLOW_PRIVATE_DIALER: Joi.string().valid('true', 'false').allow(''),
  AI_ALLOW_PRIVATE_ENDPOINT: Joi.string().valid('true', 'false').allow(''),
  MESSENGER_API_BASE_OVERRIDE: Joi.string().uri().allow(''),
  PAYMENT_MERCHANT_ID: Joi.string().allow(''),
  PAYMENT_GATEWAY_URL: Joi.string().uri().allow(''),
  APP_PROCESS_ROLE: Joi.string().valid('web', 'worker').default('web'),
});
