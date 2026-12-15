export interface PaymentStartInput {
  /** Rials. */
  amount: number;
  description: string;
  callbackUrl: string;
  mobile: string | null;
}

export interface PaymentStartResult {
  authority: string;
  redirectUrl: string;
}

export interface PaymentVerifyResult {
  isPaid: boolean;
  refId: string | null;
}

/** The online gateway for any merchant id; null when it refuses to start. */
export interface OnlinePaymentClientPort {
  start(
    merchantId: string,
    input: PaymentStartInput
  ): Promise<PaymentStartResult | null>;
  verify(
    merchantId: string,
    authority: string,
    amount: number
  ): Promise<PaymentVerifyResult>;
}

export const ONLINE_PAYMENT_CLIENT = Symbol('ONLINE_PAYMENT_CLIENT');
