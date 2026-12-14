import { Global, Module } from '@nestjs/common';

import { ONLINE_PAYMENT_CLIENT } from './domain/interface';
import { ZarinpalClient } from './infra/client';

/** The online payment gateway client, shared by every module that takes money. */
@Global()
@Module({
  providers: [
    ZarinpalClient,
    { provide: ONLINE_PAYMENT_CLIENT, useExisting: ZarinpalClient },
  ],
  exports: [ONLINE_PAYMENT_CLIENT],
})
export class PaymentModule {}
