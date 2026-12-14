import { ILike, In } from 'typeorm';

/**
 * ORM-neutral names for the TypeORM types and where operators that
 * repository ports and TenantStore need, so a domain interface or a use-case
 * can describe queries without importing TypeORM itself.
 */
export type {
  DeepPartial as PartialOf,
  EntityTarget as EntityRef,
  FindOptionsWhere as WhereOf,
} from 'typeorm';

/** The column equals one of these values. */
export const anyOf = <T>(values: T[]) => In(values);

/** The text column contains this text, case ignored; % and _ are literal. */
export const containsText = (text: string) =>
  ILike(`%${text.replace(/[\\%_]/g, char => `\\${char}`)}%`);
