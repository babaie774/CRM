export const ORG_UNIT_DIRECTORY_PORT = Symbol('ORG_UNIT_DIRECTORY_PORT');

/** What other modules may ask about branches and units (report filters). */
export interface OrgUnitDirectoryPort {
  /** Users of this unit and every unit under it; empty when it has none. */
  userIdsUnder(unitId: string): Promise<string[]>;
}
