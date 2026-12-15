export enum PortalAccountStatus {
  /** Invite sent, no password yet. */
  INVITED = 'invited',
  ACTIVE = 'active',
  /** Staff closed it; no login, sessions revoked. */
  DISABLED = 'disabled',
}
