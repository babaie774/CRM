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

/** The online payment gateway behind one interface (Zarinpal now). */
export interface PaymentGatewayPort {
  isConfigured(): boolean;
  start(input: PaymentStartInput): Promise<PaymentStartResult>;
  verify(authority: string, amount: number): Promise<PaymentVerifyResult>;
}

export const PAYMENT_GATEWAY_PORT = Symbol('PAYMENT_GATEWAY_PORT');
