import { SWAGGER_DOCS_PATH } from '@modules/base/core/domain/constant';

import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const setupSwagger = (app: INestApplication): void => {
  const config = new DocumentBuilder()
    .setTitle('CRM API')
    .setDescription('Multi-tenant CRM: core and add-on packages')
    .setVersion('1')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    SWAGGER_DOCS_PATH,
    app,
    SwaggerModule.createDocument(app, config)
  );
};
