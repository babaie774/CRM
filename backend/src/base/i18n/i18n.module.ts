import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { MessageLocaleInterceptor } from './presentation/interceptor';

/** Answer messages in the interface language the panel asks for (23.11). */
@Module({
  providers: [{ provide: APP_INTERCEPTOR, useClass: MessageLocaleInterceptor }],
})
export class I18nModule {}
