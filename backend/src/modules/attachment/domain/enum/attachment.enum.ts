/** Who may see a file besides its uploader (15.12). */
export enum AttachmentVisibility {
  /** Everyone in the tenant who can open the record. */
  TEAM = 'team',
  /** OWNER and MANAGER users only. */
  MANAGERS = 'managers',
  /** The uploader only. */
  PRIVATE = 'private',
}
