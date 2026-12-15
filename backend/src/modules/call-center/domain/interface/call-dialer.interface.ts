export interface DialRequest {
  /** The CRM's id of the call; the bridge sends it back as crmCallId. */
  callId: string;
  extension: string;
  number: string;
}

export interface DialerEndpoint {
  url: string;
  token: string | null;
}

/** The phone system bridge that rings the operator's phone first (06.03). */
export interface CallDialerPort {
  dial(endpoint: DialerEndpoint, request: DialRequest): Promise<void>;
}

export const CALL_DIALER_PORT = Symbol('CALL_DIALER_PORT');
