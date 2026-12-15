/** Posts an alert to the tech team's messenger chat (16.17). */
export interface AlertBotPort {
  /** False when no bot is set up. */
  readonly isEnabled: boolean;
  send(text: string): Promise<void>;
}

export interface ProbeResult {
  isUp: boolean;
  error: string | null;
}

/** Checks that the API answers (16.17). */
export interface HealthProbePort {
  check(url: string): Promise<ProbeResult>;
}

export const ALERT_BOT_PORT = Symbol('ALERT_BOT_PORT');
export const HEALTH_PROBE_PORT = Symbol('HEALTH_PROBE_PORT');
