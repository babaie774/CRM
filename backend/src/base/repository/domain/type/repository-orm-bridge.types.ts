/**
 * ORM-neutral names for the TypeORM types that repository ports need, so a
 * domain interface can describe queries without importing TypeORM itself.
 */
export type {
  DeepPartial as PartialOf,
  EntityTarget as EntityRef,
  FindOptionsWhere as WhereOf,
} from 'typeorm';
