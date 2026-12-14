import { PortalActor } from '../../domain/interface';

/** Add-on portal routes read the signed-in customer through this port. */
export interface PortalActorPort {
  /** The customer of this request; 401 when there is none. */
  current(): PortalActor;
}

/** When customers last used the portal (25.27). */
export interface PortalActivityPort {
  lastUsedByContacts(contactIds: string[]): Promise<Map<string, Date>>;
}

export const PORTAL_ACTOR_PORT = Symbol('PORTAL_ACTOR_PORT');
export const PORTAL_ACTIVITY_PORT = Symbol('PORTAL_ACTIVITY_PORT');
