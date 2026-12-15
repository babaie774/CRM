export interface UnitLink {
  id: string;
  parentId: string | null;
}

/** The units under each of `roots`, the roots included, at any depth. */
export const unitsUnder = (units: UnitLink[], roots: string[]): string[] => {
  const children = new Map<string, string[]>();
  for (const unit of units) {
    if (!unit.parentId) continue;
    children.set(unit.parentId, [
      ...(children.get(unit.parentId) ?? []),
      unit.id,
    ]);
  }
  const found = new Set<string>();
  const queue = [...roots];
  while (queue.length) {
    const id = queue.shift() as string;
    if (found.has(id)) continue;
    found.add(id);
    queue.push(...(children.get(id) ?? []));
  }
  return [...found];
};

/** How deep `parentId` sits (a root is 1); null when the chain loops. */
export const depthOf = (
  units: UnitLink[],
  parentId: string | null
): number | null => {
  const byId = new Map(units.map(unit => [unit.id, unit.parentId]));
  const seen = new Set<string>();
  let depth = 0;
  let current = parentId;
  while (current) {
    if (seen.has(current)) return null;
    seen.add(current);
    depth += 1;
    current = byId.get(current) ?? null;
  }
  return depth;
};

/** Would hanging `unitId` under `parentId` make a loop? */
export const makesLoop = (
  units: UnitLink[],
  unitId: string,
  parentId: string | null
): boolean =>
  Boolean(parentId) && unitsUnder(units, [unitId]).includes(parentId as string);
