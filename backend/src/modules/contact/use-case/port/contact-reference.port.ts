/** What other modules may ask about contacts (tasks, deals, invoices, activities). */
export interface ContactReferencePort {
  /** Names by id; ids of other tenants are simply missing. */
  findNames(ids: string[]): Promise<Map<string, string>>;
  exists(id: string): Promise<boolean>;
  touchActivity(id: string, at: Date): Promise<void>;
}

export const CONTACT_REFERENCE_PORT = Symbol('CONTACT_REFERENCE_PORT');
