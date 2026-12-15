import { TenantOwnedEntity } from '@modules/base/repository/domain/entity';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';

import { DeepPartial } from 'typeorm';

/** Saves changes to a row of this tenant, or creates it when there is no id. */
export async function upsertRow<T extends TenantOwnedEntity>(
  scoped: TenantScopedRepository<T>,
  values: Partial<T>
): Promise<T> {
  const current = values.id ? await scoped.findById(values.id) : null;
  if (!current) return scoped.create(values as DeepPartial<T>);
  return scoped.save(Object.assign(current, values));
}
