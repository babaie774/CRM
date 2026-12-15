import type { OrgUnit } from '../hooks/types';

export interface TreeRow {
  unit: OrgUnit;
  depth: number;
}

/** Units in tree order, each under its parent; orphans go to the top level. */
export function toTreeRows(units: OrgUnit[]): TreeRow[] {
  const ids = new Set(units.map(unit => unit.id));
  const children = new Map<string | null, OrgUnit[]>();
  for (const unit of units) {
    const parent =
      unit.parentId && ids.has(unit.parentId) ? unit.parentId : null;
    children.set(parent, [...(children.get(parent) ?? []), unit]);
  }
  const rows: TreeRow[] = [];
  const walk = (parent: string | null, depth: number) => {
    const list = [...(children.get(parent) ?? [])].sort((a, b) =>
      a.name.localeCompare(b.name, 'fa')
    );
    for (const unit of list) {
      rows.push({ unit, depth });
      walk(unit.id, depth + 1);
    }
  };
  walk(null, 0);
  return rows;
}

/** A unit and everything under it: none of these may become its parent. */
export function selfAndBelow(units: OrgUnit[], id: string): string[] {
  const found = [id];
  for (let index = 0; index < found.length; index += 1) {
    for (const unit of units) {
      if (unit.parentId === found[index] && !found.includes(unit.id)) {
        found.push(unit.id);
      }
    }
  }
  return found;
}
