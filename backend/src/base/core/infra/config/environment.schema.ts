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
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_NAME: Joi.string().required(),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_SSL: Joi.boolean().default(false),
});
