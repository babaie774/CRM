/**
 * SMS from the platform itself (billing reminders to a tenant's contact
 * phone). Not counted against the tenant's monthly SMS limit and not in its
 * message log.
 */
export interface PlatformSmsPort {
  send(phone: string, text: string): Promise<{ isSent: boolean }>;
}

export const PLATFORM_SMS_PORT = Symbol('PLATFORM_SMS_PORT');
