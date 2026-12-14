import { SWAGGER_DOCS_PATH } from '@modules/base/core/domain/constant';

import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';

/** The OpenAPI document of every route; also read by the isolation tests. */
export const buildSwaggerDocument = (app: INestApplication): OpenAPIObject => {
  const config = new DocumentBuilder()
    .setTitle('CRM API')
    .setDescription('Multi-tenant CRM: core and add-on packages')
    .setVersion('1')
    .addBearerAuth()
    .build();
  return SwaggerModule.createDocument(app, config);
};

export const setupSwagger = (app: INestApplication): void => {
  SwaggerModule.setup(SWAGGER_DOCS_PATH, app, buildSwaggerDocument(app));
};
