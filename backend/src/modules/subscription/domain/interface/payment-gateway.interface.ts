import {
  PaymentStartInput,
  PaymentStartResult,
  PaymentVerifyResult,
} from '@modules/base/payment/domain/interface';

/** The platform's online payment gateway behind one interface (Zarinpal now). */
export interface PaymentGatewayPort {
  isConfigured(): boolean;
  start(input: PaymentStartInput): Promise<PaymentStartResult>;
  verify(authority: string, amount: number): Promise<PaymentVerifyResult>;
}

export const PAYMENT_GATEWAY_PORT = Symbol('PAYMENT_GATEWAY_PORT');
